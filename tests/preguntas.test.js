const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const codigo = fs.readFileSync(path.join(__dirname, '../js/preguntas.js'), 'utf8');
const pregunta = {tipo: 'Hardware', pregunta: '¿Qué componente ejecuta instrucciones?', opciones: ['CPU', 'RAM', 'SSD', 'GPU'], correcta: 0};

function cargar(datos) {
  const context = vm.createContext({fetch: async () => ({ok: true, json: async () => datos})});
  vm.runInContext(codigo, context);
  return context.cargarPreguntas();
}

test('la explicación de una pregunta es opcional, pero si existe debe ser texto no vacío', async () => {
  const conExplicacion = {...pregunta, explicacion: 'La CPU ejecuta las instrucciones de los programas.'};
  assert.deepEqual(await cargar([pregunta, conExplicacion]), [pregunta, conExplicacion]);
  for (const explicacion of [null, 7, '', '  ']) {
    await assert.rejects(cargar([{...pregunta, explicacion}]), /Formato incorrecto en la pregunta 1/);
  }
});
