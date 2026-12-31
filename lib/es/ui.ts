import { AMELIA } from "./ui/amelia";
import { COYOTE } from "./ui/coyote";
import { FURRY } from "./ui/furry";
import { HEJIRA } from "./ui/hejira";
import { SHARON } from "./ui/sharon";
import { BLACK_CROW } from "./ui/black-crow";
import { BLUE_MOTEL } from "./ui/blue-motel";
import { REFUGE } from "./ui/refuge";
import { STRANGE_BOY } from "./ui/strange-boy";

/**
 * Buttons, headings and labels: the English words as they stand in the components, and the Spanish ones.
 * Words in {braces} are filled in, and must keep their name. What follows a | is a hint that nobody sees.
 */
export const UI = {
  // Navigation
  "Map": "Mapa",
  "Back to the map": "Volver al mapa",
  "Back to the Map": "Volver al mapa",
  "The Song": "La canción",
  "The Story": "La historia",
  "The story": "La historia",
  "The map": "El mapa",
  "Back to “{title}”": "Volver a “{title}”",
  "References": "Referencias",
  "Photos": "Fotos",
  "Threads|short": "Hilos",
  "Sections": "Secciones",
  "Sections of the page": "Secciones de la página",
  "Activity": "Actividad",
  "Previous": "Anterior",
  "Next": "Siguiente",
  "After the last song": "Después de la última canción",
  "What happened next": "Qué pasó después",
  "Credits and sources": "Créditos y fuentes",
  "This road isn’t on the map": "Este camino no está en el mapa",

  // Song page
  "The title track": "La canción que da nombre al disco",
  "Track {n} of Joni Mitchell's Hejira (1976): the story, the people and the places behind \"{title}\". {city}.":
    "Canción {n} de Hejira (1976), el disco de Joni Mitchell: la historia, las personas y los lugares que hay detrás de “{title}”. {city}.",
  "Track {n}": "Canción {n}",
  "Rolling Thunder Revue": "Gira Rolling Thunder Revue",
  "Tour with Guerin": "De gira con Guerin",
  "Cross-country solo": "Sola, de costa a costa",
  "Meet {name}": "Conoce a {name}",
  "attributed, source unconfirmed": "frase atribuida, sin fuente confirmada",
  "our translation": "traducción nuestra",
  "Play from {time}": "Escuchar desde {time}",
  "Skip the lyrics": "Saltar la letra",
  "Go to the activity: {name}": "Ir a la actividad: {name}",
  "The Photoshoot": "La sesión de fotos",
  "Musicians": "Músicos",
  "Threads": "Hilos entre canciones",
  "Go to the song": "Ir a la canción",
  "Gallery": "Galería",
  "guest": "invitado",
  "Only on this song": "Solo en esta canción",
  "On {count} songs": "En {count} canciones",
  "Read more": "Leer más",
  "No free photo found. This is the instrument.": "No encontramos una foto libre de derechos. Este es el instrumento.",

  // Pictures
  "Close": "Cerrar",
  "drawing": "dibujo",
  "Drawing: {what}": "Dibujo: {what}",
  "See the picture larger: {what}": "Ver la imagen más grande: {what}",
  "Picture, larger": "Imagen ampliada",
  "Previous picture": "Imagen anterior",
  "Next picture": "Imagen siguiente",
  "Strum the sky": "Rasguea el cielo",
  "Drawing: six jets leave six white trails, side by side, over a desert road with one small car on it":
    "Dibujo: seis aviones dejan seis estelas blancas, una al lado de la otra, sobre una carretera del desierto con un solo auto pequeño",

  // Music
  "Music": "Música",
  "Listen": "Escuchar",
  "Listen to “{title}”": "Escuchar “{title}”",
  "Pause “{title}”": "Pausar “{title}”",
  "The whole song, from YouTube, with the lyrics following along.":
    "La canción completa, desde YouTube. La letra avanza con la música.",
  "The cover of Hejira": "La portada de Hejira",
  "To the lyrics": "Ir a la letra",
  "Enter the song": "Entrar en la canción",
  "Now playing": "Sonando",
  "Hear it from here": "Escuchar desde aquí",
  "Keep listening": "Seguir escuchando",
  "Loading…": "Cargando…",
  "Press play": "Toca reproducir",
  "Tap the video": "Toca el video",
  "Paused": "En pausa",
  "Didn’t load": "No cargó",
  "Play": "Reproducir",
  "Pause": "Pausar",
  "Another song": "Otra canción",
  "Position in the song": "Momento de la canción",
  "{at} of {duration}": "{at} de {duration}",
  "Keep the photo in sight": "Dejar la foto a la vista",
  "Put the photo down on the page": "Volver a poner la foto en la página",
  "Keep it in sight": "Dejarla a la vista",
  "Put it down on the page": "Volver a ponerla en la página",
  "Stop the music": "Quitar la música",

  // Encounters
  "Sources:": "Fuentes (en inglés):",

  // What there is to do on each song: a file for each, in lib/es/ui. The same English words can only be in one of them.
  ...AMELIA,
  ...COYOTE,
  ...FURRY,
  ...HEJIRA,
  ...SHARON,
  ...BLACK_CROW,
  ...BLUE_MOTEL,
  ...REFUGE,
  ...STRANGE_BOY,

  // Musicians
  "{name} on Joni Mitchell's Hejira (1976): {plays}.": "{name} en Hejira (1976), el disco de Joni Mitchell: {plays}.",
  "{plays} on Hejira": "{plays} en Hejira",
  "On the album · one song of 9": "En el disco · una canción de 9",
  "On the album · {n} songs of 9": "En el disco · {n} canciones de 9",
  "The other musicians": "Los otros músicos",

  // The way in
  "Enter Hejira": "Entrar en Hejira",
  "A woman on a frozen lake opens her black cape, and it becomes the wings of a crow":
    "En un lago helado, una mujer abre su capa negra, que se convierte en las alas de un cuervo",
  "running away": "huir",
  "with honor": "con honor",
  "entering the museum": "entrando al museo",

  // The strip of paper with the music
  "Listen while you read": "Escucha mientras lees",
  "Nine songs, shuffled": "Nueve canciones, al azar",

  // The map
  "The Map": "El mapa",
  "Nine songs and three journeys, 1975 to 1976, stop by stop.": "Nueve canciones y tres viajes, de 1975 a 1976, parada por parada.",
  "a map of three journeys, 1975 – 1976": "un mapa de tres viajes, 1975 – 1976",
  "What the map shows": "Qué muestra el mapa",
  "Nine songs": "Nueve canciones",
  "The nine songs": "Las nueve canciones",
  "All of the map": "Todo el mapa",
  "Map of the {journey}": "Mapa del viaje: {journey}",
  "Map of the nine songs": "Mapa de las nueve canciones",
  "Zoom in": "Acercar",
  "Zoom out": "Alejar",
  "Put the map back": "Volver a poner el mapa en su lugar",
  "Push the map sideways to look around. Two fingers bring it closer.": "Empuja el mapa hacia los lados para mirar. Con dos dedos se acerca.",
  "Drag the map to look around.": "Arrastra el mapa para mirar.",
  "Travel the journey": "Recorrer el viaje",
  ", stop {n} of {total}": ", parada {n} de {total}",
  "{n} stops. The first is": "{n} paradas. La primera es",
  "{n} of {total}: {title}, {date}": "{n} de {total}: {title}, {date}",
  "Not started": "Sin empezar",
  "Back": "Atrás",
  "Stop": "Parada",
  "Next stop|on the map": "Próxima parada",
  "Start in": "Empezar en",
  "Next journey": "Próximo viaje",
  "Back to": "Volver a",
  "Where the songs come from": "De dónde vienen las canciones",
  "Between November 1975 and the summer of 1976 Joni Mitchell joined a circus, lost a drummer, and drove home the long way round. These nine songs are what she brought back.":
    "Entre noviembre de 1975 y el verano de 1976, Joni Mitchell se fue con un circo, perdió a un baterista y volvió a casa en auto por el camino largo. Estas nueve canciones son lo que trajo de vuelta.",
  "Choose a song on the map to see where it happened. Or choose a journey, and travel it one stop at a time.":
    "Elige una canción en el mapa para ver dónde pasó. O elige un viaje, y recórrelo parada por parada.",
  "Nobody wrote down the route. The stops come from her songs and interviews, and the line between them is a guess.":
    "Nadie anotó la ruta. Las paradas salen de sus canciones y entrevistas, y la línea que las une es una suposición.",
  "The line goes through every concert in order. Nobody kept the drivers’ maps, so between the towns it follows the big roads.":
    "La línea pasa por todos los conciertos, en orden. Nadie guardó los mapas de los conductores, así que entre un pueblo y otro sigue las carreteras grandes.",
  "How she travelled": "En qué viajaba",
  "How they travelled": "En qué viajaban",
  "Source:": "Fuente (en inglés):",
  "Wikipedia, on this place": "Wikipedia, sobre este lugar",
  "The song it left behind": "La canción que dejó",
  "The songs it left behind": "Las canciones que dejó",
  "Go to stop {n}": "Ir a la parada {n}",
  "Stop {n} of {total}": "Parada {n} de {total}",
  "The venue": "El lugar del concierto",
  "The other nights": "Las otras noches",
  "The small dots on the map. We don’t have a story for these, but somebody bought a ticket, and there was a concert.":
    "Los puntos pequeños del mapa. De estos no tenemos una historia, pero alguien compró una entrada, y hubo un concierto.",
  "Canada": "Canadá",
  "United States": "Estados Unidos",

  // The Earth at night
  "The cities are off.": "Las ciudades están apagadas.",
  "All nine are lit.": "Las nueve están encendidas.",
  "Nine songs, nine places. Choose one.": "Nueve canciones, nueve lugares. Elige uno.",
  "{n} of {total} lit": "{n} de {total} encendidas",
  "North America at night from space: the cities are bright dots and webs, and the rest is black":
    "América del Norte de noche, desde el espacio: las ciudades son puntos y telarañas de luz, y el resto es negro",
  "Touch a number on the picture, or a song in the list. Its light comes on, and you can read what is there now.":
    "Toca un número en la imagen, o una canción en la lista. Se enciende su luz, y puedes leer qué hay ahí ahora.",
  "Now there are only nine lights. She isn’t at any of them. She had already left.":
    "Ahora solo quedan nueve luces. Ella no está en ninguna. Ya se había ido.",
  "Light the first one": "Encender la primera",
  "Light the next one": "Encender la siguiente",
  "Turn the cities on": "Encender las ciudades",
  "Turn off the cities": "Apagar las ciudades",
} as const;
