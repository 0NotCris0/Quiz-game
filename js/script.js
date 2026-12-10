// Les preguntes es carreguen des de dades/preguntas.json.
let preguntas = [];

// ==================================================
// ELEMENTS DE L'HTML
// ==================================================

const pantallaInici = document.getElementById("pantalla-inicio");
const pantallaJoc = document.getElementById("pantalla-juego");
const pantallaResultats = document.getElementById("pantalla-resultados");
const pantallaMisLogros = document.getElementById("pantalla-mis-logros");

const campNom = document.getElementById("nombre-jugador");
const selectorTipus = document.getElementById("tipo-quiz");
const selectorCantidad = document.getElementById("cantidad-preguntas");
const cantidadDisponible = document.getElementById("cantidad-disponible");
const avisoTiempo = document.getElementById("aviso-tiempo");
const barraTiempo = document.getElementById("barra-tiempo");
const progresoTiempo = document.getElementById("progreso-tiempo");
const estadisticaPregunta = document.getElementById("estadistica-pregunta");
const rankingInicio = document.getElementById("ranking-inicio");
const rankingResultados = document.getElementById("ranking-resultados");
const estadoGuardado = document.getElementById("estado-guardado");

const botoComencar = document.getElementById("btn-empezar");
const botoSeguent = document.getElementById("btn-siguiente");
const botoReiniciar = document.getElementById("btn-reiniciar");
const botonPracticarFallos = document.getElementById("btn-practicar-fallos");
const resumenPractica = document.getElementById("resumen-practica");
const bloqueTiempo = document.getElementById("bloque-tiempo");
const etiquetaJuego = document.getElementById("etiqueta-juego");

const textPregunta = document.getElementById("pregunta");
const botonsOpcions = document.querySelectorAll("#opciones .opcion");
const textPuntuacio = document.getElementById("puntuacion");
const textTemps = document.getElementById("temporizador");
const textProgres = document.getElementById("progreso");

const resultatNom = document.getElementById("resultado-nombre");
const resultatPuntuacio = document.getElementById("resultado-puntuacion");
const resultatEncerts = document.getElementById("resultado-aciertos");
const resultatFallades = document.getElementById("resultado-fallos");

// ==================================================
// ESTAT DE LA PARTIDA
// ==================================================

const SEGONS_PER_PREGUNTA = 15;
const PUNTS_PER_ENCERT = 1;

let nomJugador = "";
let preguntesPartida = [];
let preguntaActual = 0;
let encerts = 0;
let fallades = 0;
let puntuacio = 0;
let tempsRestant = SEGONS_PER_PREGUNTA;
let temporitzador = null;

let respostaDonada = false;
let partidaActiva = false;
let inicioPregunta = 0;
let tiempoPartida = 0;
let versionRanking = 0;
let respuestasPartida = [];
let practica = null;
let progresoLogros = cargarProgresoLogros();
let logrosGuardados = true;

// ==================================================
// PANTALLES
// ==================================================

function mostrarPantalla(pantalla) {
    pantallaInici.classList.add("oculto");
    pantallaJoc.classList.add("oculto");
    pantallaResultats.classList.add("oculto");
    pantallaMisLogros.classList.add("oculto");

    pantalla.classList.remove("oculto");
}

// Omplim el selector amb els tipus reals de les preguntes.
function prepararTipus() {
    if (preguntas.length === 0) {
        return;
    }

    selectorTipus.textContent = "";

    const tipusDisponibles = [];

    for (let i = 0; i < preguntas.length; i++) {
        const tipus = preguntas[i].tipo;

        if (!tipusDisponibles.includes(tipus)) {
            tipusDisponibles.push(tipus);

            const opcio = document.createElement("option");
            opcio.value = tipus;
            opcio.textContent = tipus;
            selectorTipus.appendChild(opcio);
        }
    }
}

// La cantidad disponible depende de la categoría seleccionada.
function prepararCantidad() {
    const total = preguntas.filter(pregunta => pregunta.tipo === selectorTipus.value).length;
    const anterior = Number(selectorCantidad.value);
    selectorCantidad.textContent = "";
    for (let i = 1; i <= total; i++) {
        const opcion = document.createElement("option");
        opcion.value = i;
        opcion.textContent = i === total ? `${i} (todas)` : i;
        selectorCantidad.appendChild(opcion);
    }
    selectorCantidad.value = String(anterior > 0 ? Math.min(anterior, total) : total);
    selectorCantidad.disabled = total === 0;
    actualizarCantidadDisponible();
}

function actualizarCantidadDisponible() {
    const total = preguntas.filter(pregunta => pregunta.tipo === selectorTipus.value).length;
    cantidadDisponible.textContent = total ? `${selectorCantidad.value} de ${total} preguntas` : "No hay preguntas disponibles";
}

// ==================================================
// INICI DE LA PARTIDA
// ==================================================

function comencarPartida() {
    if (partidaActiva) {
        return;
    }

    if (preguntas.length === 0) {
        alert("Las preguntas todavía no están disponibles.");
        return;
    }

    nomJugador = campNom.value.trim();

    if (nomJugador === "") {
        alert("Escriu el teu nom per començar.");
        campNom.focus();
        return;
    }

    preguntesPartida = preguntas.filter(function (pregunta) {
        return pregunta.tipo === selectorTipus.value;
    });

    if (preguntesPartida.length === 0) {
        alert("No hi ha preguntes per a aquest tipus de quiz.");
        return;
    }
    // Mezclar las preguntas de la categoría elegida
    for (let i = preguntesPartida.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        const temporal = preguntesPartida[i];
        preguntesPartida[i] = preguntesPartida[j];
        preguntesPartida[j] = temporal;
    }

    const cantidad = Number(selectorCantidad.value);
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > preguntesPartida.length) {
        alert("Selecciona una cantidad de preguntas válida.");
        return;
    }
    preguntesPartida = preguntesPartida.slice(0, cantidad);

    preguntesPartida = preguntesPartida.slice(0, cantidad);

// Barrejar les opcions de cada pregunta.
preguntesPartida = preguntesPartida.map(function (pregunta) {
    const ordre = [0, 1, 2, 3];

    for (let i = ordre.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        const temporal = ordre[i];
        ordre[i] = ordre[j];
        ordre[j] = temporal;
    }

    return {
        ...pregunta,
        opciones: ordre.map(function (posicio) {
            return pregunta.opciones[posicio];
        }),
        correcta: ordre.indexOf(pregunta.correcta)
    };
});
    
    tiempoPartida = 0;
    respuestasPartida = [];

    preguntaActual = 0;
    encerts = 0;
    fallades = 0;
    puntuacio = 0;
    partidaActiva = true;

    textPuntuacio.textContent = puntuacio;

    mostrarPantalla(pantallaJoc);
    mostrarPregunta();
}

// ==================================================
// MOSTRAR LA PREGUNTA ACTUAL
// ==================================================

function mostrarPregunta() {
    cancelAnimationFrame(temporitzador);

    avisoTiempo.textContent = "";
    estadisticaPregunta.textContent = "";
    const lista = practica ? practica.preguntas : preguntesPartida;
    const indice = practica ? practica.indice : preguntaActual;
    const pregunta = lista[indice];
    bloqueTiempo.classList.toggle("oculto", practica !== null);
    etiquetaJuego.textContent = practica ? "Práctica · Sin tiempo" : "02 · Juego";

    textPregunta.textContent = pregunta.pregunta;

    textProgres.textContent =
        "Pregunta " + (indice + 1) + " de " + lista.length;

    for (let i = 0; i < botonsOpcions.length; i++) {
        botonsOpcions[i].textContent = pregunta.opciones[i];
        botonsOpcions[i].disabled = false;
        botonsOpcions[i].classList.remove("correcta", "incorrecta");
    }

    respostaDonada = false;
    botoSeguent.disabled = true;
    botoSeguent.textContent = indice === lista.length - 1 ? "Finalizar" : "Siguiente";

    if (practica) {
        textPregunta.focus();
    } else {
        inicioPregunta = performance.now();
        iniciarTemporitzador();
    }
}

// ==================================================
// COMPROVAR LA RESPOSTA
// ==================================================

function bloquejarOpcions() {
    for (let i = 0; i < botonsOpcions.length; i++) {
        botonsOpcions[i].disabled = true;
    }
}

function comprovarResposta(opcio) {
    if ((!partidaActiva && !practica) || respostaDonada) {
        return;
    }

    respostaDonada = true;
    cancelAnimationFrame(temporitzador);

    const pregunta = practica ? practica.preguntas[practica.indice] : preguntesPartida[preguntaActual];
    const correcta = pregunta.correcta;
    const acierto = opcio === correcta;

    if (!acierto) {
        botonsOpcions[opcio].classList.add("incorrecta");
    }
    botonsOpcions[correcta].classList.add("correcta");
    bloquejarOpcions();
    botoSeguent.disabled = false;

    if (practica) {
        if (acierto) practica.aciertos++;
        textPuntuacio.textContent = practica.aciertos;
        return;
    }

    const segundosRespuesta = Math.min(SEGONS_PER_PREGUNTA, (performance.now() - inicioPregunta) / 1000);
    tiempoPartida += segundosRespuesta;
    respuestasPartida.push(crearRegistroRespuesta(pregunta, opcio, segundosRespuesta));
    registrarYMostrarEstadistica(pregunta, acierto);
    if (acierto) {
        encerts++;
        puntuacio += PUNTS_PER_ENCERT;
    } else {
        fallades++;
    }
    textPuntuacio.textContent = puntuacio;
}

// ==================================================
// TEMPORITZADOR
// ==================================================

// Sincroniza el contador numérico, la barra visual y su descripción accesible.
function actualizarBarraTiempo() {
    const porcentaje = tempsRestant / SEGONS_PER_PREGUNTA * 100;
    textTemps.textContent = Math.ceil(tempsRestant);
    barraTiempo.style.width = porcentaje + "%";
    barraTiempo.classList.remove("tiempo-medio", "tiempo-critico");
    if (porcentaje <= 100 / 3) {
        barraTiempo.classList.add("tiempo-critico");
    } else if (porcentaje <= 200 / 3) {
        barraTiempo.classList.add("tiempo-medio");
    }
    progresoTiempo.setAttribute("aria-valuenow", Math.ceil(tempsRestant));
}

function iniciarTemporitzador() {
    cancelAnimationFrame(temporitzador);

    tempsRestant = SEGONS_PER_PREGUNTA;
    actualizarBarraTiempo();

    const inicio = performance.now();
    function actualizarTiempo(ahora) {
        tempsRestant = Math.max(0, SEGONS_PER_PREGUNTA - (ahora - inicio) / 1000);
        actualizarBarraTiempo();

        if (tempsRestant <= 0) {
            cancelAnimationFrame(temporitzador);

            respostaDonada = true;
            tiempoPartida += SEGONS_PER_PREGUNTA;
            respuestasPartida.push(crearRegistroRespuesta(preguntesPartida[preguntaActual], null, SEGONS_PER_PREGUNTA));
            registrarYMostrarEstadistica(preguntesPartida[preguntaActual], false);
            fallades++;
            bloquejarOpcions();
            botonsOpcions[preguntesPartida[preguntaActual].correcta].classList.add("correcta");
            avisoTiempo.textContent = `¡Tiempo agotado! Esta es la respuesta correcta. Pulsa ${botoSeguent.textContent} para continuar.`;
            botoSeguent.disabled = false;
        } else {
            temporitzador = requestAnimationFrame(actualizarTiempo);
        }
    }
    temporitzador = requestAnimationFrame(actualizarTiempo);
}

// ==================================================
// PASSAR A LA SEGÜENT PREGUNTA
// ==================================================

function avancarPregunta() {
    if (!respostaDonada || (!partidaActiva && !practica)) {
        return;
    }

    if (practica) {
        practica.indice++;
        if (practica.indice < practica.preguntas.length) {
            mostrarPregunta();
        } else {
            const total = practica.preguntas.length;
            const fallos = total === 1 ? "tu único fallo" : `tus ${total} fallos`;
            resumenPractica.textContent = `Has corregido ${practica.aciertos} de ${fallos}.`;
            resumenPractica.classList.remove("oculto");
            practica = null;
            mostrarPantalla(pantallaResultats);
            resumenPractica.focus();
        }
        return;
    }

    cancelAnimationFrame(temporitzador);

    preguntaActual++;

    if (preguntaActual < preguntesPartida.length) {
        mostrarPregunta();
    } else {
        acabarPartida();
    }
}

// ==================================================
// RESULTATS I REINICI
// ==================================================

function acabarPartida() {
    cancelAnimationFrame(temporitzador);
    partidaActiva = false;

    resultatNom.textContent = nomJugador;
    resultatPuntuacio.textContent = puntuacio;
    resultatEncerts.textContent = encerts;
    resultatFallades.textContent = fallades;
    botonPracticarFallos.classList.toggle("oculto", fallades === 0);
    resumenPractica.classList.add("oculto");

    mostrarPantalla(pantallaResultats);
    const categoria = selectorTipus.value;
    const total = preguntesPartida.length;
    const resultado = {jugador: nomJugador, categoria, total_preguntas: total, aciertos: encerts, tiempo_segundos: Math.ceil(tiempoPartida)};
    estadoGuardado.textContent = "Guardando resultado...";
    rankingResultados.textContent = "";
    const version = ++versionRanking;
    progresoLogros = actualizarProgresoLogros(progresoLogros, respuestasPartida, categoria, categoriasDelJuego());
    logrosGuardados = guardarProgresoLogros(progresoLogros);
    mostrarResumenPartida(respuestasPartida, version);
    guardarResultado(resultado).then(() => {
        if (version !== versionRanking) return;
        estadoGuardado.textContent = "Resultado guardado en el ranking.";
        mostrarRanking(rankingResultados, categoria, total);
    }).catch(() => {
        if (version === versionRanking) estadoGuardado.textContent = "No se pudo guardar el resultado. Puedes seguir jugando.";
    });
}

function iniciarPractica() {
    if (pantallaResultats.classList.contains("oculto")) return;

    const pendientes = preguntesPartida.filter((_, indice) => respuestasPartida[indice].estado !== "correcta");
    if (pendientes.length === 0) return;

    practica = {preguntas: pendientes, indice: 0, aciertos: 0};
    textPuntuacio.textContent = 0;
    mostrarPantalla(pantallaJoc);
    mostrarPregunta();
}

function tornarAInici() {
    cancelAnimationFrame(temporitzador);
    versionRanking++;

    avisoTiempo.textContent = "";

    partidaActiva = false;
    preguntesPartida = [];
    respuestasPartida = [];
    practica = null;
    preguntaActual = 0;
    encerts = 0;
    fallades = 0;
    puntuacio = 0;
    respostaDonada = false;
    tempsRestant = SEGONS_PER_PREGUNTA;

    textPuntuacio.textContent = puntuacio;
    actualizarBarraTiempo();
    botoSeguent.disabled = true;

    mostrarPantalla(pantallaInici);
}

// ==================================================
// CLICS DELS BOTONS
// ==================================================

botoComencar.addEventListener("click", function () {
    if (preguntas.length === 0) {
        inicialitzarQuiz();
        return;
    }
    comencarPartida();
});
botoSeguent.addEventListener("click", avancarPregunta);
botoReiniciar.addEventListener("click", tornarAInici);
botonPracticarFallos.addEventListener("click", iniciarPractica);
document.getElementById("btn-mis-logros").addEventListener("click", mostrarMisLogros);
document.getElementById("btn-volver-logros").addEventListener("click", () => mostrarPantalla(pantallaInici));
selectorTipus.addEventListener("change", prepararCantidad);
selectorCantidad.addEventListener("change", actualizarCantidadDisponible);
document.getElementById("btn-ranking").addEventListener("click", function () {
    rankingInicio.classList.remove("oculto");
    mostrarRanking(rankingInicio, selectorTipus.value, Number(selectorCantidad.value));
});
selectorTipus.addEventListener("change", actualizarRankingInicio);
selectorCantidad.addEventListener("change", actualizarRankingInicio);

for (let i = 0; i < botonsOpcions.length; i++) {
    botonsOpcions[i].addEventListener("click", function () {
        comprovarResposta(i);
    });
}

// Construimos los elementos con textContent para no interpretar el contenido como HTML.
function mostrarResumenPartida(respuestas, version) {
    const listaLogros = document.getElementById("lista-logros");
    const listaRevision = document.getElementById("lista-revision");
    listaLogros.textContent = "";
    listaRevision.textContent = "";

    for (const logro of calcularLogros(respuestas)) {
        const tarjeta = document.createElement("article");
        tarjeta.className = logro.conseguido ? "logro conseguido" : "logro bloqueado";
        const titulo = document.createElement("h4");
        titulo.textContent = `${logro.icono} ${logro.nombre}`;
        const descripcion = document.createElement("p");
        descripcion.textContent = logro.descripcion;
        const estado = document.createElement("span");
        estado.textContent = logro.conseguido ? "Desbloqueado" : "Bloqueado";
        tarjeta.appendChild(titulo);
        tarjeta.appendChild(descripcion);
        tarjeta.appendChild(estado);
        listaLogros.appendChild(tarjeta);
    }

    const elementosEstadisticas = [];
    respuestas.forEach((respuesta, indice) => {
        const tarjeta = document.createElement("article");
        tarjeta.className = `revision revision-${respuesta.estado}`;
        const titulo = document.createElement("h4");
        titulo.textContent = `${indice + 1}. ${respuesta.pregunta}`;
        const estado = document.createElement("p");
        estado.textContent = respuesta.estado === "correcta" ? "✓ Correcta" : respuesta.estado === "tiempo" ? "⏱ Tiempo agotado" : "✗ Incorrecta";
        const elegida = document.createElement("p");
        elegida.textContent = `Tu respuesta: ${respuesta.elegida === null ? "Sin respuesta" : respuesta.elegida}`;
        const correcta = document.createElement("p");
        correcta.textContent = `Respuesta correcta: ${respuesta.correcta}`;
        const estadistica = document.createElement("p");
        estadistica.className = "revision-estadistica";
        estadistica.textContent = "Cargando estadísticas globales...";
        elementosEstadisticas.push(estadistica);
        [titulo, estado, elegida, correcta, estadistica].forEach(elemento => tarjeta.appendChild(elemento));
        listaRevision.appendChild(tarjeta);
    });

    // La revisión es útil incluso sin conexión; los porcentajes llegan después.
    Promise.all([obtenerEstadisticas(), Promise.all(respuestas.map(identificadorPregunta))])
        .then(([estadisticas, ids]) => {
            if (version !== versionRanking) return;
            const porId = new Map(estadisticas.map(dato => [dato.pregunta_id, dato]));
            ids.forEach((id, indice) => {
                const dato = porId.get(id);
                elementosEstadisticas[indice].textContent = dato && dato.respuestas > 0
                    ? `${Math.round(dato.aciertos / dato.respuestas * 100)} % de aciertos globales · ${dato.respuestas} respuestas`
                    : "Todavía no hay estadísticas globales.";
            });
        }).catch(() => {
            if (version === versionRanking) elementosEstadisticas.forEach(elemento => {
                elemento.textContent = "Estadísticas globales no disponibles.";
            });
        });
}

function categoriasDelJuego() {
    return [...new Set(preguntas.map(pregunta => pregunta.tipo))];
}

function mostrarMisLogros() {
    const lista = document.getElementById("lista-mis-logros");
    const resumen = document.getElementById("resumen-mis-logros");
    const aviso = document.getElementById("aviso-almacenamiento");
    const logros = obtenerLogrosGenerales(progresoLogros, categoriasDelJuego());
    const conseguidos = logros.filter(logro => logro.conseguido).length;
    const partidas = progresoLogros.partidas === 1 ? "partida completada" : "partidas completadas";
    resumen.textContent = `${conseguidos} de ${logros.length} desbloqueados · ${progresoLogros.partidas} ${partidas}`;
    aviso.textContent = logrosGuardados ? "" : "No se pudo guardar el progreso en este navegador.";
    lista.textContent = "";
    for (const logro of logros) {
        const tarjeta = document.createElement("article");
        tarjeta.className = logro.conseguido ? "logro conseguido" : "logro bloqueado";
        const nombre = document.createElement("h4");
        nombre.textContent = `${logro.icono} ${logro.nombre}`;
        const descripcion = document.createElement("p");
        descripcion.textContent = logro.descripcion;
        const estado = document.createElement("span");
        estado.textContent = logro.conseguido ? "Desbloqueado" : `${Math.min(logro.actual, logro.objetivo)} / ${logro.objetivo}`;
        tarjeta.appendChild(nombre);
        tarjeta.appendChild(descripcion);
        tarjeta.appendChild(estado);
        lista.appendChild(tarjeta);
    }
    mostrarPantalla(pantallaMisLogros);
}

// Las estadísticas no interrumpen la partida si la conexión falla.
async function registrarYMostrarEstadistica(pregunta, correcta) {
    try {
        await registrarRespuestaGlobal(pregunta, correcta);
        const [id, datos] = await Promise.all([identificadorPregunta(pregunta), obtenerEstadisticas()]);
        if (!partidaActiva || preguntesPartida[preguntaActual] !== pregunta) return;
        const dato = datos.find(item => item.pregunta_id === id);
        if (dato && dato.respuestas > 0) {
            const porcentaje = Math.round(dato.aciertos / dato.respuestas * 100);
            estadisticaPregunta.textContent = `${porcentaje} % de aciertos · ${dato.respuestas} respuestas`;
        }
    } catch (error) {
        if (partidaActiva && preguntesPartida[preguntaActual] === pregunta) {
            estadisticaPregunta.textContent = "Estadísticas no disponibles.";
        }
    }
}

// El ranking se filtra para comparar partidas del mismo tamaño y categoría.
async function mostrarRanking(contenedor, categoria, cantidad) {
    const version = (contenedor.versionConsulta || 0) + 1;
    contenedor.versionConsulta = version;
    contenedor.textContent = "Cargando ranking...";
    try {
        const resultados = await obtenerRanking(categoria, cantidad);
        if (contenedor.versionConsulta !== version) return;
        contenedor.textContent = "";
        const titulo = document.createElement("h3");
        titulo.textContent = `Top 10 · ${categoria} · ${cantidad} preguntas`;
        contenedor.appendChild(titulo);
        if (!resultados.length) {
            const mensaje = document.createElement("p");
            mensaje.textContent = "Todavía no hay resultados para esta selección.";
            contenedor.appendChild(mensaje);
            return;
        }
        const lista = document.createElement("ol");
        resultados.forEach(resultado => {
            const fila = document.createElement("li");
            fila.textContent = `${resultado.jugador} — ${resultado.aciertos}/${resultado.total_preguntas} · ${resultado.tiempo_segundos} s`;
            lista.appendChild(fila);
        });
        contenedor.appendChild(lista);
    } catch (error) {
        if (contenedor.versionConsulta === version) contenedor.textContent = "No se pudo cargar el ranking.";
    }
}

function actualizarRankingInicio() {
    if (!rankingInicio.classList.contains("oculto")) {
        mostrarRanking(rankingInicio, selectorTipus.value, Number(selectorCantidad.value));
    }
}

// Preparem la pàgina quan s'obre.
tornarAInici();
inicialitzarQuiz();

async function inicialitzarQuiz() {
    botoComencar.disabled = true;
    selectorTipus.disabled = true;
    selectorCantidad.disabled = true;
    botoComencar.textContent = "Cargando...";
    const estatCarrega = document.getElementById("estado-carga");
    estatCarrega.textContent = "Cargando las preguntas...";

    try {
        preguntas = await cargarPreguntas();
        prepararTipus();
        prepararCantidad();
        selectorTipus.disabled = false;
        botoComencar.textContent = "Empezar";
        estatCarrega.textContent = "";
    } catch (error) {
        console.error("Error al cargar las preguntas:", error);
        botoComencar.textContent = "Reintentar";
        estatCarrega.textContent =
            "No se pudieron cargar las preguntas. Comprueba la conexión e inténtalo de nuevo. " +
            "Si estás en tu ordenador, abre el proyecto con Live Server.";
    } finally {
        botoComencar.disabled = false;
    }
}
