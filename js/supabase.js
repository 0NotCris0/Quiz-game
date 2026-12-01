// La clave publicable identifica el proyecto; las políticas de Supabase limitan el acceso.
const SUPABASE_URL = 'https://xahqgzatixetlcwmdljw.supabase.co';
const SUPABASE_PUBLIC_KEY = 'sb_publishable_P7PYtnj3tH6SeebqgY2tSQ_SKh15kQA';

async function solicitarSupabase(ruta, opciones = {}) {
    const respuesta = await fetch(SUPABASE_URL + '/rest/v1/' + ruta, {
        ...opciones,
        headers: {
            apikey: SUPABASE_PUBLIC_KEY,
            Authorization: 'Bearer ' + SUPABASE_PUBLIC_KEY,
            'Content-Type': 'application/json',
            ...opciones.headers
        }
    });
    if (!respuesta.ok) throw new Error('Supabase HTTP ' + respuesta.status);
    if (respuesta.status === 204 || opciones.method === 'POST' && ruta === 'resultados_quiz') return null;
    return respuesta.json();
}

// Identificador derivado del texto, sin modificar el formato del banco JSON.
// Si se cambia el texto o la categoría, se considerará otra pregunta.
async function identificadorPregunta(pregunta) {
    const texto = JSON.stringify([pregunta.tipo, pregunta.pregunta]);
    const datos = new TextEncoder().encode(texto);
    const hash = await crypto.subtle.digest('SHA-256', datos);
    return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function registrarRespuestaGlobal(pregunta, correcta) {
    const id = await identificadorPregunta(pregunta);
    return solicitarSupabase('rpc/registrar_respuesta', {
        method: 'POST', body: JSON.stringify({p_pregunta_id: id, p_correcta: correcta})
    });
}

async function obtenerEstadisticas() {
    return solicitarSupabase('rpc/obtener_estadisticas_preguntas', {method: 'POST', body: '{}'});
}

async function guardarResultado(resultado) {
    return solicitarSupabase('resultados_quiz', {
        method: 'POST', headers: {Prefer: 'return=minimal'}, body: JSON.stringify(resultado)
    });
}

async function obtenerRanking(categoria, cantidad) {
    const parametros = new URLSearchParams({
        select: 'jugador,aciertos,total_preguntas,tiempo_segundos,creado_en',
        categoria: 'eq.' + categoria,
        total_preguntas: 'eq.' + cantidad,
        order: 'aciertos.desc,tiempo_segundos.asc,creado_en.asc',
        limit: '10'
    });
    return solicitarSupabase('resultados_quiz?' + parametros.toString());
}
