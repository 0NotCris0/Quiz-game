const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const { webcrypto } = require('node:crypto');

function backend(fetch) {
  const context = vm.createContext({ fetch, crypto: webcrypto, TextEncoder, URLSearchParams, console });
  vm.runInContext(fs.readFileSync('js/supabase.js', 'utf8'), context);
  return context;
}

test('la clave de pregunta es estable y no depende del orden', async () => {
  const ctx = backend(() => {});
  const a = await vm.runInContext('identificadorPregunta({tipo:"Deportes", pregunta:"¿Qué equipo ganó?"})', ctx);
  const b = await vm.runInContext('identificadorPregunta({tipo:"Deportes", pregunta:"¿Qué equipo ganó?"})', ctx);
  const c = await vm.runInContext('identificadorPregunta({tipo:"Videojuegos", pregunta:"¿Qué equipo ganó?"})', ctx);
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.equal(a.length, 64);
});

test('registra la respuesta y consulta clasificación filtrada', async () => {
  const calls = [];
  const ctx = backend(async (url, opts) => { calls.push({url, opts}); return {ok: true, json: async () => []}; });
  await vm.runInContext('registrarRespuestaGlobal({tipo:"Deportes",pregunta:"Pregunta"}, true)', ctx);
  await vm.runInContext('obtenerRanking("Deportes", 5)', ctx);
  assert.match(calls[0].url, /rpc\/registrar_respuesta$/);
  assert.equal(JSON.parse(calls[0].opts.body).p_correcta, true);
  assert.match(calls[1].url, /total_preguntas=eq\.5/);
  assert.match(calls[1].url, /categoria=eq\.Deportes/);
});
