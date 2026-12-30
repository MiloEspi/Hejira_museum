# Hejira Museum: plan de mejora

Revisión del 29/12/2026. El último commit es del 29/05/2026.

## Dónde quedó

- Funcionan la intro, el mapa y las 9 páginas de canciones. El build y TypeScript pasan. ESLint marca 6 errores y 3 avisos.
- Hay cambios sin commitear en 4 archivos del mapa (`Cuaderno`, `HejiraMap`, `MapLegend`, `SongMarker`): textos más grandes, pluma y brújula nuevas, popups corregidos.
- El epílogo `/refuge-of-the-roads` está vacío: la página carga en blanco.
- No hay música: `public/audio` solo tiene un README y el reproductor existente es una animación sin sonido que no se usa.

## Qué está mal

### Contenido (lo más importante en un museo)

| Problema | Dónde |
|---|---|
| Las 7 citas atribuidas a Joni no tienen fuente. Ninguna aparece textual en los dos artículos que revisé; algunas se parecen a cosas que sí dijo. La de Sharon es casi la letra de la canción. | `lib/song-content.ts`, campo `joniQuote` |
| John Guerin figura en la batería de "Black Crow", que no tiene batería (el propio texto de la página lo dice). | `lib/songs-data.ts:264` |
| Falta John Guerin en "Furry Sings the Blues", donde sí toca. | `lib/songs-data.ts:118` |
| "Blue Motel Room" aparece como Florida y como Savannah, y como gira de Guerin y viaje solo a la vez. | `lib/songs-data.ts:290-307` |
| "A Strange Boy": una parte dice que era un skater de la costa noreste, otra que era un auxiliar de vuelo. | `lib/songs-data.ts:151` |
| El viaje empezó con dos amigos, de Los Ángeles a Nueva Inglaterra; Joni siguió sola desde Maine. El mapa omite ese primer tramo. | `lib/routes-coords.ts`, `lib/journey-data.ts` |
| "Hejira" figura como escrita en el viaje sola, pero hay una versión en vivo publicada, "Traveling (Hejira)", del 7/2/1976. La canción ya existía. | `lib/songs-data.ts:174` |
| Fecha del encuentro con Furry: el plan original dice 5/2/1976, el Ottawa Citizen dice fines de 1975. Hay que resolverlo o contar la duda. | `lib/song-content.ts:160` |

`Media/plan,songs,story,references.txt` contiene algunos de estos errores, así que no sirve como fuente única.

### Redacción

- El tono es de informe académico: "se erige como", "soliloquio magistral", "arquitectura lírica". Explica la canción en vez de contar qué pasó.
- Las personas tienen dos oraciones cada una. La ficha de Amelia Earhart no dice quién fue, qué logró ni cómo desapareció.
- El sitio mezcla idiomas: interfaz en inglés; historias, anotaciones y fichas en español.

### Uso y técnica

- **Mapa en el celular:** se ve diminuto, el botón tapa el título y las canciones se previsualizan solo con hover.
- **Mapa con teclado:** hay 52 elementos enfocables y todos son estados o países. Ninguna canción es accesible con teclado.
- **Navegación de canción en el celular:** los enlaces se superponen.
- **Intro:** un clic temprano no la saltea; tardó 3,6 s en salir igual. Ignora la preferencia de movimiento reducido.
- **Buscadores y enlaces compartidos:** el servidor manda solo "opening the journal...", las 9 páginas comparten título y una canción inexistente responde 200 en vez de 404.
- **Contraste:** la etiqueta del viaje y los datos del hero casi no se leen sobre la foto.
- **Galería:** muestra 3 fotos al azar, sin epígrafe ni crédito. Cuatro fotos pesan menos de 7 KB y se ven borrosas. La tapa está triplicada.
- **Código muerto:** toda la carpeta `components/capsule`, `lib/capsule-data.ts`, GSAP, Howler y varios componentes vacíos.
- `CLAUDE.md` apunta a un `AGENTS.md` que no existe.

### Derechos, antes de publicarlo

- Las letras completas de las 9 canciones están en el sitio y tienen copyright. Recomiendo mostrar solo los versos anotados y enlazar a jonimitchell.com para el resto.
- Las fotos de Joni de Seeff y Bernstein también tienen dueño. Conviene acreditarlas siempre y pedir permiso o reemplazarlas si el sitio va a ser público.

### Encontrado al hacer la base

- Las rutas del mapa de las dos giras no coincidían con las fechas reales. La de Guerin pasaba por Las Vegas, Phoenix y Nashville; en realidad fue de Minneapolis a Madison, del 16/1 al 29/2 de 1976. Corregidas con la [cronología de jonimitchell.com](https://www.jonimitchell.com/chronology/byyear.cfm?year=1976).
- Joni tocó en Memphis el 4/2/1976, lo que respalda el 5/2 como fecha del encuentro con Furry.
- `lib/capsule-data.ts` no se usa, pero tiene textos propios sobre "Black Crow". Se conserva hasta reescribir esa canción.

## Propuesta

### 1. Personajes vivos

Un componente `Encounter` (encuentro) que se abre desde la letra, la historia o la ficha. A pantalla completa, con el mismo papel y tipografías del cuaderno:

1. **Retrato** con nombre, fechas y una línea que dé ganas de seguir.
2. **Su vida en 4 a 6 escenas**, cada una con foto, fecha, lugar y un párrafo corto.
3. **Una pieza interactiva propia**, distinta para cada uno.
4. **El cruce con Joni:** qué pasó entre ellos, o por qué lo eligió.
5. **Fuentes y créditos** de cada dato y foto.

| Persona | Canción | Pieza propia |
|---|---|---|
| Amelia Earhart | Amelia | Su último vuelo de 1937 sobre un mapa, escala por escala, hasta que la línea se corta antes de la isla Howland |
| Furry Lewis | Furry Sings the Blues | Las dos versiones enfrentadas: lo que cantó Joni y la queja pública de Furry por usar su nombre sin pagarle |
| Sam Shepard | Coyote | Páginas del diario de la gira Rolling Thunder |
| Sharon Bell | Song for Sharon | Dos vidas en paralelo: lo que cada una soñaba y lo que le tocó |
| Chögyam Trungpa | Refuge of the Roads | Los tres días en Colorado, incluido su lado polémico |
| Jaco Pastorius | Coyote, Hejira, Black Crow, Refuge | Un mástil sin trastes que muestra cómo suena distinto |
| John Guerin | Varias | La relación seguida a lo largo del disco |

Versión corta para W.C. Handy, Neil Young, Toller Cranston, Larry Carlton y el resto de los músicos. De Sharon Bell, que no es figura pública, solo lo que ya esté publicado.

**Fotos:** Wikipedia tiene imagen marcada como libre para Earhart, Furry Lewis (1970), Shepard, Trungpa, Handy, Pastorius, Guerin (1976), Feldman (1976), Cranston (1977), Beale Street y Earthrise. Falta confirmar la licencia y el crédito de cada archivo antes de usarlo. No encontré foto libre de Sharon Bell ni de la gira Rolling Thunder en su artículo; ahí irían ilustraciones o documentos.

### 2. Texto nuevo, directo en inglés

No conviene traducir lo actual y después mejorarlo: se reescribe una sola vez, en inglés.

- Cada historia arranca en una escena concreta (un lugar, un gesto, un objeto) y recién después interpreta.
- Orden: qué pasó, quién estaba, qué hizo Joni con eso, qué escuchar en la canción.
- Las anotaciones agregan un dato o una imagen; no repiten el verso con otras palabras.
- Citas solo con fuente enlazada. Las 7 actuales se reemplazan o se borran.
- Cada dato discutido se cuenta como discutido.

### 3. Música

Sí, se puede. Los 9 temas están en Apple Music con preview de 30 segundos, y el catálogo de Joni volvió a Spotify en 2024.

- **Recomendado:** el reproductor oficial de Spotify en cada canción, cargado recién cuando se toca "Listen". Quien tenga la sesión iniciada puede escuchar el tema entero; el resto, un preview.
- **Descartado:** subir los MP3 (sin licencia) y usar los previews de Apple como ambientación (sus condiciones los limitan a promocionar la tienda).
- **Cambio del 30/12/2026:** Spotify se reemplazó por un solo reproductor para todo el sitio (`lib/radio.ts`), con los audios oficiales de YouTube: temas enteros y sin cuenta. YouTube exige que su video quede a la vista, de 200×200 como mínimo.
- **Ambiente opcional:** viento en la intro, ruta en el mapa y motor de avión en Amelia, con grabaciones de uso libre. Apagado por defecto y con un botón visible.

## Orden de trabajo

1. **Base (hecho el 29/12/2026, rama `mejora/base`).** Commitear lo pendiente. Corregir créditos, contradicciones y citas. Arreglar títulos por página, 404, contenido en el servidor, salto de la intro y errores de lint. Borrar el código muerto.
2. **Amelia completa, como piloto (hecho y revisado el 29/12/2026).** Texto nuevo en inglés, `Encounter` de Amelia Earhart con fotos y mapa del último vuelo, reproductor y ambiente. La revisás y ajustamos el estilo antes de repetirlo.
3. **Furry y Coyote (hecho el 29/12/2026, falta tu revisión).** Incluye los ajustes pedidos en Amelia: mapa, saltos a la historia, notas más grandes y referencias con imágenes. Prueban que el formato sirve para historias muy distintas.
4. **Las otras 6 canciones (hecho el 29/12/2026, falta tu revisión).** Historia, notas, referencias, canción y tiempos de la letra en cada una. Personas: Jaco Pastorius, Sharon Bell, John Guerin, Chögyam Trungpa y el cuervo, cada una con una pieza interactiva; "A Strange Boy" tiene un piano para tocar, porque el protagonista nunca fue identificado. El mapa y la interfaz ya no muestran español. Pendiente: `lib/capsule-data.ts` sigue en español, pero no lo usa ninguna página.
5. **Mapa y celular.** Primer tramo del viaje, canciones accesibles con teclado y toque, y una lista de canciones como alternativa en pantallas chicas.
6. **Epílogo.** El cierre del recorrido, con Earthrise y el regreso.
7. **Publicación.** Letras, permisos, créditos, imagen para compartir y rendimiento.

Cada paso termina con build, lint y revisión en escritorio y celular.

## Decisiones tuyas

- **Letras:** ¿solo versos anotados con enlace a la letra oficial (recomendado), o completas y sitio privado?
- **Uso:** ¿va a ser público o es un proyecto personal o de portfolio? Cambia cuánto importan los permisos de las fotos.

## Fuentes revisadas

- [Créditos del disco, jonimitchell.com](https://jonimitchell.com/music/album.cfm?id=10)
- [Hejira, Wikipedia](https://en.wikipedia.org/wiki/Hejira_(album))
- [The trouble she's seen, Ottawa Citizen, 2006](https://jonimitchell.com/library/view.cfm?id=1459)
- [Furry Lewis is Furious at Joni, Rolling Stone, 1977](https://jonimitchell.com/library/view.cfm?id=107)
- [Reproductor de Spotify, documentación](https://developer.spotify.com/documentation/embeds/tutorials/troubleshooting)
- [Condiciones de los previews de Apple](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/index.html)
- [Vuelta de Joni a Spotify, Rolling Stone, 2024](https://www.rollingstone.com/music/music-news/joni-mitchell-music-return-spotify-joe-rogan-protest-1234992708/)
