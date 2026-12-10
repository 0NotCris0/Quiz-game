const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

// Se ejecuta el JavaScript real con un DOM y reloj controlados.
function crearJuego() {
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) {
      const classes = new Set(id === 'pantalla-inicio' ? [] : ['oculto']);
      elements.set(id, {
        id, value: '', textContent: '', disabled: false, style: {}, attributes: {}, children: [],
        classList: { add: (...xs) => xs.forEach(x => classes.add(x)), remove: (...xs) => xs.forEach(x => classes.delete(x)), contains: x => classes.has(x) },
        setAttribute(name, value) { this.attributes[name] = String(value); },
        appendChild(child) { this.children.push(child); },
        addEventListener() {}, focus() {}
      });
    }
    return elements.get(id);
  }
  const opciones = Array.from({length: 4}, (_, i) => element('opcion-' + i));
  let tick;
  let tiempo = 0;
  const context = vm.createContext({
    document: { getElementById: element, querySelectorAll: () => opciones, createElement: () => element('option-' + Math.random()) },
    setInterval(fn) { tick = fn; return 1; }, clearInterval() {}, setTimeout(fn) { context.pendiente = fn; return 2; }, clearTimeout() {},
    performance: { now: () => tiempo }, requestAnimationFrame(fn) { tick = fn; return 1; }, cancelAnimationFrame() {},
    registrarRespuestaGlobal: () => Promise.resolve(), obtenerEstadisticas: () => Promise.resolve([]), identificadorPregunta: () => Promise.resolve('id'), guardarResultado: () => Promise.resolve(), obtenerRanking: () => Promise.resolve([]),
    cargarPreguntas: () => new Promise(() => {}), alert() {}, console, Math
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/resultados.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/logros.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/script.js'), 'utf8'), context);
  vm.runInContext('preguntas = [{tipo:"Deportes", pregunta:"Pregunta", opciones:["A","B","C","D"], correcta:2}];', context);
  element('nombre-jugador').value = 'Test';
  element('tipo-quiz').value = 'Deportes';
  element('cantidad-preguntas').value = '1';
  vm.runInContext('comencarPartida()', context);
  return {element, opciones, tick: (ms = 1000) => { tiempo += ms; tick(tiempo); }, context};
}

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
