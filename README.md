# Quiz-game 

# Instrucciones de uso

## Abrir el juego

Accede a la versión publicada en GitHub Pages desde el enlace del repositorio. Para ejecutarlo en tu ordenador, abre el proyecto con Live Server o ejecuta `python -m http.server 8000` desde la carpeta del proyecto y visita `http://localhost:8000`. No abras `index.html` directamente: el navegador puede bloquear la carga del JSON.

Las preguntas están en `dades/preguntas.json`; `js/preguntas.js` las carga y valida, y `js/script.js` gestiona la partida.

## Cómo se juega

- Cada categoría contiene **15 preguntas**. Elige cuántas quieres responder antes de empezar.
- Las preguntas de la categoría se mezclan antes de seleccionar las de la partida.
- Las preguntas se muestran de una en una y tienen **cuatro opciones**.
- Solo una opción es correcta.
- Selecciona una respuesta antes de que termine el tiempo.
- Después de responder, las opciones se bloquean para impedir que cambies la respuesta.
- El juego indica visualmente si has acertado o fallado.
- Pulsa **Siguiente** para continuar con la próxima pregunta.

## Cómo se puntúa
- **Respuesta correcta:** sumas 1 punto.
- **Respuesta incorrecta:** no sumas puntos.
- **Tiempo agotado:** la pregunta cuenta como un fallo y no suma puntos.
- Los fallos no restan puntos.

La puntuación se actualiza durante la partida. Al terminar, se muestra la puntuación final, el número de aciertos y el número de fallos.

## Cómo funciona el temporizador

- Cada pregunta tiene un **tiempo límite**, mostrado mediante una cuenta atrás.
- El contador comienza cuando aparece la pregunta.
- Si respondes antes de que termine, el temporizador se detiene.
- Una barra se reduce y cambia de color a medida que queda menos tiempo.
- Si llega a **cero**, la pregunta cuenta como fallada y se muestra la respuesta correcta. Pulsa **Siguiente** cuando quieras continuar.
- El temporizador se restablece al comenzar cada nueva pregunta.

## Ranking y estadísticas globales

El ranking global muestra los diez mejores resultados por categoría y número de preguntas; se ordena por aciertos y, en caso de empate, por tiempo acumulado de respuesta. Se consulta desde el inicio o al acabar una partida. El resultado se guarda automáticamente y el nombre aparece públicamente. Tras responder se muestra el porcentaje de aciertos de esa pregunta, cuando hay conexión.

Los datos se guardan en Supabase mediante la clave publicable del proyecto. Si falla la conexión, se puede seguir jugando, pero el resultado o las estadísticas pueden no guardarse. La clave de cada pregunta se calcula a partir de su categoría y texto sin modificar el JSON: si cambia cualquiera de los dos, empezarán estadísticas nuevas; preguntas con el mismo texto y categoría comparten estadísticas. Las respuestas y puntuaciones se envían desde el navegador y pueden manipularse, por lo que este ranking no es antitrampas.

## Revisión y logros

Al terminar, la revisión muestra cada pregunta, la respuesta elegida, la correcta y si se agotó el tiempo. Cuando hay conexión también muestra las estadísticas globales disponibles. Los logros de la partida son: acertar todas las preguntas, responder en menos de 3 segundos, conseguir 5 aciertos consecutivos y terminar una partida con algún fallo. Se calculan de nuevo en cada partida y no se guardan permanentemente.

## Mis logros acumulados

Desde el inicio se puede abrir «Mis logros»: contiene 14 retos y muestra el progreso acumulado de las partidas terminadas. Este progreso se guarda localmente en el navegador, no en Supabase ni por nombre de jugador: quienes compartan navegador comparten los logros. Al borrar los datos del navegador o cambiar de dispositivo se pierde o no se traslada. Las partidas anteriores a esta función no se cuentan. Los logros de la pantalla final, en cambio, corresponden a la partida recién terminada.

## Volver a jugar

Al finalizar la partida, pulsa **Reiniciar** para empezar de nuevo.
La puntuación, los aciertos, los fallos y el temporizador se restablecen para la nueva partida.

## Integrantes del equipo y reparto de tareas

El proyecto está desarrollado por cuatro integrantes: **Christian, Albert, Adria y Joan**.

Cada integrante tiene asignadas diferentes tareas para organizar el desarrollo y facilitar el trabajo en equipo.

### Christian - Organización, preguntas y documentación

Christian es el encargado de organizar el proyecto mediante GitHub Projects, preparar las preguntas del quiz y redactar la documentación.

**Tareas principales:**

- Crear el tablero Kanban en GitHub Projects.
- Configurar las columnas Todo, In progress, Review y Done.
- Invitar a los cuatro integrantes al tablero.
- Crear los issues y asignar las tareas a cada integrante.
- Preparar entre 10 y 15 preguntas para el quiz.
- Crear cuatro opciones para cada pregunta e indicar la respuesta correcta.
- Convertir las preguntas a un array de objetos JavaScript.
- Mantener las preguntas en `dades/preguntas.json`, que se carga mediante `js/preguntas.js`.
- Comprobar que las preguntas se carguen correctamente.
- Redactar las instrucciones del juego.
- Explicar el funcionamiento de la puntuación y el temporizador.
- Crear y mantener el archivo `README.md`.
- Revisar las preguntas y probar varias partidas completas.
- Realizar la revisión final de la documentación y del repositorio.

### Albert - Repositorio, estructura HTML y resultados

Albert es el encargado de crear la estructura inicial del proyecto, preparar el HTML y mostrar la pantalla final de resultados.

**Tareas principales:**

- Crear las carpetas y archivos iniciales del proyecto.
- Crear el repositorio en GitHub.
- Dar acceso al repositorio a los demás integrantes.
- Realizar y subir el primer commit.
- Crear el archivo `index.html`.
- Maquetar el título y el contenedor principal del juego.
- Crear la zona de preguntas y los cuatro botones de respuesta.
- Añadir los elementos de puntuación y temporizador.
- Crear el botón Siguiente.
- Preparar el contenedor de la pantalla final de resultados.
- Incluir los elementos para mostrar la puntuación final, los aciertos y los fallos.
- Añadir el botón Reiniciar a la estructura HTML.
- Definir los IDs y las clases que utilizarán CSS y JavaScript.
- Compartir los IDs y clases con Adria y Joan.
- Enlazar los archivos `style.css` y `script.js` con el HTML.
- Comprobar que los archivos se carguen sin errores.
- Implementar la visualización de la pantalla final al terminar las preguntas.
- Mostrar los resultados utilizando los datos de aciertos y fallos que guarda Joan.
- Probar una partida completa y detectar errores en la lógica del juego.

### Adria - Diseño CSS y responsive

Adria es el encargado de desarrollar el diseño visual del juego y adaptarlo a diferentes dispositivos.

**Tareas principales:**

- Elegir la paleta de colores del proyecto.
- Definir las tipografías y los tamaños del texto.
- Diseñar el fondo y el contenedor principal.
- Estilizar el título y las preguntas.
- Diseñar los cuatro botones de respuesta.
- Añadir efectos hover a los botones.
- Estilizar el botón Siguiente.
- Crear las clases CSS para respuestas correctas e incorrectas.
- Utilizar el color verde para las respuestas correctas.
- Utilizar el color rojo para las respuestas incorrectas.
- Diseñar la visualización de la puntuación y el temporizador.
- Estilizar la pantalla final de resultados preparada por Albert.
- Diseñar el botón Reiniciar.
- Adaptar la página a móviles, tablets y ordenadores.
- Utilizar Flexbox, Grid y media queries.
- Comprobar el diseño en diferentes tamaños de pantalla.
- Revisar los elementos HTML y sus IDs para detectar posibles errores.

### Joan - Lógica JavaScript, puntuación y temporizador

Joan es el encargado de desarrollar el funcionamiento principal del juego mediante JavaScript.

**Tareas principales:**

- Mostrar en pantalla las preguntas preparadas por Christian.
- Mostrar las cuatro opciones de cada pregunta.
- Detectar cuándo el jugador selecciona una respuesta.
- Comprobar si la respuesta seleccionada es correcta o incorrecta.
- Aplicar las clases CSS creadas por Adria para mostrar el resultado.
- Bloquear las opciones después de responder.
- Implementar el funcionamiento del botón Siguiente.
- Controlar el índice para avanzar por las preguntas previamente mezcladas.
- Calcular los aciertos del jugador.
- Actualizar la puntuación después de cada respuesta.
- Guardar los aciertos y fallos en variables que Albert pueda utilizar.
- Implementar un temporizador con cuenta atrás para cada pregunta.
- Reiniciar el temporizador al cambiar de pregunta.
- Pasar automáticamente a la siguiente pregunta cuando se agote el tiempo.
- Implementar el funcionamiento del botón Reiniciar.
- Restablecer la puntuación y las preguntas para comenzar otra partida.
- Revisar el funcionamiento de los estilos CSS durante el juego.

## Pruebas y revisión del proyecto

Cada integrante también es responsable de probar una parte del trabajo de sus compañeros.

| Integrante | Pruebas asignadas |
|------------|-------------------|
| Christian | Revisar las preguntas y jugar varias partidas completas. |
| Albert | Probar la lógica del juego y detectar posibles errores. |
| Adria | Revisar la estructura HTML y comprobar los IDs. |
| Joan | Comprobar los estilos CSS durante el funcionamiento del juego. |


