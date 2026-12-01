// Carga el banco de preguntas. La ruta parte de index.html.
async function cargarPreguntas() {
    const respuesta = await fetch("./dades/preguntas.json", { cache: "no-cache" });

    if (!respuesta.ok) {
        throw new Error("No se pudo leer preguntas.json: HTTP " + respuesta.status);
    }

    const datos = await respuesta.json();

    if (!Array.isArray(datos) || datos.length === 0) {
        throw new Error("El JSON debe contener un array de preguntas.");
    }

    // El juego muestra cuatro botones y una única respuesta correcta.
    for (let i = 0; i < datos.length; i++) {
        const pregunta = datos[i];
        if (
            !pregunta ||
            typeof pregunta.tipo !== "string" || pregunta.tipo.trim() === "" ||
            typeof pregunta.pregunta !== "string" || pregunta.pregunta.trim() === "" ||
            !Array.isArray(pregunta.opciones) || pregunta.opciones.length !== 4 ||
            !pregunta.opciones.every(function (opcion) {
                return typeof opcion === "string" && opcion.trim() !== "";
            }) ||
            !Number.isInteger(pregunta.correcta) ||
            pregunta.correcta < 0 || pregunta.correcta > 3
        ) {
            throw new Error("Formato incorrecto en la pregunta " + (i + 1));
        }
    }

    return datos;
}

