// Progreso acumulado de logros en este navegador.
const CLAVE_LOGROS = 'quiz-arena-logros-v1';

function crearProgresoLogros() {
    return {partidas: 0, aciertos: 0, fallos: 0, perfectas: 0, rapidas: 0, mejorRacha: 0, categorias: [], desbloqueados: []};
}

function actualizarProgresoLogros(anterior, respuestas, categoria, categoriasDisponibles) {
    const progreso = {...anterior, categorias: [...anterior.categorias], desbloqueados: [...anterior.desbloqueados]};
    if (!respuestas.length) return progreso;
    progreso.partidas++;
    const correctas = respuestas.filter(r => r.estado === 'correcta');
    progreso.aciertos += correctas.length;
    progreso.fallos += respuestas.length - correctas.length;
    if (correctas.length === respuestas.length) progreso.perfectas++;
    progreso.rapidas += correctas.filter(r => r.segundos < 3).length;
    let racha = 0;
    for (const respuesta of respuestas) {
        racha = respuesta.estado === 'correcta' ? racha + 1 : 0;
        progreso.mejorRacha = Math.max(progreso.mejorRacha, racha);
    }
    if (!progreso.categorias.includes(categoria)) progreso.categorias.push(categoria);
    for (const logro of obtenerLogrosGenerales(progreso, categoriasDisponibles)) {
        if (logro.conseguido && !progreso.desbloqueados.includes(logro.id)) progreso.desbloqueados.push(logro.id);
    }
    return progreso;
}

function obtenerLogrosGenerales(progreso, categoriasDisponibles) {
    const totalCategorias = categoriasDisponibles.length;
    const categoriasCompletadas = categoriasDisponibles.filter(c => progreso.categorias.includes(c)).length;
    const definiciones = [
        ['primera','🎮','Primera partida','Completa una partida.',progreso.partidas,1],
        ['partidas5','🕹️','Habitual','Completa 5 partidas.',progreso.partidas,5],
        ['partidas10','🎲','Veterano','Completa 10 partidas.',progreso.partidas,10],
        ['aciertos10','🎯','Buen comienzo','Acumula 10 aciertos.',progreso.aciertos,10],
        ['aciertos50','🧠','Mente brillante','Acumula 50 aciertos.',progreso.aciertos,50],
        ['aciertos100','💎','Maestro del quiz','Acumula 100 aciertos.',progreso.aciertos,100],
        ['perfecta','🏆','Partida perfecta','Acierta todas las preguntas de una partida.',progreso.perfectas,1],
        ['perfectas5','👑','Impecable','Consigue 5 partidas perfectas.',progreso.perfectas,5],
        ['rapida','⚡','Rayo','Acierta una pregunta en menos de 3 segundos.',progreso.rapidas,1],
        ['rapidas10','🚀','Velocidad máxima','Acierta 10 preguntas en menos de 3 segundos.',progreso.rapidas,10],
        ['racha5','🔥','En racha','Acierta 5 preguntas consecutivas.',progreso.mejorRacha,5],
        ['racha10','🌟','Imparable','Acierta 10 preguntas consecutivas.',progreso.mejorRacha,10],
        ['categorias','🌍','Explorador','Completa una partida de cada categoría disponible.',categoriasCompletadas,totalCategorias],
        ['fallos10','💪','Sin rendirse','Acumula 10 fallos en partidas completadas.',progreso.fallos,10]
    ];
    return definiciones.map(([id,icono,nombre,descripcion,actual,objetivo]) => ({
        id, icono, nombre, descripcion, actual, objetivo,
        conseguido: progreso.desbloqueados.includes(id) || objetivo > 0 && actual >= objetivo
    }));
}

function cargarProgresoLogros() {
    const vacio = crearProgresoLogros();
    try {
        const guardado = JSON.parse(localStorage.getItem(CLAVE_LOGROS));
        if (!guardado || typeof guardado !== 'object') return vacio;
        for (const clave of ['partidas','aciertos','fallos','perfectas','rapidas','mejorRacha']) {
            if (Number.isSafeInteger(guardado[clave]) && guardado[clave] >= 0) vacio[clave] = guardado[clave];
        }
        for (const clave of ['categorias','desbloqueados']) {
            if (Array.isArray(guardado[clave])) vacio[clave] = guardado[clave].filter(x => typeof x === 'string');
        }
    } catch (error) { /* Almacenamiento bloqueado o datos dañados. */ }
    return vacio;
}

function guardarProgresoLogros(progreso) {
    try { localStorage.setItem(CLAVE_LOGROS, JSON.stringify(progreso)); return true; }
    catch (error) { return false; }
}
