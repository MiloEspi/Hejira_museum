import { makeSay } from "../say";

/**
 * Captions, keyword cards, instruments and other short data, by their English text.
 * If the English one changes, the build asks for a new Spanish one.
 */
export const TEXTS: Record<string, string> = {
  // Places of the songs
  "Arizona desert": "Desierto de Arizona",
  "Somewhere in the desert, Arizona": "En algún lugar del desierto, Arizona",
  "Baljennie, SK": "Baljennie, Saskatchewan, Canadá",
  "Boulder, CO": "Boulder, Colorado",
  "Gulf of Mexico": "Golfo de México",
  "A gas station, Gulf of Mexico": "Una gasolinera, Golfo de México",
  "Somewhere on the Gulf of Mexico": "En algún lugar del Golfo de México",

  // Drawings of the songs
  "A white car on a straight desert road under six jets with six white trails. Beside the road, on the sand, is the shadow of an old plane.":
    "Un auto blanco en una carretera recta del desierto, bajo seis aviones con seis estelas blancas. Al lado del camino, sobre la arena, se ve la sombra de un avión antiguo.",
  "Six jets, six white lines, like the strings of a guitar. The shadow on the sand is Amelia’s plane. There is nothing above it.":
    "Seis aviones, seis líneas blancas, como las cuerdas de una guitarra. La sombra en la arena es la del avión de Amelia. Arriba no hay nada.",

  // Musicians
  "vocals, rhythm guitar": "voz y guitarra rítmica",
  "lead guitar": "guitarra solista",
  "vibes": "vibráfono",
  "No bass on this track — the song floats like the airplane. Feldman's vibes give it a texture of rarefied air.":
    "Esta canción no tiene bajo: flota, como el avión. El vibráfono de Feldman suena como el aire fino de las alturas.",
  "Voice and guitar, moving back and forth between two keys, like somebody who can't decide where to land.":
    "Voz y guitarra, que van y vienen entre dos tonalidades, como quien no termina de decidir dónde aterrizar.",
  "Long, bending notes high above her rhythm guitar. With the vibraphone, he makes most of the sky in this song.":
    "Notas largas que se curvan, muy por encima de la guitarra de Joni. Junto con el vibráfono, él pone casi todo el cielo de esta canción.",
  "The vibraphone rings and hangs in the air. There is no bass in this song, so his notes help to keep it floating.":
    "El vibráfono resuena y se queda en el aire. En esta canción no hay bajo, y sus notas ayudan a que siga flotando.",
  "Joni Mitchell sings and plays an acoustic guitar under stage lights, in a long pale dress":
    "Joni Mitchell canta y toca una guitarra acústica bajo las luces del escenario, con un vestido largo y claro",
  "Joni on the Court and Spark tour, 1974.": "Joni en la gira de su disco Court and Spark, en 1974.",
  "Larry Carlton with his eyes closed, playing an acoustic guitar": "Larry Carlton con los ojos cerrados, tocando una guitarra acústica",
  "Larry Carlton playing in 1987.": "Larry Carlton tocando en 1987.",
  "Victor Feldman behind a row of conga drums on a stage with red walls": "Victor Feldman detrás de una fila de congas, en un escenario de paredes rojas",
  "Victor Feldman with the L.A. Express in San Francisco, April 1976.": "Victor Feldman con la banda L.A. Express en San Francisco, en abril de 1976.",

  // Threads between songs
  "Both songs reach for cosmic perspective from solitary observation":
    "“Refuge of the Roads” (el refugio de los caminos). En las dos canciones, una mujer sola se queda mirando algo y termina viendo el mundo desde muy lejos.",
  "From tamed encounters to untamed flight": "De los encuentros que se dejan domar al vuelo que no se deja.",

  // Keywords of the stories
  "Each jet leaves a line of white cloud behind it, called a vapor trail.": "Cada avión deja detrás una línea de nube blanca, que se llama estela de vapor.",
  "A warning goes off, and there is no danger.": "Suena un aviso, y no hay ningún peligro.",
  "Metal bars played with soft sticks. The sound is like bells, and it stays in the air.":
    "Unas barras de metal que se tocan con baquetas blandas. Suena como campanas, y el sonido se queda en el aire.",
  "A book of empty pages where you glue the things you want to keep.": "Un cuaderno de páginas vacías donde se pega lo que uno quiere guardar.",
  "An office worker who writes down what people say, as fast as they say it, in short signs.":
    "Una empleada de oficina que anota lo que se dice, a la misma velocidad que se dice, con unos signos cortos.",
  "A plane with two pairs of wings, one above the other.": "Un avión con dos pares de alas, uno encima del otro.",
  "A house in a poor part of a city where new immigrants found classes, help and company.":
    "Una casa en un barrio pobre donde los inmigrantes recién llegados encontraban clases, ayuda y compañía. En inglés se llamaba “settlement house”.",
  "To fly without seeing outside, trusting only the dials in front of you.": "Volar sin ver nada afuera, confiando solo en los relojes del tablero.",
  "A plane with two sets of controls, so that either pilot can fly it.": "Un avión con dos juegos de mandos, para que cualquiera de los dos pilotos pueda llevarlo.",
  "A small, fast plane made of wood, with one engine.": "Un avión pequeño y rápido, de madera, con un solo motor.",
  "The Coast Guard ship that was waiting for her near Howland Island.": "El barco de la Guardia Costera de Estados Unidos que la esperaba cerca de la isla Howland.",

  // Drawings of the references
  "the first hexagram of the I Ching, six unbroken lines painted in ink": "el primer hexagrama del I Ching, seis líneas enteras pintadas con tinta",
  "a neon sign reading Cactus Tree Motel, vacancy, alone at night by the road":
    "un cartel de neón, solo en la noche al lado de la carretera, que dice en inglés “Cactus Tree Motel, hay habitaciones”",

  // Photos
  "A colour postcard of the Sun Dial Motel, with low blue and red buildings and a neon sign":
    "Una postal en colores del Sun Dial Motel, con edificios bajos, azules y rojos, y un cartel de neón",
  "A motel postcard from Williams, Arizona, on the way to the Grand Canyon.": "Una postal de un motel de Williams, en Arizona, camino al Gran Cañón.",
  "John Guerin at a microphone on a stage with red walls, in April 1976": "John Guerin frente a un micrófono, en un escenario de paredes rojas, en abril de 1976",
  "John Guerin in San Francisco, April 1976, around the time she wrote this.": "John Guerin en San Francisco, en abril de 1976, más o menos cuando ella escribió esto.",
  "Dark and bright clouds seen from above, with a low sun behind them": "Nubes oscuras y claras vistas desde arriba, con el sol bajo detrás",
  "What a pilot sees when she looks down.": "Lo que ve una piloto cuando mira hacia abajo.",
  "A white and blue Pan Am Boeing 747 on the ground at an airport": "Un Boeing 747 blanco y azul de Pan Am en la pista de un aeropuerto",
  "A Boeing 747. This one is in Zurich, in 1986.": "Un Boeing 747. Este está en Zúrich, en 1986.",
  "Amelia Earhart standing in front of her twin-engined plane": "Amelia Earhart de pie frente a su avión de dos motores",
  "Amelia Earhart and her last plane.": "Amelia Earhart y su último avión.",
  "Painting: Icarus falls head first, red cloth flying, while his winged father looks back at him":
    "Pintura: Ícaro cae de cabeza, con una tela roja al viento, mientras su padre, con alas, se vuelve a mirarlo",
  "The Fall of Icarus, about 1636. Daedalus can only look.": "La caída de Ícaro, hacia 1636. Dédalo solo puede mirar.",
  "Amelia Earhart and Fred Noonan in flying clothes, standing side by side in front of a plane":
    "Amelia Earhart y Fred Noonan con ropa de vuelo, de pie uno al lado del otro frente a un avión",
  "Amelia Earhart and Fred Noonan.": "Amelia Earhart y Fred Noonan.",
  "A musician leaning over the long metal bars of a vibraphone, with sticks in his hands":
    "Un músico inclinado sobre las largas barras de metal de un vibráfono, con las baquetas en las manos",
  "A vibraphone. The player here is Christopher Dell, in 2011.": "Un vibráfono. Aquí lo toca Christopher Dell, en 2011.",
  "A small old plane with two pairs of wings, flying": "Un avión pequeño y antiguo, con dos pares de alas, en vuelo",
  "A biplane: a Sopwith Camel from the First World War, still flying.": "Un biplano: un Sopwith Camel de la Primera Guerra Mundial que todavía vuela.",
  "A white coast guard ship at sea": "Un barco blanco de la Guardia Costera en el mar",
  "The Coast Guard ship Itasca.": "El Itasca, barco de la Guardia Costera.",
  "A coyote standing among dry yellow brush, turning its head to look back": "Un coyote de pie entre arbustos secos y amarillos, que vuelve la cabeza para mirar atrás",
  "About to leave, or about to stay.": "A punto de irse, o a punto de quedarse.",
  "The whole Earth in black space, blue and brown, with white clouds over Africa and Antarctica":
    "La Tierra entera en el espacio negro, azul y marrón, con nubes blancas sobre África y la Antártida",
  "The Blue Marble, taken on December 7, 1972, by the crew of Apollo 17.":
    "Blue Marble (la canica azul), la foto que tomó la tripulación del Apolo 17 el 7 de diciembre de 1972.",
  "A single thin white line crosses a dark sky above a hill, with the last light of the sun behind it":
    "Una sola línea blanca y fina cruza un cielo oscuro sobre una colina, con la última luz del sol detrás",
  "One plane, one line, over the desert at Searchlight, Nevada, in May 1972. Joni saw six of them, side by side.":
    "Un avión, una línea, sobre el desierto de Searchlight, en Nevada, en mayo de 1972. Joni vio seis, una al lado de la otra.",
  "A small bright red plane with one propeller, lit up in a dark museum hall": "Un avión pequeño, rojo brillante, con una sola hélice, iluminado en una sala oscura de museo",
  "The real one. Amelia Earhart flew this Lockheed Vega across the Atlantic, alone, in May 1932. It lives in a museum in Washington now, and it is every bit as red as they say.":
    "El de verdad. Con este Lockheed Vega, Amelia Earhart cruzó sola el Atlántico en mayo de 1932. Ahora vive en un museo de Washington, y es tan rojo como dicen.",

  // Photos of Amelia Earhart's story
  "Amelia Earhart, young, in helmet and goggles, in the cockpit of a biplane": "Amelia Earhart, joven, con casco y gafas de vuelo, en la cabina de un biplano",
  "A young Amelia Earhart in helmet and goggles looks down from the cockpit of a biplane":
    "Amelia Earhart, joven, con casco y gafas de vuelo, mira hacia abajo desde la cabina de un biplano",
  "In her first training plane. She printed this picture in her own book, in 1928.": "En el primer avión en el que aprendió a volar. Ella misma publicó esta foto en su libro, en 1928.",
  "Amelia Earhart smiling, holding flowers and a model of the seaplane Friendship": "Amelia Earhart sonríe, con unas flores y una maqueta del hidroavión Friendship en las manos",
  "1928. The model of the Friendship was a present from a Boston schoolboy.": "1928. La maqueta del Friendship fue un regalo de un escolar de Boston.",
  "Amelia Earhart standing on top of a grand piano above a packed hall of people raising their hands":
    "Amelia Earhart de pie sobre un piano de cola, por encima de una sala llena de gente con las manos en alto",
  "July 20, 1928, a month after the crossing. She is standing on the piano.": "20 de julio de 1928, un mes después de cruzar el Atlántico. Está parada sobre el piano.",
  "Amelia Earhart reading in an armchair while George Putnam leans over her shoulder": "Amelia Earhart lee en un sillón mientras George Putnam se asoma por encima de su hombro",
  "With George Putnam in 1931, the year they married.": "Con George Putnam en 1931, el año en que se casaron.",
  "Amelia Earhart in flying clothes beside her Lockheed Vega while a photographer takes her picture":
    "Amelia Earhart, con ropa de vuelo, al lado de su Lockheed Vega, mientras un fotógrafo la retrata",
  "Near Derry, May 21, 1932, with the Vega behind her.": "Cerca de Derry, el 21 de mayo de 1932, con el Vega detrás.",
  "Amelia Earhart standing in front of her twin-engined Lockheed Electra, its registration NR16020 on the wing":
    "Amelia Earhart de pie frente a su Lockheed Electra de dos motores, con la matrícula NR16020 en el ala",
  "With the Electra, NR16020.": "Con el Electra, matrícula NR16020.",

  // Musicians on the songs
  "fretless bass": "bajo sin trastes",
  "percussion": "percusión",
  "guitar, vocals": "guitarra y voz",
  "bass": "bajo",
  "drums": "batería",
  "harmonica": "armónica",
  "vocals, guitar": "voz y guitarra",
  "clarinet": "clarinete",
  "vocals, electric guitar": "voz y guitarra eléctrica",
  "acoustic guitar": "guitarra acústica",
  "double bass": "contrabajo",
  "saxophone": "saxofón",
  "trumpet": "trompeta",

  // Places of the songs
  "Beale Street, Memphis, TN": "Beale Street, Memphis, Tennessee",
  "Damariscotta, ME": "Damariscotta, Maine",
  "Lake Mendota, Madison, WI": "Lago Mendota, Madison, Wisconsin",
  "Mandolin Brothers, Staten Island, NY": "Mandolin Brothers, Staten Island, Nueva York",
  "Sunshine Coast, BC": "Sunshine Coast, Columbia Británica",
  "DeSoto Beach Motel, Savannah, GA": "DeSoto Beach Motel, Savannah, Georgia",

  // What to listen for
  "First time Jaco Pastorius appeared on a Joni record; his fretless bass doesn't keep time — it swims underneath":
    "Es la primera vez que Jaco Pastorius aparece en un disco de Joni. Su bajo sin trastes no marca el tiempo: nada por debajo.",
  "Neil Young adds harmonica — his rough sound puts Memphis dust on the song. A rare collaboration between two Canadian icons.":
    "Neil Young pone la armónica: su sonido áspero cubre la canción con el polvo de Memphis. Es una de las pocas veces que estos dos canadienses famosos trabajaron juntos.",
  "The simplest arrangement on the album — just voice, guitar, and light percussion, mirroring the simplicity of the encounter":
    "Es la canción más despojada del disco: solo voz, guitarra y una percusión ligera, tan simple como el encuentro que cuenta.",
  "Abe Most's clarinet enters late in the song like a nocturnal whisper. It doesn't solo: it breathes.":
    "El clarinete de Abe Most entra tarde en la canción, como un susurro en la noche. No hace un solo: respira.",
  "The longest song on the album. It jumps from Staten Island to Maidstone, to a fortune teller on Bleecker Street, to Wollman Rink — not linear, it follows the logic of memory.":
    "Es la canción más larga del disco. Salta de Staten Island a Maidstone, a una adivina en Bleecker Street, a la pista de hielo Wollman Rink. No va en línea recta: va como van los recuerdos.",
  "No drums at all: the drive comes from Joni's guitar and Jaco's bass. Without Jaco this song would be folk; with Jaco it's something that in 1976 didn't yet have a name.":
    "No hay batería: el empuje viene de la guitarra de Joni y del bajo de Jaco. Sin Jaco, esta canción sería folk. Con Jaco es algo que en 1976 todavía no tenía nombre.",
  "Chuck Domanico plays acoustic double bass (not Jaco's electric fretless), giving the song a late-night jazz club texture":
    "Chuck Domanico toca un contrabajo, de madera y sin electricidad, en lugar del bajo eléctrico sin trastes de Jaco. Le da a la canción el aire de un club de jazz a altas horas de la noche.",
  "The horn entrance at the end is the closest the album gets to a crescendo. The only song where Hejira stops being intimate and becomes cosmic.":
    "La entrada de los vientos, al final, es lo más parecido que tiene el disco a un gran final. Es la única canción donde Hejira deja de hablar en voz baja y mira el mundo entero.",

  // Threads between songs
  "Both songs about encounters with untameable spirits": "En las dos hay un encuentro con alguien a quien no se puede domar.",
  "Animal alter-egos — the coyote and the crow": "“Black Crow” (cuervo negro). Un animal para él y otro para ella: el coyote y el cuervo.",
  "Two worn-out rooms in the South, and the blues in both":
    "“Blue Motel Room” (habitación azul de motel). Dos habitaciones gastadas del sur, y el blues en las dos.",
  "Two songs from the same winter tour, the last one with Guerin": "Dos canciones de la misma gira de invierno, la última con Guerin.",
  "Both explore different models of love and life choices":
    "“Song for Sharon” (canción para Sharon). Las dos miran maneras distintas de querer y de elegir una vida.",
  "Two romances, two kinds of mismatch — age vs. circumstance":
    "Dos romances que no encajan: en uno el problema es la edad, y en el otro, las circunstancias.",
  "The movement itself as identity — snowflake and crow": "“Black Crow” (cuervo negro). Ser alguien que se mueve: el copo de nieve y el cuervo.",
  "Both songs where driving becomes philosophy":
    "“Refuge of the Roads” (el refugio de los caminos). En las dos, ir en auto se vuelve una manera de pensar.",
  "Both examine love from the outside looking in": "“A Strange Boy” (un muchacho extraño). Las dos miran el amor desde afuera, como por una ventana.",
  "From personal longing to cosmic acceptance":
    "“Refuge of the Roads” (el refugio de los caminos). De extrañar a alguien a aceptar el universo entero.",
  "Animal alter-egos — crow and coyote, freedom and encounter": "El cuervo y el coyote: ella y él, la libertad y el encuentro.",
  "The snowflake falls; the crow dives — two images of solitary motion":
    "El copo de nieve cae y el cuervo se lanza: dos imágenes de alguien que se mueve solo.",
  "Two songs that borrow the blues — one in Memphis, one in Savannah":
    "“Furry Sings the Blues” (Furry canta blues). Dos canciones que toman prestado el blues, una en Memphis y otra en Savannah.",
  "The motel room Joni leaves behind when she hits the road again": "La habitación de motel que Joni deja atrás cuando vuelve a la carretera.",
  "Two women who looked up at the sky and saw themselves": "Dos mujeres que miraron al cielo y se vieron a sí mismas.",
  "The journey that started as escape becomes arrival": "El viaje que empezó como una huida se convierte en una llegada.",

  // Places of the songs on the map
  "The road to Baljennie, Saskatchewan": "El camino a Baljennie, Saskatchewan",
  "She wrote it on a bus in New England, about a man on the same tour. But the only place it names is this one, near the town where she grew up, where she once looked a real coyote in the face.":
    "La escribió en un autobús en Nueva Inglaterra, sobre un hombre de la misma gira. Pero el único lugar que nombra es este, cerca del pueblo donde creció, donde una vez miró a la cara a un coyote de verdad.",
  "A coyote looks straight at you from a field of wheat. Behind him are a red grain elevator, a hawk, and a white car coming down an empty road.":
    "Un coyote te mira de frente desde un campo de trigo. Detrás hay un silo de granos rojo, un halcón y un auto blanco que viene por un camino vacío.",
  "He looks at you, and you are in his field. The red tower is a grain elevator. They stand all over Saskatchewan, to store the wheat.":
    "Te mira, y estás en su campo. La torre roja es un silo de granos. Están por todo Saskatchewan, para guardar el trigo.",
  "Driving home alone, she looked up and saw six jets leaving six white lines in the sky. She started talking to Amelia Earhart, a pilot who had been missing for thirty-nine years.":
    "Volvía sola a casa en auto, levantó la vista y vio seis aviones que dejaban seis líneas blancas en el cielo. Se puso a hablarle a Amelia Earhart, una piloto que llevaba treinta y nueve años desaparecida.",
  "Beale Street, Memphis, Tennessee": "Beale Street, Memphis, Tennessee",
  "The day after a concert she went to visit an old bluesman, with whiskey and cigarettes. The street where he used to play was boarded up. He told her that he didn’t like her.":
    "Al día siguiente de un concierto fue a visitar a un viejo músico de blues, con whisky y cigarrillos. La calle donde él tocaba tenía las ventanas tapadas con tablas. Él le dijo que no le caía bien.",
  "An old man with glasses and a grey moustache sits up in bed with a guitar and points at a woman in a beret. She holds up a bottle of whiskey. Through the window there is a Beale Street sign, boarded-up buildings, a pawn shop and a statue with a trumpet.":
    "Un anciano con anteojos y bigote gris, sentado en la cama con una guitarra, señala a una mujer de boina. Ella levanta una botella de whisky. Por la ventana se ven un cartel de Beale Street, edificios tapiados, una casa de empeño y una estatua con una trompeta.",
  "She brought the whiskey. He pointed at her and said that he didn’t like her. Behind them is Beale Street, closed and falling down. In real life it wasn’t outside his window.":
    "Ella llevó el whisky. Él la señaló y le dijo que no le caía bien. Detrás está Beale Street, cerrada y viniéndose abajo. En la vida real no se veía desde su ventana.",
  "Damariscotta, Maine": "Damariscotta, Maine",
  "She drove here from California with two friends, and fell in love with one of them for a short time. He was over thirty, and he had a yellow skateboard.":
    "Llegó aquí en auto desde California con dos amigos, y por poco tiempo se enamoró de uno de ellos. Él tenía más de treinta años y una patineta amarilla.",
  "A man in a waistcoat and a flying red tie rides a yellow skateboard towards a river, past a white inn with four dolls in the cellar window":
    "Un hombre con chaleco y una corbata roja al viento va en una patineta amarilla hacia un río, frente a una posada blanca con cuatro muñecas en la ventana del sótano",
  "A flight attendant over thirty, on a yellow skateboard. The dolls in the cellar window are in the song too.":
    "Un asistente de vuelo de más de treinta años, en una patineta amarilla. Las muñecas de la ventana del sótano también están en la canción.",
  "Lake Mendota, Madison, Wisconsin": "Lago Mendota, Madison, Wisconsin",
  "Her tour ended here in an ice storm, and so did her engagement. She put on black skates and went out on the lake. She had already written the song about leaving.":
    "Su gira terminó aquí, en una tormenta de hielo, y su compromiso también. Se puso unos patines negros y salió al lago. La canción sobre irse ya la había escrito.",
  "A woman in a beret skates across a frozen lake with her black cape open like wings. Her skates have left a long curved line from a town with a white dome.":
    "Una mujer de boina patina por un lago helado con la capa negra abierta como unas alas. Sus patines han dejado una larga línea curva desde una ciudad con una cúpula blanca.",
  "She is skating away from the last town of the tour. The white dome is in Madison: it’s the capitol of Wisconsin.":
    "Se aleja patinando de la última ciudad de la gira. La cúpula blanca está en Madison: es el capitolio de Wisconsin, la sede de su gobierno.",
  "Staten Island, New York": "Staten Island, Nueva York",
  "She took the ferry to buy an old instrument, and saw a wedding dress in a shop window. That night she wrote to a friend from childhood, for more than eight minutes.":
    "Tomó el ferry para comprar un instrumento antiguo, y vio un vestido de novia en una vitrina. Esa noche le escribió a una amiga de la infancia, durante más de ocho minutos.",
  "Seen from behind, a woman in a beret holds an instrument case and looks at a wedding dress in a lit shop window. A ferry and the Statue of Liberty are reflected in the glass.":
    "De espaldas, una mujer de boina con el estuche de un instrumento en la mano mira un vestido de novia en una vitrina iluminada. En el vidrio se reflejan un ferry y la Estatua de la Libertad.",
  "In the window, a life like Sharon’s. In her hand, the one she chose. The ferry that brought her is reflected in the glass.":
    "En la vitrina, una vida como la de Sharon. En la mano, la que ella eligió. El ferry que la trajo se refleja en el vidrio.",
  "The Sunshine Coast, British Columbia": "Sunshine Coast, Columbia Británica",
  "Joni had a stone house here, a good place to hide. To leave it she needed a ferry, a car, a seaplane, a taxi and a train. One day she watched a crow dive for something shiny.":
    "Joni tenía aquí una casa de piedra, un buen lugar para esconderse. Para salir necesitaba un ferry, un auto, un hidroavión, un taxi y un tren. Un día vio a un cuervo lanzarse en picada por algo que brillaba.",
  "A big black crow dives towards something golden on a stony beach. Behind it are a ferry, a seaplane, mountains, and a small house among pine trees.":
    "Un gran cuervo negro se lanza hacia algo dorado en una playa de piedras. Detrás hay un ferry, un hidroavión, montañas y una casita entre pinos.",
  "A crow dives for something shiny. Joni thought that she was doing the same. Behind it are her house, and two of the ways out: the ferry and the seaplane.":
    "Un cuervo se lanza por algo que brilla. Joni pensó que ella hacía lo mismo. Detrás están su casa y dos de las maneras de salir: el ferry y el hidroavión.",
  "Tybee Island, near Savannah, Georgia": "Tybee Island, cerca de Savannah, Georgia",
  "She stopped at an old motel by the sea to get healthy. In the evenings she wrote a slow song to the drummer she had left, to ask if he still loved her.":
    "Paró en un viejo motel junto al mar para recuperar la salud. Por las noches le escribió una canción lenta al baterista que había dejado, para preguntarle si todavía la quería.",
  "A two-floor motel by the sea at night, all in blue. In the only lit room a woman with long blond hair is writing. A lighthouse shines behind the palm trees.":
    "Un motel de dos pisos junto al mar, de noche, todo en azul. En la única habitación iluminada, una mujer de pelo largo y rubio escribe. Un faro brilla detrás de las palmeras.",
  "One room is awake, and she is writing to him. The lighthouse is the one on Tybee Island. The real motel was called the DeSoto Beach.":
    "Hay una sola habitación despierta, y ella le está escribiendo a él. El faro es el de Tybee Island. El motel de verdad se llamaba DeSoto Beach.",
  "Boulder, Colorado": "Boulder, Colorado",
  "The song starts in Colorado with a Buddhist teacher and ends at a gas station, in front of a photo of the Earth. She never says where it was. We put it on the Gulf, where she had been cooking for some strangers.":
    "La canción empieza en Colorado con un maestro budista y termina en una gasolinera, frente a una foto de la Tierra. Ella nunca dice dónde estaba. La ubicamos en el Golfo, donde había estado cocinando para unos desconocidos.",
  "A woman with long blond hair, seen from behind, looks at a calendar for June with a photo of the whole Earth. Through the window are a petrol pump, a white car full of luggage and the sea.":
    "Una mujer de pelo rubio y largo, vista de espaldas, mira un calendario de junio con una foto de la Tierra entera. Por la ventana se ven un surtidor, un auto blanco lleno de valijas y el mar.",
  "In the washroom of a petrol station, over the month of June, there was a photo of the whole Earth. She looked for herself in it, and she was too small to be there.":
    "En el baño de una gasolinera, sobre el mes de junio, había una foto de la Tierra entera. Se buscó en ella, y era demasiado pequeña para estar ahí.",

  // Keywords: Furry Sings the Blues
  "Furry Lewis on stage in a dark suit and glasses, playing the guitar":
    "Furry Lewis en el escenario, con traje oscuro y anteojos, tocando la guitarra",
  "Furry Lewis in 1970, six years before her visit.": "Furry Lewis en 1970, seis años antes de la visita de Joni.",
  "A nearly empty street of low brick buildings, many of them boarded up":
    "Una calle casi vacía de edificios bajos de ladrillo, muchos con tablas en las ventanas",
  "Beale Street, with its windows boarded up.": "Beale Street, con las ventanas tapadas con tablas.",
  "Bronze statue of W. C. Handy in a double-breasted suit, holding a trumpet across his chest, under trees":
    "Estatua de bronce de W. C. Handy con traje cruzado y una trompeta contra el pecho, bajo unos árboles",
  "Still holding the trumpet, in 2011.": "Todavía con la trompeta en la mano, en 2011.",
  "The statue of W. C. Handy, who wrote “Beale Street Blues.”": "La estatua de W. C. Handy, el que escribió “Beale Street Blues”.",
  "A long, expensive car with a driver.": "Un auto largo y caro, con chofer.",
  "A small instrument you play by breathing in and out through it.": "Un instrumento pequeño que se toca soplando y aspirando.",
  "A guitar whose body is a small square wooden box, hanging on a wooden wall":
    "Una guitarra cuyo cuerpo es una pequeña caja cuadrada de madera, colgada en una pared de madera",
  "A cigar box guitar, handmade in our own time.": "Una guitarra hecha con una caja de cigarros, fabricada a mano en nuestra época.",
  "People who couldn’t buy a guitar built one from a wooden cigar box, a stick and some wire.":
    "Quien no podía comprar una guitarra se hacía una con una caja de cigarros de madera, un palo y un poco de alambre.",
  "A famous American make of guitar, and not a cheap one.": "Una famosa marca estadounidense de guitarras, y no de las baratas.",
  "A long yellow closed freight wagon on a railway track": "Un vagón de carga largo, amarillo y cerrado, sobre las vías",
  "A boxcar, the closed wagon of a freight train. This one is modern.": "El vagón cerrado de un tren de carga. Este es moderno.",
  "A train that carries goods and not people. Many poor men rode them without paying.":
    "Un tren que lleva mercancías y no personas. Muchos hombres pobres viajaban en ellos sin pagar.",
  "The heavy metal piece that joins one train car to the next.": "La pesada pieza de metal que une un vagón con el siguiente.",
  "Men in hats standing on an open horse-drawn wagon in front of a building with columns, and a small crowd around it":
    "Unos hombres con sombrero, de pie en un carro abierto tirado por caballos, frente a un edificio con columnas, y un pequeño público alrededor",
  "A travelling medicine show in Mississippi.": "Uno de esos espectáculos ambulantes, en Mississippi.",
  "A travelling show with free music. In between, a man sold the crowd bottles of “medicine.”":
    "Un espectáculo ambulante con música gratis. En los descansos, un hombre le vendía al público frascos de “medicina”. En inglés se llamaba “medicine show”.",
  "Seven small tubes of glass and metal standing in a row on a wooden table":
    "Siete tubitos de vidrio y de metal, de pie y en fila sobre una mesa de madera",
  "Guitar slides, in glass and metal.": "Tubos para deslizar sobre las cuerdas de la guitarra, de vidrio y de metal.",
  "It is called a slide. You move it along the strings, and the notes bend like a voice.":
    "Se llama “slide”. Se desliza por las cuerdas, y las notas se curvan como una voz.",
  "A party where people cook and share fried fish.": "Una fiesta donde se fríe pescado para todos.",
  "A long line of men in hats and coats under a sign offering free soup to the unemployed":
    "Una larga fila de hombres con sombrero y abrigo bajo un cartel que ofrece sopa gratis a los desempleados",
  "Waiting for free soup in Chicago, 1931.": "Esperando la sopa gratis en Chicago, en 1931.",
  "The economic crisis of the 1930s, when millions of Americans lost their jobs.":
    "La crisis económica de los años treinta, cuando millones de estadounidenses perdieron el trabajo.",
  "He played first, before the main band came on.": "Tocaba primero, antes de que saliera la banda principal.",
  "“Urban renewal” meant knocking down old, poor neighbourhoods to build something new.":
    "La “renovación urbana” consistía en demoler barrios viejos y pobres para construir algo nuevo.",
  "A place the law protects because of its history.": "Un lugar que la ley protege por su historia.",
  "An old gravestone with a round top, standing in grass and autumn leaves":
    "Una lápida antigua, redondeada arriba, entre el pasto y las hojas de otoño",
  "A gravestone from the 1740s.": "Una lápida de la década de 1740.",
  "The stone over a grave, with the person’s name on it.": "La piedra que se pone sobre una tumba, con el nombre de la persona.",

  // Keywords: Coyote
  "Bob Dylan in a hat plays guitar beside Allen Ginsberg, who leans in with his hand on the strings":
    "Bob Dylan, con sombrero, toca la guitarra junto a Allen Ginsberg, que se inclina con la mano sobre las cuerdas",
  "Bob Dylan and the poet Allen Ginsberg on the tour, November 2, 1975.":
    "Bob Dylan y el poeta Allen Ginsberg en la gira, el 2 de noviembre de 1975.",
  "Bob Dylan’s tour of 1975, with many musicians and friends, in small halls.":
    "La gira de Bob Dylan de 1975, con muchos músicos y amigos, por salas pequeñas.",
  "Sam Shepard in sunglasses and a flight jacket": "Sam Shepard con lentes oscuros y chaqueta de aviador",
  "Sam Shepard, many years later, in 2004.": "Sam Shepard, muchos años después, en 2004.",
  "She saw it from the road, at night, and nobody stopped.": "La vio desde la carretera, de noche, y nadie se detuvo.",
  "A wild animal of North America, like a small wolf.": "Un animal salvaje de América del Norte, parecido a un lobo pequeño.",
  "Jaco Pastorius with long hair and a headband, smiling as he plays his bass":
    "Jaco Pastorius, de pelo largo y con una cinta en la frente, sonríe mientras toca el bajo",
  "Jaco Pastorius in Amsterdam, 1980.": "Jaco Pastorius en Ámsterdam, en 1980.",
  "Frets are the metal lines across the neck of a guitar. Without them, the notes can slide.":
    "Los trastes son las líneas de metal que cruzan el mástil de una guitarra. Sin ellos, las notas pueden deslizarse.",
  "Samuel Beckett, an old man with short grey hair and a black high-necked sweater":
    "Samuel Beckett, un hombre mayor de pelo corto y gris, con un suéter negro de cuello alto",
  "Samuel Beckett in 1977.": "Samuel Beckett en 1977.",
  "The Irish writer of Waiting for Godot, a play where two men wait for somebody who never comes.":
    "El escritor irlandés de Esperando a Godot, una obra en la que dos hombres esperan a alguien que nunca llega.",
  "A sign with light bulbs on the corner of a building that says Village Gate":
    "Un cartel con bombillas en la esquina de un edificio que dice Village Gate",
  "The old sign of the Village Gate, on Bleecker Street.": "El viejo cartel del Village Gate, en Bleecker Street.",
  "A jazz club in New York.": "Un club de jazz de Nueva York.",
  "A young dark brown horse with long thin legs standing in a field": "Un caballo joven, marrón oscuro, de patas largas y finas, en un campo",
  "A colt: all legs.": "Un potro: es todo patas.",
  "A young male horse.": "Un caballo macho joven.",
  "A white horse covered in black spots, held by a woman in a cowboy hat":
    "Un caballo blanco cubierto de manchas negras, sujetado por una mujer con sombrero de vaquera",
  "An appaloosa.": "Un appaloosa.",
  "A horse with spots.": "Un caballo con manchas.",
  "One of the most important American prizes for writing.": "Uno de los premios de literatura más importantes de Estados Unidos.",
  "Chuck Yeager as a young officer in uniform": "Chuck Yeager de joven, con uniforme de oficial",
  "Chuck Yeager, around the time he broke the sound barrier.": "Chuck Yeager, más o menos en la época en que rompió la barrera del sonido.",
  "Passing the speed of sound, about 1,200 kilometres an hour. Nobody was sure a plane could do it.":
    "Superar la velocidad del sonido, unos 1200 kilómetros por hora. Nadie estaba seguro de que un avión pudiera hacerlo.",
  "The breakfast scene in the last verse.": "La escena del desayuno, en la última estrofa.",
  "An animal that hunts other animals.": "Un animal que caza a otros animales.",
  "She is hitchhiking: standing by the road with her thumb up, asking for a ride.":
    "Está haciendo autostop: de pie al lado de la carretera, con el pulgar en alto, pide que alguien la lleve.",

  // Keywords: A Strange Boy
  "So she drove only in daylight, behind the big trucks. When the police were ahead, the truckers flashed their lights.":
    "Por eso viajaba solo de día, detrás de los camiones grandes. Cuando la policía estaba más adelante, los camioneros avisaban con las luces.",
  "A man who looks after the passengers on a plane.": "Un hombre que atiende a los pasajeros en un avión.",
  "A cellar is the room under a house. This one had a piano, and an audience.":
    "La habitación que queda debajo de una casa. En esta había un piano, y también público.",
  "The painted porcelain face of an old doll, with blue glass eyes and blond braids":
    "La cara de porcelana pintada de una muñeca antigua, con ojos de vidrio azul y trenzas rubias",
  "A German porcelain doll. The eyes are glass, and they do seem to look at you.":
    "Una muñeca alemana de porcelana. Los ojos son de vidrio, y es verdad que parecen mirarte.",
  "Bobbye Hall standing behind three tall conga drums, with a pug lying at their foot":
    "Bobbye Hall de pie detrás de tres congas altas, con un perro pug echado al pie",
  "Bobbye Hall with her congas and her pug, Ching Ching.": "Bobbye Hall con sus congas y su pug, Ching Ching.",
  "A percussionist from Detroit. As a teenager she was already playing on Motown records.":
    "Una percusionista de Detroit. En la adolescencia ya tocaba en discos de Motown, el gran sello de la música soul.",
  "To Florida, and then all the way along the south of the country, back to California.":
    "A Florida, y después por todo el sur del país hasta volver a California.",

  // Keywords: Hejira
  "Rain that freezes when it touches anything: the roads, the trees, the power lines.":
    "Lluvia que se congela al tocar cualquier cosa: los caminos, los árboles, los cables de luz.",
  "A frozen lake under a deep blue sky, with a wooded point of land in the distance":
    "Un lago helado bajo un cielo muy azul, con una punta de tierra con árboles a lo lejos",
  "Lake Mendota, in Madison, Wisconsin, frozen from one side to the other.":
    "El lago Mendota, en Madison, Wisconsin, helado de una orilla a la otra.",
  "A bare rocky mountain at sunset, seen from a car on the road": "Una montaña de roca pelada al atardecer, vista desde un auto en la carretera",
  "Jabal Thawr, the mountain near Mecca with the cave in it. The photo was taken from a car.":
    "Jabal Thawr, la montaña cerca de La Meca donde está la cueva. La foto se tomó desde un auto.",
  "Muhammad’s journey from Mecca to Medina. On the way he hid in a cave on this mountain.":
    "El viaje de Mahoma de La Meca a Medina. En el camino se escondió en una cueva de esta montaña.",
  "The Plaza Hotel, a tall white building with green roofs, on a corner in New York":
    "El Hotel Plaza, un edificio blanco y alto de techos verdes, en una esquina de Nueva York",
  "The Plaza Hotel in New York. She sat at a window high up in it.":
    "El Hotel Plaza de Nueva York. Ella se sentó junto a una ventana de los pisos altos.",
  "In a war, a white flag means: stop, we want to talk.": "En una guerra, una bandera blanca quiere decir: basta, queremos hablar.",
  "Sharon Bell, drawn from behind on her farm at sunset, holding the letter": "Sharon Bell, dibujada de espaldas en su granja al atardecer, con la carta en la mano",
  "Studio portrait of Benny Goodman in glasses and a bow tie": "Retrato de estudio de Benny Goodman, con anteojos y corbata de moño",
  "Benny Goodman in 1942.": "Benny Goodman en 1942.",
  "The clarinet was the voice of the dance bands of the 1930s. This is Benny Goodman with his.":
    "El clarinete era la voz de las orquestas de baile de los años treinta. Este es Benny Goodman con el suyo.",
  "Old pen drawing of a boy with long hair surrounded by wolves, a bear and leaves":
    "Dibujo antiguo a pluma de un niño de pelo largo rodeado de lobos, un oso y hojas",
  "Mowgli with his animals, drawn in 1895.": "Mowgli con sus animales, en un dibujo de 1895.",
  "The boy who grows up with the animals in The Jungle Book.": "El niño que crece con los animales en El libro de la selva.",
  "A double bass seen from the front and from the side, with its bow": "Un contrabajo visto de frente y de costado, con su arco",
  "A double bass, front and side. It is taller than many people.": "Un contrabajo, de frente y de costado. Es más alto que mucha gente.",
  "The biggest instrument of the violin family. You play it standing up.": "El instrumento más grande de la familia del violín. Se toca de pie.",
  "A worn orange and black electric bass, with no frets on its neck, standing outdoors":
    "Un bajo eléctrico gastado, naranja y negro, sin trastes en el mástil, apoyado al aire libre",
  "A copy of Jaco’s bass. The wood of the neck is bare, with thin lines where the frets were.":
    "Una copia del bajo de Jaco. La madera del mástil está desnuda, con unas líneas finas donde estaban los trastes.",
  "Below you can try it, with the frets and without them.": "Más abajo puedes probarlo, con trastes y sin ellos.",
  "Jaco Pastorius sits on a stool in stage light, bent over his bass, with a band around his long hair":
    "Jaco Pastorius, sentado en un taburete bajo la luz del escenario, inclinado sobre su bajo, con una cinta en el pelo largo",
  "Jaco Pastorius on stage with Weather Report, 1980.": "Jaco Pastorius en el escenario con Weather Report, en 1980.",
  "The note that gives a chord its name. Bass players are supposed to play it, so that everybody knows where they are.":
    "La nota que le da nombre a un acorde. Se supone que el bajista la toca, para que todos sepan dónde están.",
  "The box that makes an electric instrument loud.": "La caja que le da volumen a un instrumento eléctrico.",
  "An illness of very high moods and very low ones. It can be treated, and it’s nobody’s fault.":
    "Una enfermedad con momentos de mucha euforia y otros de mucha tristeza. Se puede tratar, y no es culpa de nadie.",

  // Keywords: Song for Sharon
  "An orange ferry on the water, with the Statue of Liberty behind it": "Un ferry naranja en el agua, con la Estatua de la Libertad detrás",
  "The Staten Island Ferry. From the deck you pass the Statue of Liberty.":
    "El ferry de Staten Island. Desde la cubierta se ve pasar la Estatua de la Libertad.",
  "A mandolin seen from the front and from the side, with a round back and a decorated body":
    "Una mandolina vista de frente y de costado, con el fondo redondo y el cuerpo decorado",
  "A mandolin made in New York around 1900.": "Una mandolina hecha en Nueva York hacia 1900.",
  "A famous shop for old guitars and mandolins, open from 1971 to 2017.":
    "Una tienda famosa de guitarras y mandolinas antiguas, abierta de 1971 a 2017.",
  "Somebody who says that she can see your future, for money.": "Una mujer que dice que puede ver tu futuro, a cambio de dinero.",
  "Thin stockings for grown-up women.": "Medias finas, de mujer adulta.",
  "A lone wooden grain elevator on flat brown prairie under a pale, foggy sky":
    "Un silo de madera solo en la pradera plana y marrón, bajo un cielo pálido con niebla",
  "Not Baljennie, but the same province: an elevator in the ice fog.": "No es Baljennie, pero sí la misma provincia: un silo en la niebla helada.",
  "About four hundred people, one church, and a train that came round the bend.": "Unas cuatrocientas personas, una iglesia y un tren que aparecía por la curva.",
  "Tall wooden buildings beside the railway, where farmers kept the grain until the train came.":
    "Construcciones altas de madera al lado de las vías, donde los granjeros guardaban el grano hasta que venía el tren.",
  "A large pear-shaped instrument with a long neck, leaning on a park bench":
    "Un instrumento grande con forma de pera y mástil largo, apoyado en el banco de un parque",
  "A mandocello, made in our own time.": "Una mandocello, fabricada en nuestra época.",
  "A big mandolin with a deep voice. It is to a mandolin what a cello is to a violin.":
    "Una mandolina grande, de voz grave. Es a la mandolina lo que el violonchelo es al violín.",
  "A drug that keeps you awake and very sure of yourself. A lot of the music business was using it in 1976.":
    "Una droga que te mantiene despierto y muy seguro de ti mismo. En 1976 la usaba buena parte de la industria de la música.",
  "A small city beside a wide river, with flat country to the horizon":
    "Una ciudad pequeña junto a un río ancho, con tierra plana hasta el horizonte",
  "Saskatoon today, on the South Saskatchewan River.": "Saskatoon hoy, a orillas del río Saskatchewan Sur.",
  "The biggest city in Saskatchewan, and the one where Joni was a teenager.":
    "La ciudad más grande de Saskatchewan, donde Joni vivió de adolescente.",

  // Keywords: Black Crow
  "Boats on still, dark water, under a hill covered in forest": "Barcos en un agua quieta y oscura, al pie de una colina cubierta de bosque",
  "A harbour on the Sunshine Coast, British Columbia. The name is optimistic.":
    "Un puerto de la Sunshine Coast, en Columbia Británica. El nombre quiere decir “costa del sol”, y es optimista.",
  "It has seen something shiny.": "Ha visto algo que brilla.",
  "A plane with floats where the wheels should be. It takes off from the water.":
    "Un avión con flotadores donde deberían estar las ruedas. Despega del agua.",
  "A white and grey gull standing on pebbles": "Una gaviota blanca y gris de pie sobre unas piedras",
  "A gull, on a beach in England.": "Una gaviota, en una playa de Inglaterra.",
  "The white bird that shouts over every harbour in the world.": "El pájaro blanco que grita en todos los puertos del mundo.",
  "The same dawn, inside and outside.": "El mismo amanecer, adentro y afuera.",
  "The American singer. They were together in 1970 and 1971.": "El cantante estadounidense. Estuvieron juntos en 1970 y 1971.",
  "A white ferry behind a small harbour, under steep green mountains":
    "Un ferry blanco detrás de un puerto pequeño, al pie de unas montañas verdes y empinadas",
  "Horseshoe Bay, near Vancouver, where the ferry from the Sunshine Coast comes in.":
    "Horseshoe Bay, cerca de Vancouver, adonde llega el ferry de la Sunshine Coast.",
  "A black and white magpie with a long tail, on a wooden post": "Una urraca blanca y negra de cola larga, sobre un poste de madera",
  "A magpie. It is the crow’s cousin, and has the worst reputation for stealing.":
    "Una urraca. Es prima del cuervo, y la que tiene más fama de ladrona.",

  // Keywords: Blue Motel Room
  "In the song, everything in the room is blue.": "En la canción, todo lo que hay en la habitación es azul.",
  "A sad, slow love song. To “carry a torch” for somebody is to love them when they don’t love you.":
    "Una canción de amor lenta y triste. En inglés, “llevar una antorcha” (“carry a torch”) por alguien es quererlo cuando no te quiere.",
  "The tiny living things that make us ill.": "Los seres diminutos que nos enferman.",
  "A small guard house in the middle of a wet street, with an American flag and military cars":
    "Una pequeña caseta de guardia en medio de una calle mojada, con una bandera estadounidense y autos militares",
  "Checkpoint Charlie in Berlin, 1963: a gate between the American side and the Soviet side.":
    "Checkpoint Charlie en Berlín, 1963: el paso entre el lado estadounidense y el lado soviético.",
  "Thelonious Monk in a beret and dark glasses, sitting at a piano": "Thelonious Monk con boina y lentes oscuros, sentado al piano",
  "Thelonious Monk in New York, 1947.": "Thelonious Monk en Nueva York, en 1947.",
  "One of the great jazz pianists, and one of the strangest.": "Uno de los grandes pianistas del jazz, y uno de los más extraños.",
  "A police series from 1968. The music is more famous than the police.": "Una serie policial de 1968. La música es más famosa que los policías.",
  "Joni’s album from January 1974. It went to number two in the United States.":
    "El disco de Joni de enero de 1974. Llegó al número dos en Estados Unidos.",
  "A black and white lighthouse beside a white house with a porch, under a blue sky":
    "Un faro blanco y negro junto a una casa blanca con porche, bajo un cielo azul",
  "The lighthouse on Tybee Island, the beach town outside Savannah where she stopped.":
    "El faro de Tybee Island, el pueblo de playa cerca de Savannah donde ella paró.",

  // Keywords: Refuge of the Roads
  "A framed photograph of Chögyam Trungpa in glasses and yellow robes, with a white scarf hung over the frame":
    "Una fotografía enmarcada de Chögyam Trungpa, con anteojos y túnica amarilla, y un pañuelo blanco colgado del marco",
  "Chögyam Trungpa. The white scarf over the frame is a Tibetan sign of respect.":
    "Chögyam Trungpa. El pañuelo blanco sobre el marco es una señal tibetana de respeto.",
  "Slices of ham and other cold meat, for sandwiches.": "Jamón y otras carnes frías en rodajas, para hacer sándwiches.",
  "A fishing boat at sea, with a long arm on each side to hold its nets":
    "Un barco de pesca en el mar, con un brazo largo a cada lado para sostener las redes",
  "A shrimp boat. The nets hang from the two long arms. (This one is in the Pacific.)":
    "Un barco camaronero. Las redes cuelgan de los dos brazos largos. (Este está en el Pacífico.)",
  "An enormous storm cloud with a flat top, above a small city": "Una enorme nube de tormenta, plana por arriba, sobre una ciudad pequeña",
  "A thunderhead. Under it is Warsaw, in Poland.": "Una nube de tormenta. Debajo está Varsovia, en Polonia.",
  "She runs “to lose the blues.”": "Corre para perder la tristeza.",
  "A deer with antlers in dry grass, looking to one side": "Un ciervo con cuernos en el pasto seco, que mira a un costado",
  "A white-tailed deer. The tail is brown, until it runs away.": "Un ciervo de cola blanca. La cola es marrón, hasta que sale corriendo.",
  "A small white and orange gas station with old pumps, in strong sun": "Una pequeña gasolinera blanca y naranja, con surtidores viejos, a pleno sol",
  "A service station in California, 1977.": "Una gasolinera en California, en 1977.",
  "In Tibet, a teacher who is believed to have come back, in a new body, to continue the work.":
    "En el Tíbet, un maestro que, según se cree, ha vuelto en un cuerpo nuevo para continuar su trabajo.",
  "A Tibetan temple with golden roofs and red and white walls, among trees":
    "Un templo tibetano de techos dorados y paredes rojas y blancas, entre árboles",
  "The temple at Samye Ling, in Scotland. When Trungpa started it, it was an old house.":
    "El templo de Samye Ling, en Escocia. Cuando Trungpa fundó el centro, era una casa vieja.",
  "Allen Ginsberg in glasses, with a jacket, tie and thick beard": "Allen Ginsberg con anteojos, chaqueta, corbata y una barba espesa",
  "The poet Allen Ginsberg in 1979. He was Trungpa’s student, and taught at his school.":
    "El poeta Allen Ginsberg en 1979. Fue alumno de Trungpa, y enseñó en su escuela.",
  "The idea that a teacher may act like a madman to wake people up. It can also be a very good excuse.":
    "La idea de que un maestro puede actuar como un loco para despertar a la gente. También puede ser una excusa excelente.",
  "He became one of the most honoured poets in the United States.": "Llegó a ser uno de los poetas más premiados de Estados Unidos.",

  // Photos in the notes and references
  "Men on the pavement of Beale Street under the signs of a hotel and of a shop that says Loans":
    "Unos hombres en la acera de Beale Street, bajo los carteles de un hotel y de una tienda que dice “Loans”",
  "Beale Street, 1939. The sign that says “Loans” belongs to a pawnshop. The one above it, “for colored only,” shows what kind of country this was.":
    "Beale Street, 1939. El cartel que dice “Loans” (préstamos) es de una casa de empeño. El de arriba dice “for colored only”, solo para gente de color, y muestra qué clase de país era este.",
  "The New Daisy cinema, a yellow brick building with a blue sign that says New Daisy":
    "El cine New Daisy, un edificio de ladrillo amarillo con un cartel azul que dice New Daisy",
  "The New Daisy, in 2017.": "El New Daisy, en 2017.",
  "A studio tape recorder with a red reel, in a wooden cabinet": "Una grabadora de cinta de estudio, con un carrete rojo, en un mueble de madera",
  "A reel-to-reel tape machine, at Ardent Studios in Memphis.": "Una grabadora de cinta de carrete, en los estudios Ardent de Memphis.",
  "A coyote in the air, in the middle of a jump over green grass": "Un coyote en el aire, en pleno salto sobre el pasto verde",
  "A coyote jumping for its food.": "Un coyote que salta para atrapar su comida.",
  "Broken brick and wood where a building used to be, with the Daisy cinema behind":
    "Ladrillos y maderas rotas donde antes había un edificio, con el cine Daisy detrás",
  "What the wreckers left. The old Daisy is at the back.": "Lo que dejaron los demoledores. Al fondo está el viejo Daisy.",
  "W. C. Handy, an older man in a dark suit, holding a trumpet": "W. C. Handy, un hombre mayor de traje oscuro, con una trompeta en la mano",
  "W. C. Handy in 1941.": "W. C. Handy en 1941.",
  "The Daisy theatre, closed, its tall arched entrance decorated with plaster rays, beside a boarded-up building":
    "El cine Daisy, cerrado, con su alta entrada en arco decorada con rayos de yeso, junto a un edificio tapiado",
  "Closed, before the street was rebuilt.": "Cerrado, antes de que reconstruyeran la calle.",
  "Two men stand in a doorway on Beale Street beside large posters for a Halloween ball and a jitterbug contest":
    "Dos hombres en una puerta de Beale Street, junto a unos carteles grandes de un baile de Halloween y un concurso de jitterbug",
  "Beale Street, October 1939.": "Beale Street, octubre de 1939.",
  "Old pieces of white lace spread over a table, and three more in oval frames":
    "Piezas antiguas de encaje blanco extendidas sobre una mesa, y otras tres en marcos ovalados",
  "Old lace from Bruges, in Belgium.": "Encaje antiguo de Brujas, en Bélgica.",
  "Many small candles burning in red glass cups": "Muchas velas pequeñas encendidas en vasitos de vidrio rojo",
  "Candles in a small chapel. People light one for a person, or for a wish.":
    "Velas en una capilla pequeña. La gente enciende una por alguien, o por un deseo.",
  "Blurred black and white picture of Jaco Pastorius playing, half dissolved in light":
    "Foto borrosa en blanco y negro de Jaco Pastorius tocando, medio disuelto en la luz",
  "Jaco in 1979, the summer he toured with Joni.": "Jaco en 1979, el verano en que salió de gira con Joni.",
  "The Statue of Liberty on its stone base, holding up its torch": "La Estatua de la Libertad en su base de piedra, con la antorcha en alto",
  "The Statue of Liberty, and her light.": "La Estatua de la Libertad, y su luz.",
  "Eleven workers have lunch sitting in a row on a steel beam, high above New York":
    "Once obreros almuerzan sentados en fila sobre una viga de acero, muy por encima de Nueva York",
  "Ironworkers having lunch over Manhattan, 1932.": "Obreros del acero almorzando sobre Manhattan, en 1932.",
  "People skating on an ice rink in Central Park, under tall buildings":
    "Gente que patina en una pista de hielo de Central Park, al pie de unos edificios altos",
  "Wollman Rink, in Central Park. Every one of those dots is somebody.": "Wollman Rink, en Central Park. Cada uno de esos puntos es alguien.",
  "An American crow, black from beak to feet, stands on sandy ground": "Un cuervo americano, negro del pico a las patas, de pie en la arena",
  "An American crow.": "Un cuervo americano.",
  "A red brick school building with a tower, behind trees and tall coloured flags":
    "Una escuela de ladrillo rojo con una torre, detrás de unos árboles y unas banderas altas de colores",
  "Naropa University, in Boulder, Colorado.": "La Universidad Naropa, en Boulder, Colorado.",
  "A page from an old book: a woman turns a great wooden wheel, and people rise and fall on it":
    "Una página de un libro antiguo: una mujer hace girar una gran rueda de madera, y la gente sube y cae con ella",
  "The wheel of fortune, in a French book of the 1400s. Some go up, and others come down.":
    "La rueda de la fortuna, en un libro francés del siglo XV. Unos suben y otros bajan.",
  "God, in a cloud of red cloth and angels, reaches out his finger to touch Adam’s":
    "Dios, en una nube de telas rojas y ángeles, estira el dedo para tocar el de Adán",
  "The Creation of Adam, on the ceiling of the Sistine Chapel in Rome, about 1511.":
    "La creación de Adán, en el techo de la Capilla Sixtina, en Roma, hacia 1511.",

  // Photos of the musicians
  "Max Bennett playing an electric bass on a stage with red walls": "Max Bennett toca un bajo eléctrico en un escenario de paredes rojas",
  "Max Bennett with the L.A. Express in San Francisco, April 1976.": "Max Bennett con la banda L.A. Express en San Francisco, en abril de 1976.",
  "Neil Young with long hair, singing into a microphone": "Neil Young, de pelo largo, canta frente a un micrófono",
  "Neil Young in Austin, November 1976.": "Neil Young en Austin, en noviembre de 1976.",
  "Abe Most in a suit, playing the clarinet": "Abe Most, de traje, toca el clarinete",
  "Abe Most in New York, 1947, almost thirty years before this album.": "Abe Most en Nueva York, en 1947, casi treinta años antes de este disco.",
  "Tom Scott on stage, sitting with a saxophone across his lap": "Tom Scott en el escenario, sentado con un saxofón sobre las piernas",
  "Tom Scott, many years later.": "Tom Scott, muchos años después.",
  "A brass trumpet seen from the side": "Una trompeta de metal vista de costado",
  "A trumpet. We found no free picture of Chuck Findley.": "Una trompeta. No encontramos ninguna foto libre de derechos de Chuck Findley.",

  // Photos of the encounters
  "Furry Lewis in glasses and a dark suit, bent over his guitar beside a microphone":
    "Furry Lewis, con anteojos y traje oscuro, inclinado sobre su guitarra junto a un micrófono",
  "W. C. Handy, an older man in a dark suit, holding a trumpet in front of a pale curtain":
    "W. C. Handy, un hombre mayor de traje oscuro, con una trompeta en la mano, delante de una cortina clara",
  "W. C. Handy in 1941. The song has him in bronze. Furry had known him alive.":
    "W. C. Handy en 1941. En la canción es de bronce. Furry lo había conocido vivo.",
  "Furry Lewis as a young man in a suit and tie, holding a guitar": "Furry Lewis de joven, con traje y corbata, con una guitarra en las manos",
  "Around 1927, the year of his first records.": "Hacia 1927, el año de sus primeros discos.",
  "A nearly empty street of low brick buildings, many of them boarded up, with two men sitting on the kerb":
    "Una calle casi vacía de edificios bajos de ladrillo, muchos con tablas en las ventanas, y dos hombres sentados en el borde de la acera",
  "Beale at Fourth, photographed for a federal survey of historic buildings.":
    "Beale Street en la esquina de la calle Cuarta, fotografiada para un registro nacional de edificios históricos.",
  "Furry Lewis on stage in a dark suit and glasses, looking down at the neck of his guitar":
    "Furry Lewis en el escenario, con traje oscuro y anteojos, mirando el mástil de su guitarra",
  "At a blues festival in Beloit, Wisconsin, March 28, 1970.": "En un festival de blues en Beloit, Wisconsin, el 28 de marzo de 1970.",
  "A field of broken brick and timber, with the arched front of the Daisy theatre standing behind it":
    "Un campo de ladrillos y maderas rotas, con el frente en arco del cine Daisy en pie detrás",
  "The Daisy, seen across what used to be a building.": "El Daisy, visto a través de lo que antes era un edificio.",
  "Sam Shepard in sunglasses and a flight jacket, arms folded, on the deck of an aircraft carrier":
    "Sam Shepard, con lentes oscuros y chaqueta de aviador, cruzado de brazos en la cubierta de un portaaviones",
  "An actor in a white T-shirt and jeans, blindfolded and barefoot, strapped into a wooden electric chair":
    "Un actor con camiseta blanca y jeans, con los ojos vendados y descalzo, atado a una silla eléctrica de madera",
  "The actor Kenneth Hill in Killer’s Head, in 1976. A man in the electric chair talks about what he’ll do next. It was first staged the year before.":
    "El actor Kenneth Hill en Killer’s Head (cabeza de asesino), en 1976. Un hombre en la silla eléctrica habla de lo que va a hacer después. La obra se había estrenado el año anterior.",
  "Grey waves coming in on a pebble beach under heavy cloud, a dark headland across the water":
    "Olas grises que llegan a una playa de piedras bajo un cielo cargado, con una costa oscura al otro lado del agua",
  "The Bay of Fundy.": "La bahía de Fundy.",
  "Dylan and Ginsberg on the tour, November 2, 1975. Joni would join eleven days later.":
    "Dylan y Ginsberg en la gira, el 2 de noviembre de 1975. Joni se sumaría once días después.",
  "Sam Shepard in sunglasses and a leather flight jacket beside a jet on the deck of an aircraft carrier":
    "Sam Shepard, con lentes oscuros y chaqueta de aviador de cuero, junto a un avión en la cubierta de un portaaviones",
  "On the carrier Abraham Lincoln in 2004, dressed for another film with pilots in it.":
    "En el portaaviones Abraham Lincoln, en 2004, vestido para otra película con pilotos.",

  // Galleries
  "A barefoot young man with long hair and patched jeans stands on dry ground, holding a black puppy under one arm":
    "Un joven descalzo, de pelo largo y jeans remendados, de pie en la tierra seca, con un cachorro negro bajo el brazo",
  "A hitchhiker and his dog, Tripper, on Route 66 in May 1972. At the end of every verse Joni calls herself the same thing: somebody at the side of the road who has asked for a ride.":
    "Un autostopista y su perro, Tripper, en la Ruta 66, en mayo de 1972. Al final de cada estrofa, Joni se llama a sí misma lo mismo: alguien al borde del camino que ha pedido que lo lleven.",
  "A plain brick building with a grey metal front and the words Augusta Civic Center":
    "Un edificio sencillo de ladrillo, con el frente de metal gris y las palabras Augusta Civic Center",
  "The Civic Center in Augusta, Maine. It isn’t much to look at. On November 26, 1975, it was the first place where anybody heard this song. It had two verses, and she had written it the day before.":
    "El Civic Center de Augusta, en Maine. No es gran cosa. El 26 de noviembre de 1975 fue el primer lugar donde alguien oyó esta canción. Tenía dos estrofas, y ella la había escrito el día anterior.",
  "A brown and white hawk seen from the side, with its striped wings open against a blue sky":
    "Un halcón marrón y blanco visto de costado, con las alas rayadas abiertas contra el cielo azul",
  "The song only says “a hawk.” This one is a northern harrier. It hunts flying very low over the grass, and that is how a hawk and a coyote end up in the same verse.":
    "La canción solo dice “hawk”, un ave de presa. Esta es un aguilucho de Hudson. Caza volando muy bajo sobre el pasto, y así es como un ave de estas y un coyote terminan en la misma estrofa.",
  "Beale Street at dusk, full of neon signs, with people walking down the middle of the road":
    "Beale Street al anochecer, llena de carteles de neón, con gente que camina por el medio de la calle",
  "Beale Street in June 2014, rebuilt and lit up. Joni saw it with wood over the windows. People still come to look, which is more or less what the song said.":
    "Beale Street en junio de 2014, reconstruida y llena de luces. Joni la vio con tablas en las ventanas. La gente sigue viniendo a mirar, que es más o menos lo que decía la canción.",
  "A blue metal sign headed Furry Lewis, beside a path and a small car park in a quiet town":
    "Un cartel azul de metal con el nombre de Furry Lewis, junto a un camino y un pequeño estacionamiento, en un pueblo tranquilo",
  "Greenwood, Mississippi, where he was born. The blue sign has his name at the top and his life underneath. There is even a place to park.":
    "Greenwood, Mississippi, donde nació. El cartel azul tiene su nombre arriba y su vida abajo. Hasta hay lugar para estacionar.",
  "Boys in yellow helmets ride skateboards down smooth white concrete slopes":
    "Unos chicos con cascos amarillos bajan en patineta por unas rampas lisas de cemento blanco",
  "Carson, near Los Angeles, in March 1978. By then the town had built its skateboarders a park of their own. The boy in the song was a few years early, and a few years too old.":
    "Carson, cerca de Los Ángeles, en marzo de 1978. Para entonces la ciudad les había construido a los de las patinetas un parque propio. El muchacho de la canción llegó unos años antes de tiempo, y con unos años de más.",
  "A small town from the air: a red brick church with a white tower, white wooden houses and a great many trees":
    "Un pueblo visto desde el aire: una iglesia de ladrillo rojo con torre blanca, casas blancas de madera y muchísimos árboles",
  "Newcastle, Maine, fifty years later. The inn with the rules, the dolls and the piano in the cellar was in this town.":
    "Newcastle, Maine, cincuenta años después. La posada de las reglas, las muñecas y el piano en el sótano estaba en este pueblo.",
  "An old colour postcard of waves breaking on long brown rocks, with a white lighthouse on top":
    "Una postal antigua en colores: las olas rompen contra unas rocas largas y marrones, con un faro blanco arriba",
  "The end of the road, on an old postcard: the lighthouse at Pemaquid Point, on the same piece of coast. We don’t know if the three of them went to see it. It’s hard to imagine what else you would do there in April.":
    "El final del camino, en una postal antigua: el faro de Pemaquid Point, en esa misma parte de la costa. No sabemos si los tres fueron a verlo. Cuesta imaginar qué más se podía hacer ahí en abril.",
  "Larry Carlton looks down at the acoustic guitar he is playing, in pink stage light":
    "Larry Carlton mira la guitarra acústica que está tocando, bajo una luz rosada de escenario",
  "Larry Carlton, whose electric guitar slides in and out of this song. This is eleven years later, with an acoustic one.":
    "Larry Carlton, el de la guitarra eléctrica que entra y sale deslizándose en esta canción. Aquí está once años después, con una acústica.",
  "A person stands alone at the end of a long wooden pier on a flat lake, under an orange sky":
    "Una persona sola al final de un largo muelle de madera, en un lago liso, bajo un cielo naranja",
  "Lake Mendota with the ice gone, one September evening. In February 1976 you could have walked to where that person is standing. Joni skated.":
    "El lago Mendota ya sin hielo, una tarde de septiembre. En febrero de 1976 habrías podido llegar caminando hasta donde está esa persona. Joni patinó.",
  "Toller Cranston leans forward in a black jacket covered with shining stones, open at the chest":
    "Toller Cranston se inclina hacia adelante, con una chaqueta negra cubierta de piedras brillantes, abierta en el pecho",
  "Toller Cranston in 1977, dressed for his own ice show on Broadway. He was a figure skater from Canada, and he is on the cover of this record too.":
    "Toller Cranston en 1977, vestido para su propio espectáculo sobre hielo en Broadway. Era un patinador artístico de Canadá, y también está en la portada de este disco.",
  "An empty basketball hall with a yellow wooden floor and blue lines":
    "Un gimnasio de básquetbol vacío, con piso de madera amarilla y líneas azules",
  "The basketball hall at Duke University, empty, in 2006. This is where she sang the song on February 7, 1976, when it was still called “Traveling.” About nine thousand people were there, and a good many of them were shouting for the old ones.":
    "El gimnasio de básquetbol de la Universidad Duke, vacío, en 2006. Aquí cantó la canción el 7 de febrero de 1976, cuando todavía se llamaba “Traveling” (viajando). Había unas nueve mil personas, y muchas pedían a gritos las canciones viejas.",
  "A couple with their backs to us lean on the rail of a ferry and look at the towers of Manhattan":
    "Una pareja de espaldas, apoyada en la baranda de un ferry, mira las torres de Manhattan",
  "Two people on the Staten Island Ferry, May 1973, with Manhattan getting smaller behind them. This is the trip Joni made, on her way to look at a mandolin.":
    "Dos personas en el ferry de Staten Island, en mayo de 1973, con Manhattan cada vez más pequeña detrás. Es el viaje que hizo Joni, cuando iba a ver una mandolina.",
  "Six children in bright clothes and checked trousers play with their arms spread on the deck of a ferry":
    "Seis niños con ropa de colores y pantalones a cuadros juegan con los brazos abiertos en la cubierta de un ferry",
  "A school trip on the same ferry, in June 1973. There is probably a Joni in there, and a Sharon.":
    "Un paseo escolar en el mismo ferry, en junio de 1973. Seguro que ahí hay una Joni, y una Sharon.",
  "Inside a ferry in low sunlight, a woman in a green coat sits on a wooden bench with a newspaper on her knees":
    "Dentro de un ferry, con el sol bajo, una mujer de abrigo verde sentada en un banco de madera, con un diario sobre las rodillas",
  "Inside, where the people who live there sit. She has seen the Statue of Liberty before.":
    "Adentro, donde se sienta la gente que vive ahí. Ella ya ha visto la Estatua de la Libertad.",
  "Nine old mandolins and guitars of different sizes, red and black, standing together in a museum case":
    "Nueve mandolinas y guitarras antiguas de distintos tamaños, rojas y negras, juntas en la vitrina de un museo",
  "Old Gibsons, from the small mandolins to the giant at the back. The round black one on the right is a mandocello from 1914. Joni’s was a year younger.":
    "Instrumentos Gibson antiguos, desde las mandolinas pequeñas hasta el gigante del fondo. El redondo y negro de la derecha es una mandocello de 1914. La de Joni era un año más joven.",
  "Joni Mitchell skates across a frozen lake in a long black skirt, her black cape spread like wings":
    "Joni Mitchell patina por un lago helado con una falda larga y negra, y la capa negra abierta como unas alas",
  "Joni on Lake Mendota, in Wisconsin, in the winter of 1976. The skates were a man’s, the cape was fur, and the wind did a lot of the work. You can see why the crow looked familiar.":
    "Joni en el lago Mendota, en Wisconsin, en el invierno de 1976. Los patines eran de hombre, la capa era de piel, y el viento hizo buena parte del trabajo. Se entiende por qué el cuervo le resultó conocido.",
  "Three people unload a small white seaplane beside a wooden dock, in front of a dark forest":
    "Tres personas descargan un pequeño hidroavión blanco junto a un muelle de madera, frente a un bosque oscuro",
  "A plane with floats at Ganges, on one of the islands off British Columbia. On this coast it does the work of a bus.":
    "Un avión con flotadores en Ganges, en una de las islas frente a Columbia Británica. En esta costa hace el trabajo de un autobús.",
  "A black crow in a clear blue sky, its wings open and the light coming through the feathers of one of them":
    "Un cuervo negro en un cielo azul y limpio, con las alas abiertas y la luz pasando entre las plumas de una de ellas",
  "An American crow just after sunrise. Look at the end of the wing, where the feathers come apart. That is what she means by ragged.":
    "Un cuervo americano justo después del amanecer. Fíjate en la punta del ala, donde las plumas se separan. A eso se refiere ella con “ragged”, harapiento.",
  "Kissinger, Brezhnev, Ford and Gromyko, in dark suits, stand on the steps of a building":
    "Kissinger, Brézhnev, Ford y Gromyko, de traje oscuro, en los escalones de un edificio",
  "America and Russia, on July 30, 1975, in Helsinki: Henry Kissinger, Leonid Brezhnev, Gerald Ford and Andrei Gromyko. When she proposes peace talks to her drummer, this is the kind of picture she’s borrowing.":
    "Estados Unidos y Rusia, el 30 de julio de 1975, en Helsinki: Henry Kissinger, Leonid Brézhnev, Gerald Ford y Andréi Gromyko. Cuando ella le propone conversaciones de paz a su baterista, la imagen que toma prestada es de este tipo.",
  "An old black and white print of a beach and a promenade full of people and cars, dated June 1956":
    "Una foto antigua en blanco y negro de una playa y un paseo llenos de gente y autos, con fecha de junio de 1956",
  "The beach on Tybee Island in June 1956, from a family album. The man who took it has died. A friend put it online so that people would remember.":
    "La playa de Tybee Island en junio de 1956, de un álbum familiar. El hombre que tomó la foto ha muerto. Una persona amiga la subió a internet para que la gente se acordara.",
  "A long fat metal bomb on a trolley with four small wheels, in front of a closed metal door":
    "Una bomba de metal larga y gruesa, en un carro de cuatro ruedas pequeñas, frente a una puerta de metal cerrada",
  "A Mark 15 hydrogen bomb. One like this has been lying in the mud off Tybee Island since 1958. She was running on the beach in front of it.":
    "Una bomba de hidrógeno Mark 15. Desde 1958 hay una como esta en el barro, frente a Tybee Island. Ella corría por la playa delante de la bomba.",
  "A man in a hat sits by a mountain road beside his dog, holding up a cardboard sign":
    "Un hombre con sombrero, sentado al borde de un camino de montaña junto a su perro, muestra un cartel de cartón",
  "April 1972, by a road in the mountains of Colorado. The sign says Boulder, the town where Trungpa opened his school. The dog doesn’t seem worried.":
    "Abril de 1972, al lado de una carretera en las montañas de Colorado. El cartel dice Boulder, la ciudad donde Trungpa abrió su escuela. El perro no parece preocupado.",
  "A family with three children and a big shaggy dog sit on the step of an old green bus":
    "Una familia con tres niños y un perro grande y peludo, sentada en el escalón de un viejo autobús verde",
  "A family at home in Rifle, Colorado, in October 1972. Home is the bus. Joni wasn’t the only one who had thought of it.":
    "Una familia en su casa de Rifle, Colorado, en octubre de 1972. La casa es el autobús. Joni no era la única a la que se le había ocurrido.",
  "Two white fishing boats, the Maroni Belle and the Red Witch, tied up side by side":
    "Dos barcos de pesca blancos, el Maroni Belle y el Red Witch, amarrados uno al lado del otro",
  "Shrimp boats in Florida, May 1972, back from work. The one on the right is called the Red Witch.":
    "Barcos camaroneros en Florida, en mayo de 1972, de vuelta del trabajo. El de la derecha se llama Red Witch, la bruja roja.",
  "A dirt road turns again and again down the side of a deep red canyon":
    "Un camino de tierra baja dando vueltas y vueltas por la pared de un profundo cañón rojo",
  "A road in Canyonlands, Utah, in May 1972. As far as we know she never drove this one. But look at it.":
    "Un camino en Canyonlands, Utah, en mayo de 1972. Que sepamos, ella nunca pasó por este. Pero míralo.",
  "The Earth, half in shadow, small and blue above the grey edge of the Moon":
    "La Tierra, a medias en la sombra, pequeña y azul sobre el borde gris de la Luna",
  "The Earth from the Moon, on Christmas Eve, 1968. Three men had gone all that way to look at the Moon, and this is the picture everybody remembers. You can’t see a road, or a car, or yourself.":
    "La Tierra desde la Luna, en la Nochebuena de 1968. Tres hombres habían ido hasta allá para mirar la Luna, y esta es la foto que todos recuerdan. No se ve ninguna carretera, ni ningún auto, ni a ti.",
  "Beale Street with boarded-up buildings on both sides and nobody on the pavement":
    "Beale Street con edificios tapiados a los dos lados y nadie en la acera",
  "Beale Street, empty, before the rebuilding.": "Beale Street, vacía, antes de la reconstrucción.",
  "Men and women in hats and coats gather under the lamp of a cinema entrance":
    "Hombres y mujeres con sombreros y abrigos se juntan bajo la lámpara de la entrada de un cine",
  "Outside a picture house on Beale Street, in October 1939.": "En la puerta de un cine de Beale Street, en octubre de 1939.",

  // The photoshoot
  "Joni skating with her arms spread": "Joni patina con los brazos abiertos",
  "Joni smiling in a black beret, with a pair of ice skates": "Joni sonríe con una boina negra y un par de patines de hielo",
  "Joni in a black beret, smoking": "Joni con una boina negra, fumando",
  "Joni skating on a white lake": "Joni patina en un lago blanco",
  "Joni smiling on the ice in her cape": "Joni sonríe en el hielo, con su capa",
  "Joni in a black beret and a fur cape, holding a cigarette": "Joni con una boina negra y una capa de piel, con un cigarrillo en la mano",
  "Joni in a feathered cap, wrapped in a fur cape": "Joni con un gorro de plumas, envuelta en una capa de piel",
  "The cover of Hejira": "La portada de Hejira",
  "Joni in a feathered cap, behind a man’s raised hand": "Joni con un gorro de plumas, detrás de la mano levantada de un hombre",

  // Drawings of the notes
  "a ten-hole harmonica lying on a wooden bar beside a cigarette burning in an ashtray":
    "una armónica de diez agujeros sobre una barra de madera, junto a un cigarrillo encendido en un cenicero",
  "a highway at night seen through a windscreen, white lines running into the headlights":
    "una carretera de noche vista por el parabrisas, con las líneas blancas que corren hacia los faros",
  "a pawnshop window at night with a drum kit, two guitars, a ring and a revolver, under the sign of three gold balls":
    "la vitrina de una casa de empeño de noche, con una batería, dos guitarras, un anillo y un revólver, bajo el cartel de las tres bolas doradas",
  "three radio towers, each alone on its hill, passing a signal from one to the next at dusk":
    "tres torres de radio, cada una sola en su colina, que se pasan una señal al anochecer",
  "a farmhouse burning in the night, far off in flat fields, seen from the road by a bus that isn’t stopping":
    "una casa de campo que arde en la noche, lejos, entre campos planos, vista desde un autobús que no se detiene",
  "scrambled eggs, a fork and a cup of coffee on the red counter of a coffee shop":
    "huevos revueltos, un tenedor y una taza de café en la barra roja de una cafetería",
  "a long shining black limousine parked in front of small worn-out wooden houses":
    "una limusina negra, larga y brillante, estacionada frente a unas casitas de madera gastadas",
  "a yellow skateboard cuts between the legs of the people on a city sidewalk":
    "una patineta amarilla pasa entre las piernas de la gente por la acera de una ciudad",
  "the full moon over a beach: the wave comes in, and the dry sand keeps the ribs it left before":
    "la luna llena sobre una playa: la ola entra, y la arena seca guarda las marcas que dejó antes",
  "a man and a woman sit on a rock in the snow, not touching, among pine trees":
    "un hombre y una mujer sentados en una roca en la nieve, sin tocarse, entre pinos",
  "a modern bank covered in mirrors, and in the mirrors the old chimneys, their white smoke and the moon":
    "un banco moderno cubierto de espejos, y en los espejos las viejas chimeneas, su humo blanco y la luna",
  "a shop window with one white lace wedding dress on a mannequin, and the reflection of a woman passing by":
    "una vitrina con un vestido de novia de encaje blanco en un maniquí, y el reflejo de una mujer que pasa",
  "a fortune teller’s window at night: a neon hand, a curtain and one lit candle":
    "la ventana de una adivina de noche: una mano de neón, una cortina y una vela encendida",
  "two little girls, from behind, wave at the steam train that comes into their prairie town at sunset":
    "dos niñas de espaldas saludan al tren de vapor que llega a su pueblo de la pradera al atardecer",
  "a girl on a swing beside the railroad tracks of a small prairie town, with grain elevators far away":
    "una niña en un columpio junto a las vías del tren de un pueblo de la pradera, con silos de granos a lo lejos",
  "a woman’s arm with a diamond snake wound around it, reaching for a red apple":
    "el brazo de una mujer, con una serpiente de diamantes enroscada, que se estira hacia una manzana roja",
  "a black crow with torn feathers dives toward something shiny on the shore":
    "un cuervo negro de plumas rotas se lanza hacia algo que brilla en la orilla",
  "five ways to leave, one under the other: a ferry, a car, a plane with floats, a yellow taxi and a train":
    "cinco maneras de irse, una debajo de la otra: un ferry, un auto, un avión con flotadores, un taxi amarillo y un tren",
  "a tired face in a bathroom mirror, and in the window beside it a crow taking off at dawn":
    "una cara cansada en el espejo de un baño, y en la ventana de al lado un cuervo que levanta vuelo al amanecer",
  "a small blue motel room at night: a bed with a blue cover, a telephone, a lamp and road maps":
    "una pequeña habitación azul de motel, de noche: una cama con colcha azul, un teléfono, una lámpara y mapas de carreteras",
  "palm trees shining black in the rain, under the porch light of a motel by the sea":
    "palmeras negras que brillan en la lluvia, bajo la luz del porche de un motel junto al mar",
  "a small round café table with two coffees, an American flag and a Soviet flag, a road map on one side and drumsticks on the other":
    "una mesita redonda de café con dos tazas, una bandera estadounidense y una soviética, un mapa de carreteras de un lado y unas baquetas de batería del otro",
  "the wall of a gas station: a calendar for the month of June with a photograph of the Earth, above a small sink":
    "la pared de una gasolinera: un calendario del mes de junio con una foto de la Tierra, encima de un pequeño lavabo",
  "a road of white sand through a pine forest, a woman running, and the white tail of a deer ahead of her":
    "un camino de arena blanca por un bosque de pinos, una mujer que corre y, más adelante, la cola blanca de un ciervo",
  "the framed rules of an old New England inn, quiet from ten o’clock, above a guest book, a lamp and the key to room 7":
    "las reglas enmarcadas de una vieja posada de Nueva Inglaterra, silencio desde las diez, encima de un libro de huéspedes, una lámpara y la llave de la habitación 7",

  // What each musician does on each song
  "She sings and drives the song with a fast, steady strum.": "Canta y empuja la canción con un rasgueo rápido y parejo.",
  "Voice and guitar. She tells the visit as a witness, and doesn't leave herself out of the blame.":
    "Voz y guitarra. Cuenta la visita como testigo, y no se deja afuera de la culpa.",
  "Voice and guitar at the centre of a very bare arrangement.": "Voz y guitarra en el centro de un arreglo casi desnudo.",
  "Voice and guitar, in a long, slow roll that never quite stops.": "Voz y guitarra, en un balanceo largo y lento que nunca se detiene del todo.",
  "Voice and guitar for almost nine minutes, with no chorus to rest on.":
    "Voz y guitarra durante casi nueve minutos, sin un estribillo donde descansar.",
  "Her hard, fast strumming does the work of the missing drums.": "Su rasgueo, fuerte y rápido, hace el trabajo de la batería que no está.",
  "The only song where the credits say she plays electric guitar. She sings it like a late-night jazz singer.":
    "La única canción en la que los créditos dicen que toca la guitarra eléctrica. La canta como una cantante de jazz a altas horas de la noche.",
  "Voice and guitar, closing the album and the journey.": "Voz y guitarra, para cerrar el disco y el viaje.",
  "His lead guitar answers her from the side, in short phrases between the lines.":
    "Su guitarra solista le contesta desde un costado, con frases cortas entre verso y verso.",
  "He adds colour around her guitar without ever taking the front.": "Pone color alrededor de la guitarra de Joni, sin pasar nunca al frente.",
  "Electric guitar that swoops and cries over her strumming, like the bird in the song.":
    "Una guitarra eléctrica que se lanza y grita por encima del rasgueo, como el pájaro de la canción.",
  "Here he puts the electric guitar down and plays acoustic, soft and jazzy.":
    "Aquí deja la guitarra eléctrica y toca una acústica, suave y con aire de jazz.",
  "The bass slides and jumps, and plays little bright notes called harmonics. It is as quick as the coyote.":
    "El bajo se desliza y salta, y toca unas notas pequeñas y brillantes que se llaman armónicos. Es tan rápido como el coyote.",
  "The bass sings like a second voice. Listen to how it swells under her words.":
    "El bajo canta como una segunda voz. Escucha cómo crece debajo de las palabras.",
  "With no drums, his bass and her guitar are the engine of the song.":
    "Sin batería, el motor de la canción son el bajo de él y la guitarra de ella.",
  "He moves freely around her melody and leads the song towards the horns.":
    "Se mueve con libertad alrededor de la melodía y lleva la canción hacia los vientos.",
  "Slow, dry drums that keep the walking pace of an old blues.": "Una batería lenta y seca, al paso de caminata de un blues antiguo.",
  "A steady pulse that carries the longest song on the album from one memory to the next.":
    "Un pulso constante que lleva la canción más larga del disco de un recuerdo al siguiente.",
  "Light, swinging drums, mostly played softly, as in a jazz club late at night.":
    "Una batería ligera y con swing, casi siempre suave, como en un club de jazz ya muy de noche.",
  "He keeps the road under the song while the bass and the horns wander.":
    "Mantiene el camino debajo de la canción mientras el bajo y los vientos pasean.",
  "Plain, deep bass that stays on the ground, so the harmonica and the voice can float.":
    "Un bajo simple y profundo que se queda en el suelo, para que la armónica y la voz puedan flotar.",
  "Together with Guerin, he holds the song steady through all its turns.": "Junto con Guerin, sostiene la canción en todas sus vueltas.",
  "Hand percussion that pushes the song along without a drum kit.": "Percusión con las manos, que empuja la canción sin necesidad de batería.",
  "Small, quiet touches. It is the only rhythm instrument besides the guitar.":
    "Toques pequeños y suaves. Es el único instrumento de ritmo, además de la guitarra.",
  "Soft, sparse percussion, far back, like steps in snow.": "Una percusión suave y escasa, muy al fondo, como pasos en la nieve.",
  "His harmonica wheezes and cries between the verses. It gives the song its dusty Memphis sound.":
    "Su armónica resopla y llora entre las estrofas. Es la que le da a la canción el sonido polvoriento de Memphis.",
  "His clarinet comes in quietly, like somebody calling from far away, when the song speaks of the old music.":
    "Su clarinete entra despacio, como alguien que llama desde lejos, cuando la canción habla de la música de antes.",
  "The big wooden bass walks slowly under her voice. It is a warmer, rounder sound than Jaco's electric bass.":
    "El gran contrabajo de madera camina despacio debajo de la voz. Suena más cálido y más redondo que el bajo eléctrico de Jaco.",
  "With Chuck Findley's brass, his horns arrive at the end and open the song up.":
    "Con los metales de Chuck Findley, sus vientos llegan al final y abren la canción.",
  "With Tom Scott, he brings in the horns that close the album.": "Con Tom Scott, trae los vientos que cierran el disco.",
};

export const saySpanish = makeSay(TEXTS);
