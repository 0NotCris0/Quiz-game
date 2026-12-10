// Datos de la revisión: no modificamos el banco original de preguntas.
function crearRegistroRespuesta(pregunta, opcion, segundos) {
    return {
        pregunta: pregunta.pregunta,
        tipo: pregunta.tipo,
        elegida: opcion === null ? null : pregunta.opciones[opcion],
        correcta: pregunta.opciones[pregunta.correcta],
        estado: opcion === null ? 'tiempo' : opcion === pregunta.correcta ? 'correcta' : 'incorrecta',
        segundos
    };
}

// Los logros pertenecen únicamente a la partida actual.
function calcularLogros(respuestas) {
    let racha = 0;
    let mejorRacha = 0;
    for (const respuesta of respuestas) {
        racha = respuesta.estado === 'correcta' ? racha + 1 : 0;
        mejorRacha = Math.max(mejorRacha, racha);
    }
    return [
        { icono: '🏆', nombre: 'Partida perfecta', descripcion: 'Acierta todas las preguntas.', conseguido: respuestas.length > 0 && respuestas.every(r => r.estado === 'correcta') },
        { icono: '⚡', nombre: 'Respuesta rápida', descripcion: 'Responde en menos de 3 segundos.', conseguido: respuestas.some(r => r.estado !== 'tiempo' && r.segundos < 3) },
        { icono: '🔥', nombre: 'En racha', descripcion: 'Acierta 5 preguntas seguidas.', conseguido: mejorRacha >= 5 },
        { icono: '🎯', nombre: 'Sin rendirse', descripcion: 'Termina una partida con algún fallo.', conseguido: respuestas.some(r => r.estado !== 'correcta') }
    ];
}
