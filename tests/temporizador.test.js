const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

// Se ejecuta el JavaScript real con un DOM y reloj controlados.
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const bancoPrueba = ['Pregunta', 'Segunda pregunta', 'Tercera pregunta'].map(pregunta => ({
  tipo: 'Deportes', pregunta, opciones: ['A', 'B', 'C', 'D'], correcta: 2
}));

function crearJuego(banco = bancoPrueba.slice(0, 1)) {
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) {
      const etiqueta = html.match(new RegExp(`<[^>]+\\bid="${id}"[^>]*>`))?.[0];
      const classes = new Set(etiqueta?.match(/\bclass="([^"]*)"/)?.[1].split(' '));
      const eventos = new Map();
      elements.set(id, {
        id, value: '', style: {}, attributes: {}, children: [], disabled: false,
        get textContent() { return this.texto ?? ''; },
        set textContent(texto) { this.texto = texto; this.children = []; },
        classList: {
          add: (...xs) => xs.forEach(x => classes.add(x)), remove: (...xs) => xs.forEach(x => classes.delete(x)),
          contains: x => classes.has(x), toggle: (x, activar) => activar ? classes.add(x) : classes.delete(x)
        },
        setAttribute(name, value) { this.attributes[name] = String(value); },
        appendChild(child) { this.children.push(child); },
        addEventListener(type, fn) { eventos.set(type, fn); },
        click() { if (!this.disabled) eventos.get('click')?.(); },
        focus() {}
      });
    }
    return elements.get(id);
  }
  const opciones = Array.from({length: 4}, (_, i) => element('opcion-' + i));
  let tick;
  let tiempo = 0;
  let nodos = 0;
  const registros = {respuestas: 0, resultados: 0, logros: 0};
  const context = vm.createContext({
    document: { getElementById: element, querySelectorAll: () => opciones, createElement: () => element('nodo-' + nodos++) },
    performance: { now: () => tiempo }, requestAnimationFrame(fn) { tick = fn; return 1; }, cancelAnimationFrame() { tick = null; },
    registrarRespuestaGlobal: async () => { registros.respuestas++; }, guardarResultado: async () => { registros.resultados++; },
    obtenerEstadisticas: async () => [], identificadorPregunta: async () => 'id', obtenerRanking: async () => [],
    localStorage: { getItem: () => null, setItem() { registros.logros++; } },
    cargarPreguntas: () => new Promise(() => {}), alert() {}, console,
    Math: Object.assign(Object.create(Math), {random: () => 0.999})
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/resultados.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/logros.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/script.js'), 'utf8'), context);
  vm.runInContext(`preguntas = ${JSON.stringify(banco)};`, context);
  element('nombre-jugador').value = 'Test';
  element('tipo-quiz').value = 'Deportes';
  element('cantidad-preguntas').value = String(banco.length);
  element('btn-empezar').disabled = false;
  element('btn-empezar').click();
  return {element, opciones, tick: (ms = 1000) => { tiempo += ms; tick?.(tiempo); }, context, registros};
}

test('la práctica repite solo los errores y las preguntas sin responder, sin cronómetro', () => {
  const juego = crearJuego(bancoPrueba);
  const {element, opciones} = juego;
  opciones[2].click();
  element('btn-siguiente').click();
  opciones[0].click();
  element('btn-siguiente').click();
  juego.tick(15000);
  element('btn-siguiente').click();

  const practicar = element('btn-practicar-fallos');
  assert.match(html, /id="btn-practicar-fallos"/);
  assert.equal(practicar.classList.contains('oculto'), false);
  practicar.click();
  assert.equal(element('pantalla-juego').classList.contains('oculto'), false);
  assert.equal(element('bloque-tiempo').classList.contains('oculto'), true);
  assert.equal(element('pregunta').textContent, 'Segunda pregunta');
  assert.equal(element('progreso').textContent, 'Pregunta 1 de 2');
  juego.tick(90000);
  assert.equal(opciones.every(opcion => !opcion.disabled), true);
  opciones[2].click();
  element('btn-siguiente').click();
  assert.equal(element('pregunta').textContent, 'Tercera pregunta');
  assert.equal(element('btn-siguiente').textContent, 'Finalizar');
});

test('terminar la práctica resume los fallos corregidos sin afectar el resultado oficial', () => {
  const {element, opciones, registros} = crearJuego(bancoPrueba.slice(0, 2));
  for (let i = 0; i < 2; i++) {
    opciones[0].click();
    element('btn-siguiente').click();
  }
  assert.deepEqual(registros, {respuestas: 2, resultados: 1, logros: 1});

  element('btn-practicar-fallos').click();
  opciones[2].click();
  opciones[2].click();
  element('btn-siguiente').click();
  opciones[0].click();
  element('btn-siguiente').click();

  assert.equal(element('pantalla-resultados').classList.contains('oculto'), false);
  assert.equal(element('resumen-practica').textContent, 'Has corregido 1 de tus 2 fallos.');
  assert.equal(element('resumen-practica').classList.contains('oculto'), false);
  assert.equal(element('resultado-aciertos').textContent, 0);
  assert.equal(element('resultado-fallos').textContent, 2);
  assert.deepEqual(registros, {respuestas: 2, resultados: 1, logros: 1});

  element('btn-reiniciar').click();
  element('btn-empezar').click();
  assert.equal(element('bloque-tiempo').classList.contains('oculto'), false);
  for (let i = 0; i < 2; i++) {
    opciones[2].click();
    element('btn-siguiente').click();
  }
  assert.equal(element('btn-practicar-fallos').classList.contains('oculto'), true);
  assert.equal(element('resumen-practica').classList.contains('oculto'), true);
});

test('la práctica muestra la solución y solo añade la explicación si existe', () => {
  const banco = [{...bancoPrueba[0], explicacion: 'Pista para recordar.'}, bancoPrueba[1]];
  const {element, opciones} = crearJuego(banco);
  for (let i = 0; i < banco.length; i++) {
    opciones[0].click();
    element('btn-siguiente').click();
  }
  element('btn-practicar-fallos').click();
  const mensaje = element('respuesta-practica');
  assert.equal(mensaje.textContent, '');
  opciones[0].click();
  assert.equal(mensaje.textContent, 'Respuesta correcta: C. Pista para recordar.');
  assert.equal(opciones.every(opcion => opcion.disabled), true);

  element('btn-siguiente').click();
  assert.equal(mensaje.textContent, '');
  opciones[2].click();
  assert.equal(mensaje.textContent, '¡Correcto! C.');
});

test('al agotarse el tiempo espera a que el jugador pulse Siguiente', () => {
  const juego = crearJuego();
  for (let i = 0; i < 15; i++) juego.tick();
  assert.equal(juego.element('btn-siguiente').textContent, 'Finalizar');
  assert.equal(juego.element('btn-siguiente').disabled, false, 'Finalizar debe habilitarse');
  assert.equal(juego.element('aviso-tiempo').textContent.includes('agotado'), true);
  assert.equal(juego.opciones[2].classList.contains('correcta'), true);
  assert.equal(juego.opciones.every(opcion => opcion.disabled), true);
  assert.equal(juego.context.pendiente, undefined, 'no debe avanzar automáticamente');
  vm.runInContext('avancarPregunta()', juego.context);
  assert.equal(juego.element('resultado-fallos').textContent, 1);
  const revision = juego.element('lista-revision').children[0];
  assert.equal(revision.children[1].textContent, '⏱ Tiempo agotado');
  assert.equal(revision.children[2].textContent, 'Tu respuesta: Sin respuesta');
  assert.equal(revision.children[3].textContent, 'Respuesta correcta: C');
});

test('la barra avanza entre segundos sin saltos', () => {
  const juego = crearJuego();
  juego.tick(500);
  assert.ok(Math.abs(parseFloat(juego.element('barra-tiempo').style.width) - 96.6666667) < 0.001);
  assert.equal(juego.element('temporizador').textContent, 15);
});

test('conserva la cantidad elegida y muestra cuántas hay disponibles', () => {
  const juego = crearJuego();
  vm.runInContext('preguntas = Array.from({length: 8}, () => ({tipo:"A"})).concat(Array.from({length: 4}, () => ({tipo:"B"})));', juego.context);
  juego.element('cantidad-preguntas').value = '3';
  juego.element('tipo-quiz').value = 'A';
  vm.runInContext('prepararCantidad()', juego.context);
  assert.equal(juego.element('cantidad-preguntas').value, '3');
  assert.equal(juego.element('cantidad-disponible').textContent, '3 de 8 preguntas');
  juego.element('tipo-quiz').value = 'B';
  vm.runInContext('prepararCantidad()', juego.context);
  assert.equal(juego.element('cantidad-preguntas').value, '3');
  assert.equal(juego.element('cantidad-disponible').textContent, '3 de 4 preguntas');
  juego.element('cantidad-preguntas').value = '8';
  vm.runInContext('prepararCantidad()', juego.context);
  assert.equal(juego.element('cantidad-preguntas').value, '4');
});

test('la barra refleja el tiempo y cambia de color', () => {
  const juego = crearJuego();
  assert.equal(juego.element('barra-tiempo').style.width, '100%');
  for (let i = 0; i < 10; i++) juego.tick();
  assert.equal(juego.element('barra-tiempo').style.width, '33.33333333333333%');
  assert.equal(juego.element('barra-tiempo').classList.contains('tiempo-critico'), true);
  for (let i = 0; i < 5; i++) juego.tick();
  assert.equal(juego.element('barra-tiempo').style.width, '0%');
});
