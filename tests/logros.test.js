const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync('js/logros.js','utf8'),ctx);

test('acumula partidas, aciertos, categorías y mejor racha', () => {
  const resultado = vm.runInContext(`(() => {
    let p = crearProgresoLogros();
    p = actualizarProgresoLogros(p, [{estado:'correcta',segundos:2},{estado:'incorrecta',segundos:5}], 'Deportes', ['Deportes','Hardware']);
    p = actualizarProgresoLogros(p, [{estado:'correcta',segundos:4}], 'Hardware', ['Deportes','Hardware']);
    return p;
  })()`,ctx);
  assert.equal(resultado.partidas,2);
  assert.equal(resultado.aciertos,2);
  assert.equal(resultado.mejorRacha,1);
  assert.deepEqual(Array.from(resultado.categorias), ['Deportes','Hardware']);
  assert.ok(resultado.desbloqueados.includes('rapida'));
  assert.ok(resultado.desbloqueados.includes('categorias'));
});

test('los logros conseguidos no se bloquean al añadir categorías', () => {
  const result = vm.runInContext(`(() => {
    let p = actualizarProgresoLogros(crearProgresoLogros(), [{estado:'correcta',segundos:4}], 'Deportes', ['Deportes']);
    return obtenerLogrosGenerales(p,['Deportes','Hardware']).find(x => x.id==='categorias');
  })()`,ctx);
  assert.equal(result.conseguido,true);
});

test('no contabiliza una partida incompleta o vacía', () => {
  const p = vm.runInContext(`actualizarProgresoLogros(crearProgresoLogros(), [], 'Deportes', ['Deportes'])`,ctx);
  assert.equal(p.partidas, 0);
});
