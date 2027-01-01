import { makeSay } from "../say";
import { EPILOGUE_TEXTS } from "./epilogue";
import { FLIGHT_TEXTS } from "./last-flight";
import { MAP_TEXTS } from "./map";

/** The credits page, by its English text. It lists the pictures of every room, so it needs the words of all of them */
export const sayCredits = makeSay({
  ...FLIGHT_TEXTS,
  ...MAP_TEXTS,
  ...EPILOGUE_TEXTS,

  // Instruments, one by one
  "vocals": "voz",
  "rhythm guitar": "guitarra rítmica",
  "guitar": "guitarra",
  "electric guitar": "guitarra eléctrica",

  // Top
  "Who took the photographs, who played on the record, and where each story comes from: every credit and source of this unofficial museum of Joni Mitchell's Hejira (1976).":
    "Quién tomó las fotografías, quién toca en el disco y de dónde sale cada historia: todos los créditos y las fuentes de este museo no oficial de Hejira (1976), de Joni Mitchell.",
  "This museum is full of things other people made. There are {n} pictures here from libraries, museums and strangers with good cameras, and this is where they get their names back.":
    "Este museo está lleno de cosas que hicieron otras personas. Aquí hay {n} imágenes que vienen de bibliotecas, museos y desconocidos con buenas cámaras, y este es el lugar donde recuperan su nombre.",
  "Whose is it?": "¿De quién es?",
  "**This is an unofficial tribute.** Nobody connected with Joni Mitchell, her record company or her publishers has made it, paid for it or approved it.":
    "**Este es un homenaje no oficial.** Nadie relacionado con Joni Mitchell, su discográfica o sus editoriales lo ha hecho, pagado ni aprobado.",
  "The songs, the lyrics, the recordings and the album artwork belong to their owners. All nine songs are by Joni Mitchell, © 1976 Crazy Crow Music. They are here so that they can be understood and enjoyed, and nothing here is for sale. The best thank-you is to buy the record.":
    "Las canciones, las letras, las grabaciones y el arte del disco pertenecen a sus dueños. Las nueve canciones son de Joni Mitchell, © 1976 Crazy Crow Music. Están aquí para que se puedan entender y disfrutar, y aquí no se vende nada. La mejor manera de dar las gracias es comprar el disco.",
  "On this page": "En esta página",
  "The record": "El disco",
  "Photographs of Joni": "Fotografías de Joni",
  "Song by song": "Canción por canción",
  "Made for this museum": "Hecho para este museo",
  "Tools and data": "Herramientas y datos",

  // The people
  "The people on the record": "La gente del disco",
  "{n} musicians in all, and never more than {max} on one song.": "{n} músicos en total, y nunca más de {max} en una misma canción.",
  "On every song": "En todas las canciones",
  "The cover: designed by Joni Mitchell, with art direction by Glen Christensen, photographs by Norman Seeff and Joel Bernstein, and prints by Keith Williamson. From the [album credits at jonimitchell.com](https://jonimitchell.com/music/album.cfm?id=10).":
    "La portada: diseño de Joni Mitchell, dirección de arte de Glen Christensen, fotografías de Norman Seeff y Joel Bernstein, y copias de Keith Williamson. De los [créditos del disco en jonimitchell.com](https://jonimitchell.com/music/album.cfm?id=10).",

  // Joni
  "The photographs of Joni": "Las fotografías de Joni",
  "Two photographers made the pictures for this album. Norman Seeff worked with her in a studio. Joel Bernstein went out with her on a frozen lake in Wisconsin. These photographs are **copyrighted, and all rights are reserved**. They are not free to copy from here.":
    "Dos fotógrafos hicieron las imágenes de este disco. Norman Seeff trabajó con ella en un estudio. Joel Bernstein salió con ella a un lago helado de Wisconsin. Estas fotografías **tienen derechos de autor, y todos los derechos están reservados**. No se pueden copiar libremente desde aquí.",
  "Photographer not confirmed": "Fotógrafo sin confirmar",
  "How we know": "Cómo lo sabemos",
  "Behind the words of {title}": "Detrás de la letra de {title}",
  "In the gallery of {title}": "En la galería de {title}",
  "Where it says “not confirmed,” the picture is probably by one of the two, but we haven’t found a source that says which.":
    "Donde dice “sin confirmar”, la foto es probablemente de uno de los dos, pero no hemos encontrado una fuente que diga de cuál.",

  // Songs
  "Where each story comes from, and who took the pictures. The name takes you to the original, and the licence tells you what you may do with it. Many pictures were made smaller for this site, and some are cropped.":
    "De dónde sale cada historia, y quién hizo las imágenes. El nombre te lleva al original, y la licencia te dice qué puedes hacer con él. Muchas imágenes se achicaron para este sitio, y algunas están recortadas.",
  "Songs": "Canciones",
  "Read": "Leído (en inglés)",
  "The quote at the top of that page is said to be hers. We haven’t found where she said it.":
    "Se dice que la frase que abre esa página es de ella. No hemos encontrado dónde la dijo.",
  "Seen": "Visto",
  "On the map": "En el mapa",
  "The players": "Los músicos",
  "After the last song": "Después de la última canción",
  "In the other rooms": "En las otras salas",
  "Author unknown": "Autor desconocido",
  "Also in {songs}": "También en {songs}",

  // Museum
  "**The texts.** The stories, the notes under the lyrics, the captions and the explanations were written for this site.":
    "**Los textos.** Las historias, las notas de las letras, los epígrafes y las explicaciones se escribieron para este sitio.",
  "**The drawings.** The small scenes beside the lyrics, the map and its details, and the pieces you can play with. They are drawings, and not evidence of anything.":
    "**Los dibujos.** Las pequeñas escenas al lado de las letras, el mapa con sus detalles y las piezas con las que puedes jugar. Son dibujos, y no prueban nada.",
  "**The symbols of the songs.** Five were drawn for the site. The coyote, the red plane, the guitar player and the boy began as illustrations whose author we have not been able to name.":
    "**Los símbolos de las canciones.** Cinco se dibujaron para el sitio. El coyote, el avión rojo, el guitarrista y el muchacho empezaron como ilustraciones cuyo autor no hemos podido identificar.",

  // Tools
  "**When each line is sung.** The timings that let the lyrics follow the music come from [lrclib.net](https://lrclib.net), a free collection made by its users. We took the times, not the words.":
    "**Cuándo se canta cada verso.** Los tiempos que permiten que la letra siga a la música vienen de [lrclib.net](https://lrclib.net), una colección gratuita hecha por sus usuarios. Tomamos los tiempos, no las palabras.",
  "**The music.** It plays from YouTube, in YouTube’s own player, from the album as her label publishes it there. Two nights of 1975 were shared there by other people: Augusta by James Milliken, and Toronto by MrBroaderSensibilities. Sharon Bell’s record of 1979 was shared by Prairie to Pine. Montreal 1975, and Durham, Boston and Fort Worth 1976, are from “Joni Mitchell Archives, Vol. 4” (Rhino, 2024). No recording is kept on this site.":
    "**La música.** Suena desde YouTube, en el reproductor de YouTube, tal como la publica allí la discográfica. Dos noches de 1975 las compartieron allí otras personas: Augusta, James Milliken, y Toronto, MrBroaderSensibilities. El disco de Sharon Bell, de 1979, lo compartió Prairie to Pine. Montreal 1975, y Durham, Boston y Fort Worth 1976, son de “Joni Mitchell Archives, Vol. 4” (Rhino, 2024). En este sitio no se guarda ninguna grabación.",
  "**The thirty seconds of each song, with her chords.** They are the samples that Apple Music offers, and they play from there. The whole songs come from the label’s videos on YouTube.":
    "**Los treinta segundos de cada canción, con sus acordes.** Son las muestras que ofrece Apple Music, y suenan desde allí. Las canciones enteras vienen de los videos de la discográfica en YouTube.",
  "**The guitar, the bass and the piano that you can play.** They are real instruments, recorded note by note by people who gave the recordings away ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)). The guitar is [Shinyguitar](https://github.com/sfzinstruments/karoryfer.shinyguitar), an archtop played by D. Smolken for Karoryfer. The bass is [flbass](https://github.com/cleary/samples-flbass), a fretless Maton recorded by cleary. The piano is an old upright Knight, recorded by Simon Dalzell, from the [Versilian Community Sample Library](https://github.com/sgossner/VCSL). None of them is the instrument on the record.":
    "**La guitarra, el bajo y el piano que puedes tocar.** Son instrumentos reales, grabados nota por nota por personas que regalaron las grabaciones ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)). La guitarra es [Shinyguitar](https://github.com/sfzinstruments/karoryfer.shinyguitar), una guitarra de caja arqueada tocada por D. Smolken para Karoryfer. El bajo es [flbass](https://github.com/cleary/samples-flbass), un Maton sin trastes grabado por cleary. El piano es un viejo piano vertical Knight, grabado por Simon Dalzell, de la [Versilian Community Sample Library](https://github.com/sgossner/VCSL). Ninguno es el instrumento del disco.",
  "**The maps.** Coastlines from [Natural Earth](https://www.naturalearthdata.com), and state borders from the US Census Bureau, prepared as [world-atlas](https://github.com/topojson/world-atlas) and [us-atlas](https://github.com/topojson/us-atlas).":
    "**Los mapas.** Las costas son de [Natural Earth](https://www.naturalearthdata.com), y las fronteras de los estados, de la Oficina del Censo de Estados Unidos, preparadas como [world-atlas](https://github.com/topojson/world-atlas) y [us-atlas](https://github.com/topojson/us-atlas).",
  "**The lights at night.** The globe on the last page is made from the Black Marble map, by [NASA Earth Observatory](https://visibleearth.nasa.gov/images/144898/earth-at-night-black-marble-2016-color-maps) (Joshua Stevens and Miguel Román). Public domain.":
    "**Las luces de la noche.** El globo de la última página está hecho con el mapa Black Marble, de [NASA Earth Observatory](https://visibleearth.nasa.gov/images/144898/earth-at-night-black-marble-2016-color-maps) (Joshua Stevens y Miguel Román). Dominio público.",
  "**The letters.** Italiana, Cormorant Garamond, IM Fell English, Courier Prime, Reenie Beanie and Homemade Apple, all free, from [Google Fonts](https://fonts.google.com).":
    "**Las letras.** Italiana, Cormorant Garamond, IM Fell English, Courier Prime, Reenie Beanie y Homemade Apple, todas gratuitas, de [Google Fonts](https://fonts.google.com).",
  "If something here is yours and the credit is wrong, it’s a mistake, not a decision.":
    "Si algo de aquí es tuyo y el crédito está mal, es un error, no una decisión.",
});
