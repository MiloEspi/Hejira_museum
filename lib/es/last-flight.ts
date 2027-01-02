import { makeSay } from "../say";

/** The stops of the last flight: lib/last-flight.ts */
export const FLIGHT_TEXTS: Record<string, string> = {
  // Cities
  "Oakland": "Oakland", "Burbank": "Burbank", "Tucson": "Tucson", "New Orleans": "Nueva Orleans", "Miami": "Miami",
  "San Juan": "San Juan", "Caripito": "Caripito", "Paramaribo": "Paramaribo", "Fortaleza": "Fortaleza", "Natal": "Natal",
  "Saint-Louis": "Saint-Louis", "Dakar": "Dakar", "Gao": "Gao", "Fort-Lamy": "Fort-Lamy", "El Fasher": "El Fasher",
  "Khartoum": "Jartum", "Massawa": "Massawa", "Assab": "Assab", "Karachi": "Karachi", "Calcutta": "Calcuta",
  "Akyab": "Akyab", "Rangoon": "Rangún", "Bangkok": "Bangkok", "Singapore": "Singapur", "Bandoeng": "Bandung",
  "Soerabaia": "Surabaya", "Koepang": "Kupang", "Darwin": "Darwin", "Lae": "Lae", "Howland Island": "Isla Howland",

  // Where they are
  "California": "California", "Arizona": "Arizona", "Louisiana": "Luisiana", "Florida": "Florida", "Puerto Rico": "Puerto Rico",
  "Venezuela": "Venezuela", "Surinam": "Surinam", "Brazil": "Brasil",
  "French West Africa, now Senegal": "África Occidental Francesa, hoy Senegal",
  "French Sudan, now Mali": "Sudán Francés, hoy Malí",
  "now N’Djamena, Chad": "hoy Yamena, Chad",
  "Sudan": "Sudán", "now Eritrea": "hoy Eritrea", "British India, now Pakistan": "India británica, hoy Pakistán",
  "India": "India", "Burma": "Birmania", "Siam": "Siam, hoy Tailandia", "Straits Settlements": "colonia británica de los Estrechos",
  "Dutch East Indies, now Indonesia": "Indias Orientales Neerlandesas, hoy Indonesia",
  "Australia": "Australia", "New Guinea": "Nueva Guinea", "Pacific Ocean": "océano Pacífico",

  // What happened there
  "The second attempt begins without an announcement.": "El segundo intento empieza sin que nadie lo anuncie.",
  "The plane was built here. It was rebuilt here too, after it crashed in Hawaii in March. It left the workshop only yesterday.": "Aquí se fabricó el avión. Y aquí lo rehicieron, después del accidente de marzo en Hawái. Salió del taller apenas ayer.",
  "On the ground, the left engine catches fire. It’s soon out: a false alarm. This is Arizona, where Joni will look up thirty-nine years later.": "En tierra, el motor izquierdo se prende fuego. Se apaga enseguida: una falsa alarma. Esto es Arizona, donde Joni va a levantar la vista treinta y nueve años después.",
  "A sandstorm hides the desert. She climbs to 8,000 feet, and the sand below her looks like a yellow sea. She lands in time for dinner.": "Una tormenta de arena tapa el desierto. Ella sube a 2400 metros, y desde arriba la arena parece un mar amarillo. Aterriza justo para la cena.",
  "She lands so hard that the whole airfield hears it. Here she says it out loud: around the world, heading east. They leave on June 1.": "Aterriza con un golpe que se oye en todo el aeródromo. Aquí lo dice en voz alta: la vuelta al mundo, hacia el este. Salen el 1 de junio.",
  "The hotel gives her and Noonan one room. They ask for two. At night it pours, and she’s afraid that the runway will be mud. By morning the water is gone.": "El hotel les da una sola habitación a ella y a Noonan. Piden dos. De noche llueve a cántaros, y ella teme que la pista sea puro barro. A la mañana ya no hay agua.",
  "A friend who is a pilot too, Clara Livingston, gives her a bed. They hardly get to talk: after dinner, she is asleep. At a quarter to four she is up again.": "Una amiga que también es piloto, Clara Livingston, le da una cama. Casi no llegan a conversar: después de cenar ya está dormida. A las cuatro menos cuarto está otra vez de pie.",
  "The first jungle of her life. She looks at it as a pilot: there is nowhere to land. Then come red roofs, oil tanks, and a runway that an oil company helps to run.": "La primera selva de su vida. La mira como piloto: no hay dónde aterrizar. Después aparecen techos rojos, tanques de petróleo y una pista que maneja, en parte, una petrolera.",
  "After the storm, a clearing in the jungle: from the air, she says, the most beautiful airfield so far. She tells a reporter that she isn’t tired, she is starving, and answers him while she eats.": "Después de la tormenta, un claro en la selva: visto desde el aire, dice ella, el aeródromo más lindo hasta ahora. A un periodista le dice que no está cansada, que está muerta de hambre, y le contesta mientras come.",
  "Three in the morning, and the wind rules out the runway with lights. She and Noonan walk along the other one, all grass, with flashlights, to learn it by heart.": "Tres de la mañana, y por el viento no se puede usar la pista que tiene luces. Ella y Noonan recorren a pie la otra, de pura hierba, con linternas, para aprendérsela de memoria.",
  "Her third Atlantic crossing. The first time, she was baggage. Noonan’s note says to turn toward Dakar. She turns the other way, and writes later that the fault was hers.": "Es la tercera vez que cruza el Atlántico. La primera, era equipaje. La nota de Noonan dice que gire hacia Dakar. Ella gira hacia el otro lado, y después escribe que la culpa fue suya.",
  "The fuel meter is broken. A French mechanic repairs it with the help of a drawing that is all in English, which he can’t read.": "Se rompió el medidor de combustible. Lo arregla un mecánico francés, con la ayuda de un plano que está todo en inglés, un idioma que no sabe leer.",
  "A breakfast she will write about: before dawn, somebody makes them a mushroom omelet and hot French chocolate. Ahead there are a thousand miles of almost nothing.": "Un desayuno del que va a escribir: antes del amanecer, alguien les prepara una tortilla de hongos y chocolate francés caliente. Por delante hay mil seiscientos kilómetros de casi nada.",
  "The metal of the plane is so hot that they wait for sunset to put the fuel in. In the morning, one leg of the landing gear has gone soft.": "El metal del avión quema tanto que esperan a que baje el sol para cargar combustible. A la mañana, una pata del tren de aterrizaje amanece floja.",
  "Men walk up to the plane with guns in their hands. They are spray guns, to kill the insects that may have come with it: a false alarm.": "Unos hombres se acercan al avión con pistolas en la mano. Son para rociarlo, por los insectos que pueda traer: una falsa alarma.",
  "On her map, the desert she has just crossed is a blank space as big as an open hand. She stays two hours: fuel, good manners, and the landing fee.": "En su mapa, el desierto que acaba de cruzar es un hueco en blanco del tamaño de una mano abierta. Se queda dos horas: combustible, saludos y la tasa de aterrizaje.",
  "She has forgotten to eat again. Is she hungry? “As hollow as a bamboo horse,” she says. In the evening it’s still a hundred degrees.": "Se olvidó otra vez de comer. ¿Tiene hambre? «Estoy hueca como un caballo de bambú», dice. Al anochecer todavía hay 38 grados.",
  "The papers say that she may go straight on to Karachi. She stops here: the runway is better, and there is more fuel. Tomorrow, thirteen hours in the air.": "Los diarios dicen que quizá siga de largo hasta Karachi. Ella para aquí: la pista es mejor y hay más combustible. Mañana, trece horas en el aire.",
  "Probably nobody had ever flown nonstop from the Red Sea to India. Her husband phones from New York. And she rides a camel.": "Probablemente nadie había volado nunca sin escalas del mar Rojo a la India. Su marido la llama por teléfono desde Nueva York. Y ella se sube a un camello.",
  "Over the plains, black eagles dive at the plane. At night it rains, and in the morning the mud won’t let go of the wheels: they clear the trees with nothing to spare.": "Sobre la llanura, unas águilas negras se lanzan contra el avión. De noche llueve, y a la mañana el barro no suelta las ruedas: pasan sobre los árboles por muy poco.",
  "The monsoon. The rain tears paint off the wings, and they turn back, almost touching the waves. “Two hours and six minutes of going nowhere,” says Noonan.": "El monzón, la temporada de lluvias. El agua le arranca pintura a las alas, y vuelven casi rozando las olas. «Dos horas y seis minutos de ir a ninguna parte», dice Noonan.",
  "Two hours inside the clouds, seeing nothing. When they open, the first thing is the sun on a golden pagoda, long before the city.": "Dos horas dentro de las nubes, sin ver nada. Cuando se abren, lo primero es el sol sobre una pagoda dorada, mucho antes que la ciudad.",
  "Only a stop for fuel. Two passenger planes are going to Singapore as well, and she bets their pilots that she’ll be there first.": "Solo una parada para cargar combustible. Dos aviones de pasajeros también van a Singapur, y ella les apuesta a los pilotos que llega primero.",
  "She wins by ten minutes, and laughs as she takes a picture of the other plane landing. The Dutch pilot says that there was no race.": "Gana por diez minutos, y se ríe mientras le saca una foto al otro avión, que aterriza. El piloto holandés dice que no hubo ninguna carrera.",
  "For three days they repair the instruments that she needs for the long flights. One afternoon she looks into the crater of a volcano.": "Durante tres días arreglan los instrumentos que necesita para los vuelos largos. Una tarde se asoma al cráter de un volcán.",
  "Her husband phones from Wyoming. There is a delay, she tells him, but tomorrow they go on to Australia. Tomorrow they go back.": "Su marido la llama desde Wyoming. Hay una demora, le dice ella, pero mañana siguen hacia Australia. Mañana vuelven atrás.",
  "The weather is good and the engines are perfect, but the instruments fail again. Turning back, she writes, is one of the hardest things she has done in aviation. And she is sick to her stomach.": "Hace buen tiempo y los motores andan perfectos, pero los instrumentos fallan otra vez. Volver atrás, escribe, es de las cosas más difíciles que ha hecho como piloto. Además está enferma del estómago.",
  "The same airfield, two days later. This time every instrument works. On Sunday, at half past six in the morning, they are gone.": "El mismo aeródromo, dos días después. Esta vez funcionan todos los instrumentos. El domingo, a las seis y media de la mañana, ya no están.",
  "A stone wall keeps the wild pigs off the runway. There is no hangar: they tie the plane to the ground and dress it for the night, while a whole village watches and laughs.": "Un muro de piedra impide que los cerdos salvajes entren en la pista. No hay hangar: atan el avión al suelo y lo abrigan para la noche, mientras la gente de un pueblo mira y se divierte.",
  "The radio direction finder has failed; a blown fuse is replaced. The parachutes are sent home: over the Pacific, she writes, they would be no help.": "Falló el aparato que indica de dónde viene una señal de radio; cambian un fusible quemado. Los paracaídas los mandan a casa: sobre el Pacífico, escribe ella, no servirían de nada.",
  "Some 22,000 miles are behind them. The 7,000 that remain are nearly all water. Somewhere beyond the horizon, she writes, lies California.": "Ya hicieron unos 35 000 kilómetros. Los 11 000 que faltan son casi todos de agua. En algún lugar detrás del horizonte, escribe ella, está California.",
  "A strip of land a mile and a quarter long and ten feet high. The Coast Guard cutter Itasca is waiting beside it, making smoke.": "Una franja de tierra de dos kilómetros de largo y tres metros de alto. Al lado la espera el Itasca, un barco de la Guardia Costera, que echa humo para que lo vean.",

  // Drawings
  "Smoke and a small flame come out of the left engine of a silver plane, on an airfield in the desert": "Humo y una llama pequeña salen del motor izquierdo de un avión plateado, en un aeródromo del desierto",
  "Seen from the air: a field cut out of the jungle, white strips of cloth on the grass, and a bonfire with its smoke leaning in the wind": "Vista desde el aire: un campo abierto en la selva, tiras de tela blanca sobre la hierba y una fogata con el humo inclinado por el viento",
  "Night rain over tiled roofs, seen from a hotel window. On the table, two room keys and a map": "Lluvia de noche sobre techos de tejas, vista desde la ventana de un hotel. En la mesa, dos llaves de habitación y un mapa",
  "Before dawn, a table set outdoors by the light of a lantern: an omelet, two cups of steaming chocolate, and behind them the plane and the river": "Antes del amanecer, una mesa puesta al aire libre a la luz de un farol: una tortilla, dos tazas de chocolate humeante y, detrás, el avión y el río",
  "Two men in white with spray guns walk towards the open door of the plane": "Dos hombres de blanco, con pistolas de rociar, caminan hacia la puerta abierta del avión",
  "An open hand on a map. Under it there is only paper: no town, no river, no road": "Una mano abierta sobre un mapa. Debajo solo hay papel: ni un pueblo, ni un río, ni un camino",
  "Amelia Earhart laughs on top of a camel that is getting up, in front of a very large hangar": "Amelia Earhart se ríe encima de un camello que se está levantando, delante de un hangar enorme",
  "The plane flies just above the waves under a wall of rain. Far away, two golden pagodas show where the land is": "El avión vuela apenas por encima de las olas, bajo un muro de lluvia. A lo lejos, dos pagodas doradas muestran dónde está la tierra",
  "Amelia Earhart, with a camera, laughs as she photographs a passenger plane that is landing": "Amelia Earhart, con una cámara, se ríe mientras fotografía un avión de pasajeros que aterriza",
  "Inside a hangar at night, mechanics work on the plane by the light of a lamp. She sits on a box, with a hand on her stomach, and looks at the open door": "Dentro de un hangar, de noche, unos mecánicos trabajan en el avión a la luz de una lámpara. Ella, sentada en una caja, con una mano en el estómago, mira la puerta abierta",
  "The plane, tied to the ground, with covers over its engines and propellers. Wild pigs look over a stone wall": "El avión, atado al suelo, con fundas en los motores y las hélices. Unos cerdos salvajes miran por encima de un muro de piedra",
  "The plane, small, at the end of a grass runway that stops at the sea. Beyond it there is only the Pacific": "El avión, pequeño, al final de una pista de hierba que termina en el mar. Más allá solo está el Pacífico",
  "From the deck of a ship, sailors look up at an empty sky. Behind them, a very flat island and a long trail of black smoke": "Desde la cubierta de un barco, unos marineros miran un cielo vacío. Detrás, una isla muy chata y una larga estela de humo negro",

  // Photos
  "Amelia Earhart, in a leather jacket, under the round metal nose of the Electra": "Amelia Earhart, con chaqueta de cuero, debajo de la nariz redonda y metálica del Electra",
  "With the Electra, probably in March 1937, before the first attempt.": "Con el Electra, probablemente en marzo de 1937, antes del primer intento.",
  "Amelia Earhart in overalls beside the Electra while Fred Noonan climbs in through the door behind her": "Amelia Earhart, con ropa de vuelo, al lado del Electra, mientras Fred Noonan sube por la puerta detrás de ella",
  "Natal, June 1937. The man climbing in is Fred Noonan.": "Natal, junio de 1937. El hombre que sube es Fred Noonan.",
  "Amelia Earhart, Fred Noonan and a man in a white suit unloading bags from the Electra": "Amelia Earhart, Fred Noonan y un hombre de traje blanco bajan bolsas del Electra",
  "Darwin, June 28, 1937. Four days left.": "Darwin, 28 de junio de 1937. Quedan cuatro días.",
};

export const sayFlight = makeSay(FLIGHT_TEXTS);

export const SPANISH_RADIO_LOG = [
  { time: "2:45 a. m.", text: "La voz de ella, entre ruidos. Nubes, cielo cubierto." },
  { time: "6:14 a. m.", text: "Cree que está a menos de 320 kilómetros. Le pide al barco que averigüe de qué lado viene su señal, y silba en el micrófono para que tengan algo que seguir. El equipo del barco no puede sintonizar su frecuencia." },
  { time: "7:40 a. m.", text: "Debe de estar cerca, y no los ve. Vuela a unos 300 metros de altura. Se está acabando el combustible." },
  { time: "7:58 a. m.", text: "Su señal llega con toda la fuerza que puede tener una señal. Ella no oye las voces del barco. Le mandan código morse: eso sí lo oye, pero no sabe de dónde viene." },
  { time: "El último", text: "Vuelan sobre una línea, hacia el norte y hacia el sur, buscando la isla." },
];
