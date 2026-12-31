import { makeSay } from "../say";
import { TEXTS } from "./texts";

/** The pages of the musicians, by their English text */
export const sayMusicians = makeSay({
  ...TEXTS,

  // Joni Mitchell
  "voice, rhythm guitar, electric guitar": "voz, guitarra rítmica y guitarra eléctrica",
  "She wrote all nine songs, sang them, and built them on her own guitar.":
    "Escribió las nueve canciones, las cantó y las construyó con su propia guitarra.",
  "Born": "Nacimiento",
  "November 7, 1943, Fort Macleod, Alberta, Canada": "7 de noviembre de 1943, Fort Macleod, Alberta, Canadá",
  "Grew up in": "Creció en",
  "Saskatchewan": "Saskatchewan",
  "Also": "Además",
  "A painter. She produced this album with the engineer Henry Lewy.": "Es pintora. Produjo este disco con el ingeniero de sonido Henry Lewy.",
  "She started singing in small clubs in Saskatoon and then in Toronto, and moved to the United States in 1965. Other singers made some of her songs famous before she did.":
    "Empezó a cantar en clubes pequeños de Saskatoon y después de Toronto, y en 1965 se mudó a Estados Unidos. Otros cantantes hicieron famosas algunas de sus canciones antes que ella.",
  "By 1974 she was moving towards jazz, with the L.A. Express as her band. Hejira, two years later, came out of a winter on tour and a long drive home alone.":
    "En 1974 ya iba hacia el jazz, con L.A. Express como banda. Hejira, dos años después, salió de un invierno de gira y de un largo viaje de vuelta a casa, sola en su auto.",
  "She often tunes the guitar in her own ways, to open chords. That is a large part of why these songs don't sound like anybody else's.":
    "Muchas veces afina la guitarra a su manera, con acordes abiertos: las cuerdas ya suenan a acorde sin apretar ninguna. En buena parte por eso estas canciones no se parecen a las de nadie.",

  // Larry Carlton
  "lead guitar, acoustic guitar": "guitarra solista y guitarra acústica",
  "One of the most wanted studio guitarists of the 1970s.": "Uno de los guitarristas de estudio más buscados de los años setenta.",
  "March 2, 1948, Torrance, California": "2 de marzo de 1948, Torrance, California",
  "Started": "Comienzos",
  "Guitar lessons at the age of six": "Clases de guitarra desde los seis años",
  "Also played with": "También tocó con",
  "Steely Dan, the Crusaders, Michael Jackson, Linda Ronstadt": "Steely Dan, The Crusaders, Michael Jackson, Linda Ronstadt",
  "He played surf guitar at high school, then discovered jazz on the radio. In the 1970s he played on hundreds of recording sessions, in pop, soul, country and jazz.":
    "En la secundaria tocaba surf, el rock de las playas de California, y después descubrió el jazz por la radio. En los años setenta tocó en cientos de sesiones de grabación, de pop, soul, country y jazz.",
  "His solo on Steely Dan's “Kid Charlemagne”, from the same year as Hejira, is one of the best known guitar solos of the decade.":
    "Su solo en “Kid Charlemagne”, de Steely Dan, del mismo año que Hejira, es uno de los solos de guitarra más conocidos de la década.",

  // Jaco Pastorius
  "He changed what people thought an electric bass could do.": "Cambió lo que la gente creía que se podía hacer con un bajo eléctrico.",
  "December 1, 1951, Norristown, Pennsylvania": "1 de diciembre de 1951, Norristown, Pensilvania",
  "Died": "Muerte",
  "September 21, 1987, Florida": "21 de septiembre de 1987, Florida",
  "Near Fort Lauderdale, Florida": "Cerca de Fort Lauderdale, Florida",
  "Band": "Banda",
  "Weather Report, 1976 to 1981": "Weather Report, de 1976 a 1981",
  "He played drums until he hurt his wrist at 13. Later he bought a double bass, which cracked in the Florida humidity, and traded it for a Fender electric bass. He took the frets out, so the notes could slide.":
    "Tocaba la batería hasta que se lastimó la muñeca, a los 13 años. Más tarde compró un contrabajo, que se rajó con la humedad de Florida, y lo cambió por un bajo eléctrico Fender. Le sacó los trastes, para que las notas pudieran deslizarse.",
  "1976 was his year: his first solo album, his first recordings with Weather Report, and these four songs with Joni. They went on working together until 1980.":
    "1976 fue su año: su primer disco solista, sus primeras grabaciones con Weather Report y estas cuatro canciones con Joni. Siguieron trabajando juntos hasta 1980.",
  "He struggled with mental illness and drugs, and died at 35 after being beaten outside a club.":
    "Vivió con una enfermedad mental y con las drogas, y murió a los 35 años, después de que lo golpearan en la puerta de un club.",

  // John Guerin
  "Her drummer, and for a time her partner. The title song is about leaving him.":
    "Su baterista y, durante un tiempo, su pareja. La canción que da nombre al disco cuenta cómo lo dejó.",
  "October 31, 1939, Hawaii": "31 de octubre de 1939, Hawái",
  "January 5, 2004, California": "5 de enero de 2004, California",
  "San Diego": "San Diego, California",
  "The L.A. Express; before that, The Byrds": "L.A. Express; antes, The Byrds",
  "A jazz drummer who could play anything. He recorded with Frank Sinatra, Frank Zappa, The Beach Boys, Ella Fitzgerald and Thelonious Monk. His are the drums on the theme of the television series Hawaii Five-O.":
    "Un baterista de jazz que podía tocar cualquier cosa. Grabó con Frank Sinatra, Frank Zappa, The Beach Boys, Ella Fitzgerald y Thelonious Monk. La batería del tema de la serie de televisión Hawaii Five-O es suya.",
  "He toured with Joni in the L.A. Express, and they had a relationship in those years. He plays on this album, even on a record that is partly about running from him.":
    "Salió de gira con Joni en L.A. Express, y en esos años fueron pareja. Toca en este disco, aunque el disco trata, en parte, de huir de él.",

  // Max Bennett
  "A jazz bass player with a long life in the Los Angeles studios.": "Un bajista de jazz con una larga vida en los estudios de Los Ángeles.",
  "May 24, 1928, Des Moines, Iowa": "24 de mayo de 1928, Des Moines, Iowa",
  "September 14, 2018": "14 de septiembre de 2018",
  "The L.A. Express": "L.A. Express",
  "His first professional job was in 1949. He served in the army during the Korean War, then played jazz in New York and Los Angeles, and made records under his own name in the 1950s.":
    "Su primer trabajo como músico fue en 1949. Estuvo en el ejército durante la guerra de Corea, después tocó jazz en Nueva York y en Los Ángeles, y en los años cincuenta grabó discos con su propio nombre.",
  "From the late 1950s he lived in Los Angeles, working in studios and backing singers. By Hejira he was in his late forties, and had played with Joni in the L.A. Express.":
    "Desde finales de los años cincuenta vivió en Los Ángeles, donde trabajaba en estudios y acompañaba a cantantes. Cuando llegó Hejira tenía casi cincuenta años, y ya había tocado con Joni en L.A. Express.",

  // Bobbye Hall
  "A percussionist from Detroit who played on Motown records as a teenager.":
    "Una percusionista de Detroit que de adolescente ya tocaba en discos de Motown, el gran sello de la música soul.",
  "Detroit, Michigan": "Detroit, Michigan",
  "Moved": "Se mudó",
  "To Los Angeles in 1970": "A Los Ángeles, en 1970",
  "Marvin Gaye, Bill Withers, Carole King, Janis Joplin, Bob Dylan": "Marvin Gaye, Bill Withers, Carole King, Janis Joplin, Bob Dylan",
  "She was playing in Detroit nightclubs while still in her teens, when a Motown arranger invited her to a recording session. She played, without her name on them, on many Motown records of the 1960s.":
    "Todavía era adolescente y tocaba en los clubes nocturnos de Detroit cuando un arreglista de Motown la invitó a una sesión de grabación. Tocó en muchos discos de Motown de los años sesenta, sin que apareciera su nombre.",
  "In Los Angeles she was one of very few women working as a session musician. She changed the spelling of her name from Bobby to Bobbye on purpose, to show she was a woman.":
    "En Los Ángeles fue una de las poquísimas mujeres que trabajaban como músicas de sesión. Cambió a propósito la escritura de su nombre, de Bobby a Bobbye, para que se supiera que era una mujer.",

  // Victor Feldman
  "vibraphone": "vibráfono",
  "An English child prodigy who became a jazz and studio musician in America.":
    "Un niño prodigio inglés que llegó a ser músico de jazz y de estudio en Estados Unidos.",
  "April 7, 1934, Edgware, England": "7 de abril de 1934, Edgware, Inglaterra",
  "May 12, 1987": "12 de mayo de 1987",
  "Also played": "También tocaba",
  "Piano, drums and percussion": "Piano, batería y percusión",
  "He was found to be a prodigy on the drums at seven, took up the piano at nine and the vibraphone at fourteen. At ten he played in a concert with Glenn Miller's air force band.":
    "A los siete años descubrieron que era un prodigio de la batería. Empezó con el piano a los nueve y con el vibráfono a los catorce. A los diez tocó en un concierto con la banda de la fuerza aérea de Glenn Miller.",
  "In the middle of the 1950s he moved to the United States, where he played jazz and worked on many pop and rock records.":
    "A mediados de los años cincuenta se mudó a Estados Unidos, donde tocó jazz y trabajó en muchos discos de pop y de rock.",

  // Neil Young
  "A fellow Canadian, famous in his own right, visiting for one song.":
    "Canadiense como Joni, y famoso por su cuenta. Vino de visita, por una sola canción.",
  "November 12, 1945, Toronto, Canada": "12 de noviembre de 1945, Toronto, Canadá",
  "Bands": "Bandas",
  "Buffalo Springfield; Crosby, Stills, Nash & Young; Crazy Horse": "Buffalo Springfield; Crosby, Stills, Nash & Young; Crazy Horse",
  "Known for": "Conocido por",
  "Harvest, After the Gold Rush, On the Beach": "Los discos Harvest, After the Gold Rush y On the Beach",
  "He began in Winnipeg and moved to Los Angeles in 1966. He and Joni knew each other from the Canadian folk clubs, long before either was famous. Her song “The Circle Game” was an answer to one of his.":
    "Empezó en Winnipeg y se mudó a Los Ángeles en 1966. Joni y él se conocían de los clubes de folk de Canadá, mucho antes de que ninguno de los dos fuera famoso. “The Circle Game” (el juego del círculo), de ella, fue una respuesta a una canción de él.",
  "He sings and plays guitar, piano and harmonica. On this album he only plays the harmonica.":
    "Canta y toca la guitarra, el piano y la armónica. En este disco solo toca la armónica.",

  // Abe Most
  "A clarinet player from the days of the big dance bands.": "Un clarinetista de la época de las grandes orquestas de baile.",
  "February 27, 1920": "27 de febrero de 1920",
  "October 10, 2002": "10 de octubre de 2002",
  "Les Brown, Tommy Dorsey, Henry Mancini": "Les Brown, Tommy Dorsey, Henry Mancini",
  "He joined Les Brown's big band in 1939, served three years in the army in the Second World War, and then played with Tommy Dorsey. He was known for playing the music of Benny Goodman and Artie Shaw.":
    "Entró en la orquesta de Les Brown en 1939, pasó tres años en el ejército durante la Segunda Guerra Mundial, y después tocó con Tommy Dorsey. Era conocido por tocar la música de Benny Goodman y de Artie Shaw.",
  "He was a studio musician for seventy years. When he played on Hejira he was 56, and from an older musical world than anybody else in the room.":
    "Fue músico de estudio durante setenta años. Cuando tocó en Hejira tenía 56, y venía de un mundo musical más antiguo que el de cualquier otro en la sala.",

  // Chuck Domanico
  "A jazz bass player heard by millions who never knew his name.":
    "Un contrabajista de jazz al que oyeron millones de personas que nunca supieron su nombre.",
  "January 20, 1944, Chicago": "20 de enero de 1944, Chicago",
  "October 17, 2002, Los Angeles": "17 de octubre de 2002, Los Ángeles",
  "Also heard on": "También se lo oye en",
  "The television themes of M*A*S*H, Cheers and Frasier": "La música de las series de televisión M*A*S*H, Cheers y Frasier",
  "He moved to Los Angeles in the middle of the 1960s and was for nearly forty years an important jazz player in Hollywood. He worked with Frank Sinatra, Carmen McRae, Chet Baker and Gerry Mulligan.":
    "Se mudó a Los Ángeles a mediados de los años sesenta y durante casi cuarenta años fue un músico de jazz importante en Hollywood. Trabajó con Frank Sinatra, Carmen McRae, Chet Baker y Gerry Mulligan.",
  "His bass is on the soundtracks of more than two thousand films.": "Su contrabajo está en la música de más de dos mil películas.",

  // Tom Scott
  "horns": "vientos",
  "A saxophonist and arranger, and the leader of the L.A. Express.": "Saxofonista y arreglista, y el líder de L.A. Express.",
  "May 19, 1948, Los Angeles": "19 de mayo de 1948, Los Ángeles",
  "Also wrote": "También escribió",
  "The themes of Starsky and Hutch and The Streets of San Francisco": "La música de las series Starsky and Hutch y The Streets of San Francisco",
  "He led a band as a teenager and was soon working in the studios. His band the L.A. Express played with Joni on Court and Spark and on tour.":
    "De adolescente ya dirigía una banda, y pronto trabajaba en los estudios. Su grupo, L.A. Express, tocó con Joni en Court and Spark y en las giras.",
  "In the same year as Hejira he played the saxophone theme in the film Taxi Driver.":
    "El mismo año de Hejira tocó con su saxofón el tema de la película Taxi Driver.",

  // Chuck Findley
  "A trumpet player who, a colleague said, “can play anything”.": "Un trompetista que, según dijo un colega, “puede tocar cualquier cosa”.",
  "December 13, 1947, Johnstown, Pennsylvania": "13 de diciembre de 1947, Johnstown, Pensilvania",
  "Plays": "Toca",
  "Trumpet, flugelhorn, trombone": "Trompeta, fliscorno y trombón",
  "Steely Dan, B. B. King, George Harrison, Tom Waits": "Steely Dan, B. B. King, George Harrison, Tom Waits",
  "He studied at the Cleveland Institute of Music, and began professionally with the Jimmy Dorsey band and then Buddy Rich's.":
    "Estudió en el Instituto de Música de Cleveland, y empezó a trabajar con la orquesta de Jimmy Dorsey y después con la de Buddy Rich.",
  "He became one of the most used brass players in the studios, and later played in the band of The Tonight Show.":
    "Llegó a ser uno de los músicos de metales más llamados en los estudios, y más tarde tocó en la banda del programa de televisión The Tonight Show.",
}, ["plays", "intro", "label", "value", "bio"]);
