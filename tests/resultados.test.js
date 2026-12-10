const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync('js/resultados.js', 'utf8'), ctx);

const pregunta = {pregunta:'¿Pregunta?', opciones:['Uno','Dos','Tres','Cuatro'], correcta:1};
test('la revisión distingue acierto, fallo y tiempo agotado', () => {
  ctx.pregunta = pregunta;
  const datos = vm.runInContext('[crearRegistroRespuesta(pregunta, 1, 2), crearRegistroRespuesta(pregunta, 0, 4), crearRegistroRespuesta(pregunta, null, 15)]', ctx);
  assert.deepEqual(Array.from(datos, x => x.estado), ['correcta','incorrecta','tiempo']);
  assert.equal(datos[1].elegida, 'Uno');
  assert.equal(datos[2].elegida, null);
  assert.equal(datos[2].correcta, 'Dos');
});

test('los logros se calculan para cada partida sin sumar rachas separadas', () => {
  const datos = [true,true,false,true,true,true,true,true].map((ok,i) => ({estado:ok?'correcta':'incorrecta',segundos:i===0?2:4}));
  ctx.datos = datos;
  const logros = vm.runInContext('calcularLogros(datos)',ctx);
  assert.deepEqual(Array.from(logros, x => x.conseguido), [false,true,true,true]);
  ctx.datos = [{estado:'correcta',segundos:4}];
  assert.deepEqual(Array.from(vm.runInContext('calcularLogros(datos)',ctx), x => x.conseguido), [true,false,false,false]);
});
