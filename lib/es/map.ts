import { makeSay } from "../say";
import { TEXTS } from "./texts";

/** What is written the same way in Spanish */
const THE_SAME = [
  "Veterans Memorial Coliseum", "Convention Center", "Harvard Square Theatre, Music Hall, Shapiro Gym",
  "Civic Center", "Municipal Auditorium", "Maple Leaf Gardens", "Madison Square Garden", "Northrop Auditorium",
  "Elliott Hall of Music", "Mid-South Coliseum", "Cameron Indoor Stadium", "Armory Fieldhouse", "Cole Field House",
  "Dane County Memorial Coliseum", "Tarrant County Convention Center", "Memorial Auditorium", "Civic Center Arena",
  "Kiel Auditorium", "Sam Houston Coliseum", "Lloyd Noble Center", "Dallas Convention Center",
  "L.S.U. Assembly Center", "Charlotte Coliseum", "Memorial Coliseum", "University of Georgia Coliseum",
  "William & Mary Hall", "Millett Assembly Hall", "Music Hall", "Civic Arena", "The Spectrum", "Nassau Coliseum",
  "War Memorial Coliseum", "Hill Auditorium", "Horton Field House", "New Haven", "Niagara Falls", "Rochester",
  "Worcester", "Boston", "Hartford", "Augusta", "Bangor", "Toronto", "Montreal", "Clinton", "Minneapolis",
  "West Lafayette", "St. Louis", "Houston", "San Antonio", "Norman", "Dallas", "Austin", "Baton Rouge", "Charlotte",
  "Tuscaloosa", "Athens", "Memphis", "Williamsburg", "Durham", "Lexington", "Cincinnati", "Oxford", "Cleveland",
  "Pittsburgh", "Providence", "Uniondale", "College Park", "Syracuse", "Ann Arbor", "Normal", "Madison",
  "Damariscotta", "Savannah", "Point Clear", "Fort Worth", "Boulder", "Arizona", "Saskatchewan", "Ontario", "Texas",
];

/** The three journeys and their stops, by their English text */
export const MAP_TEXTS: Record<string, string> = {
  ...TEXTS,
  ...Object.fromEntries(THE_SAME.map((name) => [name, name])),

  // The names on the land
  "Pacific Ocean": "Océano Pacífico",
  "Atlantic Ocean": "Océano Atlántico",
  "Gulf of Mexico": "Golfo de México",
  "Canada": "Canadá",
  "the Rockies": "las Rocosas",
  "the plains": "las llanuras",
  "the desert": "el desierto",
  "the South": "el Sur",

  // Cities that have a Spanish name
  "New York": "Nueva York",
  "Philadelphia": "Filadelfia",
  "Los Angeles": "Los Ángeles",
  "Ontario?": "¿Ontario?",
  "Florida?": "¿Florida?",
  "The Gulf?": "¿El Golfo?",
  "New Orleans": "Nueva Orleans",

  // The journeys
  "Rolling Thunder Revue": "Gira Rolling Thunder Revue",
  "Tour with Guerin": "De gira con Guerin",
  "Cross-country solo": "Sola, de costa a costa",
  "Nov–Dec 1975": "Nov.–dic. de 1975",
  "Jan–Feb 1976": "Ene.–feb. de 1976",
  "Bob Dylan took a bus full of friends around the small halls of New England. Joni came to New Haven to play one show, and stayed for twenty-five days.":
    "Bob Dylan llevó un autobús lleno de amigos por las salas pequeñas de Nueva Inglaterra, el noreste de Estados Unidos. Joni llegó a New Haven para tocar en un concierto, y se quedó veinticinco días.",
  "There were poets, a film crew, and a great deal of cocaine. There was also Sam Shepard, who had been hired to write the film. She wrote about him instead, one verse at a time.":
    "Había poetas, un equipo de cine y muchísima cocaína. También estaba Sam Shepard, contratado para escribir la película. En vez de eso, ella escribió sobre él, una estrofa a la vez.",
  "Her own tour, this time, with the L.A. Express. The drummer was John Guerin. They were engaged the last time anybody had looked. For six weeks they came apart, in a different city every other night.":
    "Esta vez la gira era suya, con la banda L.A. Express. El baterista era John Guerin. Estaban comprometidos, o eso creían todos. Durante seis semanas se fueron separando, en una ciudad distinta cada dos noches.",
  "It was supposed to go on to other countries. It ended in Wisconsin, in an ice storm.":
    "Iba a seguir por otros países. Terminó en Wisconsin, en una tormenta de hielo.",
  "She had been home a few days when two friends asked if she wanted to drive to Maine. She said yes, left them there, and came back alone, the long way: down the coast to Florida, around the Gulf of Mexico, and across the desert.":
    "Llevaba unos días en casa cuando dos amigos le preguntaron si quería ir en auto hasta Maine, en la otra punta del país. Dijo que sí, los dejó allá y volvió sola, por el camino largo: bajó por la costa hasta Florida, dio la vuelta al Golfo de México y cruzó el desierto.",
  "She drove only by day. When somebody asked her name, she gave a different one.":
    "Solo conducía de día. Cuando alguien le preguntaba el nombre, daba otro.",

  // What they travelled in
  "A bus called Phydeaux": "Un autobús llamado Phydeaux",
  "Say it aloud: it’s Fido, a name for a dog. It was a joke about Greyhound, the company whose buses cross the whole country with a running dog on the side. This bus had been rebuilt inside, and people said it cost $125,000.":
    "Dilo en voz alta y en inglés: suena como Fido, un nombre de perro. Era un chiste sobre Greyhound, la empresa de autobuses que cruza todo el país con un galgo que corre pintado al costado. Este lo habían reconstruido por dentro, y se decía que costaba 125 000 dólares.",
  "Dylan went in front in a red Cadillac with the roof down. Most of the people on the bus didn’t know which town was next.":
    "Dylan iba adelante en un Cadillac rojo sin capota. Casi nadie en el autobús sabía cuál era el próximo pueblo.",
  "We don’t know": "No lo sabemos",
  "Thirty cities in forty-five days, and nobody seems to have written down what they travelled in. The bus on our map is a guess. It’s how most bands did it.":
    "Treinta ciudades en cuarenta y cinco días, y parece que nadie anotó en qué viajaban. El autobús de nuestro mapa es una suposición. Así iban casi todas las bandas.",
  "The one in the picture is real, but it was for other people.": "El de la foto es de verdad, pero llevaba a otra gente.",
  "A white car called Bluebird": "Un auto blanco llamado Bluebird (pájaro azul)",
  "It was a Mercedes 280SE. She bought it in 1969 with her first royalties, the money that comes in when people buy your songs.":
    "Era un Mercedes 280SE. Lo compró en 1969 con sus primeras regalías, el dinero que llega cuando la gente compra tus canciones.",
  "It was a car that everybody looked at, and she had no driving licence. So she stayed behind the trucks. Truck drivers have signals for when the police are near.":
    "Era un auto que todos miraban, y ella no tenía licencia de conducir. Por eso iba detrás de los camiones: los camioneros tienen señales para avisar que la policía está cerca.",
  "When people asked how she came to have such a car, she was driving it across the country for somebody else.":
    "Cuando le preguntaban de dónde había sacado un auto así, decía que lo llevaba a la otra punta del país por encargo.",
  "A long white Mercedes with four round headlights and a star on the bonnet, parked on a brick drive":
    "Un Mercedes blanco y largo, con cuatro faros redondos y una estrella sobre el capó, estacionado en una entrada de ladrillo",
  "A white Mercedes 280SE from 1971. She bought hers in 1969.": "Un Mercedes 280SE blanco, de 1971. Ella compró el suyo en 1969.",
  "A very long dark red convertible with its roof down, on the grass at a car show":
    "Un descapotable rojo oscuro larguísimo, sin capota, sobre el pasto en una exposición de autos",
  "A Cadillac Eldorado from 1975, the same kind as Dylan’s.": "Un Cadillac Eldorado de 1975, del mismo tipo que el de Dylan.",
  "A shop window with the word Greyhound and a drawing of a running dog. A small poodle with a red ribbon is sitting under it":
    "Una vitrina con la palabra Greyhound y el dibujo de un perro que corre. Debajo hay sentado un caniche pequeño con una cinta roja",
  "A Greyhound office in Northern California, in May 1972. Two dogs, and only one of them is working.":
    "Una oficina de Greyhound en el norte de California, en mayo de 1972. Hay dos perros, y solo uno está trabajando.",
  "An old Greyhound bus with a sign that says Charter, beside a station, with people waiting to get on":
    "Un viejo autobús de Greyhound con un cartel que dice Charter (alquilado), junto a una estación, con gente que espera para subir",
  "A hired Greyhound in Fort Worth, Texas, in June 1974.": "Un autobús de Greyhound alquilado, en Fort Worth, Texas, en junio de 1974.",

  // The photos of the halls
  "Bob Dylan in a hat playing a guitar, and the poet Allen Ginsberg leaning over to sing with him, sitting against a wall":
    "Bob Dylan, con sombrero, toca la guitarra, y el poeta Allen Ginsberg se inclina para cantar con él, sentados contra una pared",
  "Bob Dylan and the poet Allen Ginsberg on November 2, 1975. Joni arrived eleven days later.":
    "Bob Dylan y el poeta Allen Ginsberg el 2 de noviembre de 1975. Joni llegó once días después.",
  "A man in a blue shirt on a dark stage, bent back, holding up a yellow electric guitar":
    "Un hombre de camisa azul en un escenario oscuro, echado hacia atrás, levanta una guitarra eléctrica amarilla",
  "The same hall about two years later. The man is Bruce Springsteen.": "La misma sala unos dos años después. El hombre es Bruce Springsteen.",
  "Wide white waterfalls under a pink evening sky, with a few towers behind the trees, one of them in coloured lights":
    "Unas cataratas anchas y blancas bajo un cielo rosado de atardecer, con algunas torres detrás de los árboles, una con luces de colores",
  "The falls on an evening in June 2012. The tower with the coloured lights is the casino.":
    "Las cataratas, un atardecer de junio de 2012. La torre de las luces de colores es el casino.",
  "A high arched window in a frame of carved dark marble, over the doors of a theatre":
    "Una ventana alta en arco, con un marco de mármol oscuro tallado, sobre las puertas de un teatro",
  "The front of the Music Hall, on Tremont Street in Boston, in 2009.": "El frente del Music Hall, en Tremont Street, Boston, en 2009.",
  "A plain brick building at night, in orange light, with the words Augusta Civic Center on it":
    "Un edificio sencillo de ladrillo, de noche, con luz naranja y las palabras Augusta Civic Center",
  "The Civic Center at eleven at night, in September 2006.": "El Civic Center a las once de la noche, en septiembre de 2006.",
  "A long white building with a roof shaped like a wide letter V, seen from above, with market tents in front":
    "Un edificio blanco y largo con el techo en forma de una V muy abierta, visto desde arriba, con puestos de feria delante",
  "The Bangor Auditorium, with its wings out, in August 2007.": "El Bangor Auditorium, con las alas abiertas, en agosto de 2007.",
  "Hockey players in blue and white on the ice of an old arena, with a scoreboard hanging over them":
    "Jugadores de hockey de azul y blanco sobre el hielo de un estadio antiguo, con un marcador colgado encima",
  "The Quebec Nordiques warm up at the Colisée, in 1986.": "Los Quebec Nordiques calientan antes de un partido en el Colisée, en 1986.",
  "An empty ice hockey arena under yellow light, with rows of red and yellow seats and flags under the roof":
    "Un estadio de hockey sobre hielo vacío, con luz amarilla, filas de asientos rojos y amarillos y banderas bajo el techo",
  "Maple Leaf Gardens, with nobody in it, some time before 2008.": "El Maple Leaf Gardens sin nadie, en algún momento antes de 2008.",
  "Rubin Carter, an older man in a hat, glasses and a dark suit, speaking at a wooden stand":
    "Rubin Carter, un hombre mayor con sombrero, anteojos y traje oscuro, habla desde un atril de madera",
  "Rubin Carter many years later, giving a talk in Boston. A judge had set him free in 1985.":
    "Rubin Carter muchos años después, en una charla en Boston. Un juez lo había puesto en libertad en 1985.",
  "Rows of red seats in a big theatre, seen from the top, with a small lit stage far below":
    "Filas de asientos rojos en un teatro grande, vistas desde arriba, con un pequeño escenario iluminado muy abajo",
  "The view from the cheap seats at Northrop, in 2014.": "La vista desde los asientos baratos del Northrop, en 2014.",
  "A big round brick building with pale stone columns and a red tiled roof, under dark clouds":
    "Un edificio grande y redondo de ladrillo, con columnas de piedra clara y techo de tejas rojas, bajo unas nubes oscuras",
  "The Hall of Music at Purdue University, in 2009.": "El Hall of Music de la Universidad Purdue, en 2009.",
  "A round white arena with a flat dome, and an empty car park in front":
    "Un estadio redondo y blanco con una cúpula baja, y un estacionamiento vacío delante",
  "The Mid-South Coliseum in 2008, two years after it closed.": "El Mid-South Coliseum en 2008, dos años después de cerrar.",
  "Black and white photo of a stone building with tall windows and four pointed arches":
    "Foto en blanco y negro de un edificio de piedra con ventanas altas y cuatro arcos en punta",
  "The hall in 1952, in the university yearbook.": "La sala en 1952, en el anuario de la universidad.",
  "A tall pale building with a sign over the door that says Wang Theatre":
    "Un edificio alto y claro con un cartel sobre la puerta que dice Wang Theatre",
  "The Music Hall, with its new name, in 2009.": "El Music Hall, con su nuevo nombre, en 2009.",
  "An empty arena with thousands of red seats around a green field": "Un estadio vacío, con miles de asientos rojos alrededor de una cancha verde",
  "Cole Field House in 2007.": "El Cole Field House en 2007.",
  "Black and white photo of a huge steel building half taken apart, with a sign that says The Coliseum":
    "Foto en blanco y negro de un enorme edificio de acero a medio desarmar, con un cartel que dice The Coliseum",
  "The Coliseum, half taken apart before the explosion of January 2007.": "El Coliseum, a medio desarmar antes de la explosión de enero de 2007.",
  "A wide round white arena with red walls, under a cloudy sky, with a small fair beside it":
    "Un estadio blanco, ancho y redondo, con paredes rojas, bajo un cielo nublado, con una pequeña feria al lado",
  "The Coliseum in Madison, in May 2015.": "El Coliseum de Madison, en mayo de 2015.",
  "A low round building with a grey dome, behind trees at an empty crossroads":
    "Un edificio bajo y redondo con una cúpula gris, detrás de unos árboles, en un cruce de calles vacío",
  "The arena in Fort Worth, in February 2016.": "El estadio de Fort Worth, en febrero de 2016.",
  "The gold letters Madison Square Garden over a lit entrance between tall concrete columns":
    "Las letras doradas de Madison Square Garden sobre una entrada iluminada, entre columnas altas de cemento",
  "The way in, in 2009.": "La entrada, en 2009.",

  // The halls
  "The Colisée": "El Colisée",
  "The Forum": "El Forum",
  "Correctional Institution for Women": "Correctional Institution for Women, una cárcel de mujeres",
  "The Music Hall": "El Music Hall",
  "War Memorial Coliseum, two shows": "War Memorial Coliseum, dos conciertos",
  "It was three years old, and it held eleven thousand people. So much for the small halls. In 2007 the city blew it up, and a crowd came to watch that too.":
    "Tenía tres años, y entraban once mil personas. Adiós a las salas pequeñas. En 2007 la ciudad lo hizo volar en pedazos, y también para eso vino gente a mirar.",
  "Ten thousand seats under a round roof, not quite two years old. The architect was thinking of the rainbows over the falls. People in the town thought it looked like an army hut. It closed in 2002 and became a casino.":
    "Diez mil asientos bajo un techo redondo, de no más de dos años. El arquitecto pensaba en los arcoíris de las cataratas. A la gente del pueblo le parecía un galpón del ejército. Cerró en 2002 y se convirtió en casino.",
  "The Music Hall is the grand one: a palace from 1925, with more than three thousand six hundred seats. She’ll be back in February.":
    "El Music Hall es el elegante: un palacio de 1925, con más de tres mil seiscientos asientos. Joni volverá en febrero.",
  "Two years old, and not pretty. Elvis Presley sang here in May 1977, less than three months before he died.":
    "Tenía dos años, y no era bonito. Elvis Presley cantó aquí en mayo de 1977, menos de tres meses antes de morir.",
  "Its roof looked like two wings, and outside there was a giant statue of a lumberjack. It was knocked down in 2013.":
    "El techo parecía dos alas, y afuera había una estatua gigante de un leñador. Lo demolieron en 2013.",
  "An ice hockey palace from 1949, with ten thousand seats. It closed in 2015, and it’s due to be knocked down in 2027.":
    "Un palacio del hockey sobre hielo de 1949, con diez mil asientos. Cerró en 2015, y está previsto demolerlo en 2027.",
  "People here call it a cathedral of hockey. The Toronto Maple Leafs played in it from 1931 to 1999. There is a supermarket inside now.":
    "Aquí lo llaman una catedral del hockey. Los Toronto Maple Leafs jugaron en él de 1931 a 1999. Ahora adentro hay un supermercado.",
  "The other cathedral. It was built in 159 days, in 1924. Now it’s a cinema.":
    "La otra catedral. La construyeron en 159 días, en 1924. Ahora es un cine.",
  "It opened in 1913, on a farm of four hundred acres. It was a prison for women, but not only for women that winter.":
    "Abrió en 1913, en una granja de unas 160 hectáreas. Era una cárcel de mujeres, pero ese invierno no había solo mujeres.",
  "A round arena on top of a railway station. The trains still leave from underneath.":
    "Un estadio redondo encima de una estación de trenes. Los trenes todavía salen de abajo.",
  "A university hall from 1929. The students helped to pay for it: about eighty dollars each, which was a lot of money then.":
    "Una sala universitaria de 1929. Los estudiantes ayudaron a pagarla: unos ochenta dólares cada uno, que en esa época era mucho dinero.",
  "It has 6,005 seats. That’s forty-five more than Radio City Music Hall in New York, and somebody has counted.":
    "Tiene 6005 asientos. Son cuarenta y cinco más que el Radio City Music Hall de Nueva York, y alguien los ha contado.",
  "It opened in 1959. The city has a newer concert hall in the same place now. We found no free picture of the old one.":
    "Abrió en 1959. Hoy la ciudad tiene en ese mismo lugar una sala de conciertos más nueva. De la antigua no encontramos ninguna foto libre de derechos.",
  "When it opened in 1964 it was the first big hall in Memphis where black and white people weren’t kept apart. The Beatles played here in 1966. It has been closed since 2006.":
    "Cuando abrió, en 1964, fue la primera sala grande de Memphis donde no separaban a la gente negra de la blanca. The Beatles tocaron aquí en 1966. Está cerrada desde 2006.",
  "From outside you might think it’s a church. It’s for basketball, and in this town that is nearly the same thing.":
    "Desde afuera podrías pensar que es una iglesia. Es para jugar al básquetbol, y en esta ciudad eso es casi lo mismo.",
  "The university’s basketball team had played here since 1954. Four days after Joni it played its last game in the place, and won. We found no free picture.":
    "El equipo de básquetbol de la universidad jugaba aquí desde 1954. Cuatro días después de Joni jugó su último partido en el lugar, y ganó. No encontramos ninguna foto libre de derechos.",
  "It opened as the Metropolitan Theatre, and today it’s the Wang Theatre. In between, it was simply where you went to hear music.":
    "Abrió como Metropolitan Theatre, y hoy es el Wang Theatre. En el medio fue, simplemente, el lugar adonde ibas a oír música.",
  "Nearly fifteen thousand seats, and less than one song. The university’s football team trains in it now.":
    "Casi quince mil asientos, y menos de una canción. Ahora entrena aquí el equipo de fútbol americano de la universidad.",
  "Eleven thousand seats, and it lasted thirty-five years. This is how it ended.": "Once mil asientos, y duró treinta y cinco años. Así terminó.",
  "The hall is still there. These days you can’t be so sure of the ice.": "La sala todavía está. Con el hielo ya no se puede estar tan seguro.",
  "An arena like a flying saucer in the middle of the city. Fort Worth said goodbye to it in September 2026, and the plan is to knock it down in 2027.":
    "Un estadio que parece un platillo volador en medio de la ciudad. Fort Worth se despidió de él en septiembre de 2026, y el plan es demolerlo en 2027.",

  // The photos of the stops
  "An old engraving of two small towns on both sides of a river with sailing boats, seen from the air":
    "Un grabado antiguo de dos pueblos a los dos lados de un río con barcos de vela, vistos desde el aire",
  "Newcastle and Damariscotta in 1878. The inn is on the Newcastle side of the river.":
    "Newcastle y Damariscotta en 1878. La posada está del lado de Newcastle.",
  "A restaurant with four white columns called the Camellia Grill, with a pale Mercedes parked in front":
    "Un restaurante con cuatro columnas blancas, el Camellia Grill, con un Mercedes de color claro estacionado delante",
  "The Camellia Grill, New Orleans, around the beginning of 1976. The pale Mercedes isn’t hers, as far as we know.":
    "El Camellia Grill, en Nueva Orleans, hacia principios de 1976. El Mercedes claro no es el de ella, que sepamos.",
  "An oak at Point Clear, in 2004. The water behind it is Mobile Bay.": "Un roble en Point Clear, en 2004. El agua de atrás es la bahía de Mobile.",
  "An enormous old oak on a lawn, with a pale bay behind it": "Un roble viejo y enorme en un jardín, con una bahía clara detrás",
  "A colour postcard of a motel with red roofs beside a canal, with the sea and a long pier behind":
    "Una postal en colores de un motel de techos rojos junto a un canal, con el mar y un muelle largo detrás",
  "Three drawings side by side. Joni arrives at night with a suitcase and a guitar, and people wave to her from a tour bus. She sings on a stage that has turned to cracked ice, with a drummer behind her. A white car drives alone through the desert":
    "Tres dibujos, uno al lado del otro. Joni llega de noche con una valija y una guitarra, y la saludan desde un micro de gira. Canta en un escenario convertido en hielo rajado, con un baterista detrás. Un auto blanco va solo por el desierto",
  "A circus, a winter, and the long way home.": "Un circo, un invierno y el camino largo a casa.",
  "A motel postcard from Miami Beach, 1976. Nobody knows which ones she slept in.":
    "Postal de un motel de Miami Beach, 1976. Nadie sabe en cuáles durmió ella.",
  "A castle-like hotel on a snowy hill above a river full of broken ice":
    "Un hotel que parece un castillo, en una colina nevada sobre un río lleno de hielo roto",
  "Quebec City and its river in winter.": "La ciudad de Quebec y su río en invierno.",
  "A big modern building with flags on a corner, and brown American cars driving past":
    "Un edificio grande y moderno con banderas, en una esquina, y unos autos estadounidenses marrones que pasan",
  "The Montreal Forum in 1976, a few months after she sang there.": "El Forum de Montreal en 1976, unos meses después de que ella cantara ahí.",
  "A wide river between green banks, with a white waterfall on the far side and a bridge":
    "Un río ancho entre orillas verdes, con una catarata blanca del otro lado y un puente",
  "The American side of Niagara Falls in June 1979.": "El lado estadounidense de las cataratas del Niágara, en junio de 1979.",

  // Rolling Thunder, stop by stop
  "New Haven, Connecticut": "New Haven, Connecticut",
  "She comes to sing at one show. Dylan’s tour is two weeks old, and it looks like more fun than her own life.":
    "Viene a cantar en un concierto. La gira de Dylan lleva dos semanas, y parece más divertida que su propia vida.",
  "She said later that it was like running away from home to join the circus.": "Después dijo que fue como escaparse de casa para irse con el circo.",
  "Niagara Falls, New York": "Niagara Falls, Nueva York",
  "Two shows in one day, in the town with the waterfall. She came for one. She has now played three.":
    "Dos conciertos en un día, en el pueblo de las cataratas. Ella venía por uno. Ya lleva tres.",
  "A reporter was there for both. In the afternoon, he wrote, the musicians had just got out of bed, and they said good morning. By the evening all the men were wearing eye make-up, and Dylan had white triangles on his cheeks. Joni was the surprise guest, in a work shirt and a beret. The place went wild, and she sang them two new songs.":
    "Un periodista vio los dos. Por la tarde, escribió, los músicos acababan de levantarse, y saludaron con un “buenos días”. Por la noche todos los hombres llevaban los ojos maquillados, y Dylan tenía triángulos blancos en las mejillas. Joni era la invitada sorpresa, con una camisa de trabajo y una boina. El público enloqueció, y ella les cantó dos canciones nuevas.",
  "Boston, and around it": "Boston y alrededores",
  "Three towns in three days: a theatre in Cambridge, two shows at the Music Hall in Boston, and a university gym in Waltham.":
    "Tres ciudades en tres días: un teatro en Cambridge, dos conciertos en el Music Hall de Boston y un gimnasio universitario en Waltham.",
  "When she came back to Boston in February, she told the audience that a new song had just been coming to her as she passed through. It was about a coyote.":
    "Cuando volvió a Boston en febrero, le contó al público que, al pasar por ahí la otra vez, se le estaba ocurriendo una canción nueva. Trataba de un coyote.",
  "Augusta, Maine": "Augusta, Maine",
  "“Coyote” is sung in public for the first time. It has two verses, and she tells the crowd that it was written yesterday.":
    "“Coyote” se canta en público por primera vez. Tiene dos estrofas, y ella le dice a la gente que la escribió ayer.",
  "It’s about Sam Shepard, who is on this tour to write a film, and who has a wife in California.":
    "Trata de Sam Shepard, que está en esta gira para escribir una película, y que tiene una esposa en California.",
  "Bangor, Maine": "Bangor, Maine",
  "Today is Thanksgiving, when Americans go home to their families and eat too much. The tour plays a concert in Bangor.":
    "Hoy es el Día de Acción de Gracias, cuando los estadounidenses vuelven a casa con la familia y comen demasiado. La gira da un concierto en Bangor.",
  "Quebec City": "Ciudad de Quebec",
  "They cross into Canada. It’s Joni’s country, but not her part of it. She comes from the flat middle, more than two thousand kilometres to the west.":
    "Cruzan a Canadá. Es el país de Joni, pero no su parte del país. Ella es del medio, donde todo es plano, a más de dos mil kilómetros hacia el oeste.",
  "Toronto, Ontario": "Toronto, Ontario",
  "The coyote gets a third verse on the first night, and some corrections on the second. She tells the audience that there’s one more verse to come.":
    "La primera noche el coyote consigue una tercera estrofa, y la segunda noche, algunas correcciones. Ella le cuenta al público que todavía falta una estrofa.",
  "There is a film of her singing it on this tour at Gordon Lightfoot’s house, with Dylan next to her on guitar, in a fur hat.":
    "Hay una filmación de esta gira en la que la canta en la casa de Gordon Lightfoot, un cantautor canadiense, con Dylan al lado en la guitarra y con gorro de piel.",
  "Montreal, Quebec": "Montreal, Quebec",
  "The fourth verse was written last night. She sings all of it, and something else has changed. In the second verse, “you” has turned into “he.”":
    "La cuarta estrofa la escribió anoche. Hoy canta la canción entera, y algo más ha cambiado: en la segunda estrofa, donde decía “tú” ahora dice “él”.",
  "She isn’t talking to him any more. She’s talking to us.": "Ya no le habla a él. Nos habla a nosotros.",
  "Clinton, New Jersey": "Clinton, Nueva Jersey",
  "The day before the big finish, the tour plays inside a prison. Rubin “Hurricane” Carter is locked up here. He’s a boxer, and Dylan has written a song to tell the world that he didn’t kill anybody.":
    "El día antes del gran final, la gira toca dentro de una cárcel. Aquí está preso Rubin “Hurricane” (huracán) Carter. Es boxeador, y Dylan ha escrito una canción para contarle al mundo que él no mató a nadie.",
  "Joni sings one song, “Coyote.” In it she calls herself a prisoner, of the white lines on the road. Tonight she sings it to people who can’t go home afterwards.":
    "Joni canta una sola canción, “Coyote”. En ella se llama a sí misma prisionera de las líneas blancas de la carretera. Esta noche se la canta a personas que después no pueden irse a casa.",
  "New York City": "Ciudad de Nueva York",
  "Madison Square Garden, and fourteen thousand people. The concert is for Rubin Carter, who is still in his cell in New Jersey. It’s called the Night of the Hurricane.":
    "El Madison Square Garden, y catorce mil personas. El concierto es para Rubin Carter, que sigue en su celda de Nueva Jersey. Se llama la Noche del Huracán.",
  "Joni introduces “Coyote” as a new song that just kept growing along the bus routes of the tour. Then the circus is over, and everybody goes home.":
    "Joni presenta “Coyote” como una canción nueva que no dejaba de crecer por las rutas de autobús de la gira. Después el circo se acaba, y todos se van a casa.",

  // The tour with Guerin, stop by stop
  "Minneapolis, Minnesota": "Minneapolis, Minnesota",
  "The first night, at the university. The band is the L.A. Express, five jazz musicians who also open the concert by themselves. The one at the drums is John Guerin.":
    "La primera noche, en la universidad. La banda es L.A. Express, cinco músicos de jazz que además abren el concierto ellos solos. El de la batería es John Guerin.",
  "“Coyote” is in the show on this tour. She tells people that it came to her on the last one.":
    "“Coyote” forma parte del concierto en esta gira. Ella cuenta que se le ocurrió en la anterior.",
  "West Lafayette, Indiana": "West Lafayette, Indiana",
  "Neil Young turns up as a surprise. By the end of the year he’ll be on her record too, playing the harmonica on “Furry Sings the Blues.”":
    "Neil Young aparece por sorpresa. Antes de que termine el año estará también en el disco, tocando la armónica en “Furry Sings the Blues” (Furry canta blues).",
  "Austin, Texas": "Austin, Texas",
  "Now it’s Bob Dylan who turns up. She sings “Both Sides Now” by herself while he plays guitar and taps his foot.":
    "Ahora el que aparece es Bob Dylan. Ella canta “Both Sides Now” sola, mientras él toca la guitarra y lleva el ritmo con el pie.",
  "In the next song, “Girl from the North Country,” he waits until halfway before he opens his mouth. The crowd would have cheered for a cough.":
    "En la canción siguiente, “Girl from the North Country”, él espera hasta la mitad para abrir la boca. El público habría aplaudido hasta una tos.",
  "Memphis, Tennessee": "Memphis, Tennessee",
  "The day after the concert she goes to see Furry Lewis, an old bluesman who lives near Beale Street. She brings a bottle of whiskey and a carton of cigarettes.":
    "Al día siguiente del concierto va a ver a Furry Lewis, un viejo músico de blues que vive cerca de Beale Street. Lleva una botella de whisky y un cartón de cigarrillos.",
  "He plays for her, in bed. He also tells her that he doesn’t like her. She puts it in the song.":
    "Él toca para ella, en la cama. También le dice que no le cae bien. Ella lo pone en la canción.",
  "Durham, North Carolina": "Durham, Carolina del Norte",
  "At Duke University she plays a new song called “Traveling.” It’s about leaving a man, and the man is in the band. In a few months it will have another name: “Hejira.”":
    "En la Universidad Duke toca una canción nueva que se llama “Traveling” (viajando). Trata de dejar a un hombre, y el hombre está en la banda. Dentro de unos meses tendrá otro nombre: “Hejira”.",
  "Cincinnati, Ohio": "Cincinnati, Ohio",
  "John Guerin explains to the local newspaper how he and Joni can work together. They never compete, he says. “Otherwise no two people could stand each other.”":
    "John Guerin le explica al diario local cómo hacen él y Joni para trabajar juntos. Nunca compiten, dice. “Si no, no hay dos personas que se aguanten.”",
  "The article comes out on February 19. The tour has ten days left.": "El artículo sale el 19 de febrero. A la gira le quedan diez días.",
  "Boston, Massachusetts": "Boston, Massachusetts",
  "The Music Hall again. In November she was here with Dylan, and “Coyote” was only an idea. Now it’s finished, and she sings it together with another new song, “Don Juan’s Reckless Daughter.” That one, she says, is the sequel.":
    "El Music Hall otra vez. En noviembre estuvo aquí con Dylan, y “Coyote” era solo una idea. Ahora está terminada, y la canta junto con otra canción nueva, “Don Juan’s Reckless Daughter” (la hija temeraria de Don Juan). Esa, dice, es la continuación.",
  "College Park, Maryland": "College Park, Maryland",
  "She’s ill. She leaves the stage before the end of the first song, and the concert is cancelled.":
    "Está enferma. Deja el escenario antes de que termine la primera canción, y el concierto se cancela.",
  "The next day she’s singing again, in the same hall where she joined Dylan’s tour for one night. That was a little more than three months ago.":
    "Al día siguiente ya está cantando otra vez, en la misma sala donde se sumó por una noche a la gira de Dylan. De eso hace poco más de tres meses.",
  "Madison, Wisconsin": "Madison, Wisconsin",
  "The last concert. She and Guerin have had a fight too big to travel with, and everything after this is called off. Outside there’s an ice storm.":
    "El último concierto. Guerin y ella han tenido una pelea demasiado grande para seguir viaje, y se cancela todo lo que venía después. Afuera hay una tormenta de hielo.",
  "She buys a pair of men’s black skates and goes out on Lake Mendota in a fur cape. The wind gets into it and pushes her along like a sail. Joel Bernstein takes the pictures, and they end up in the record.":
    "Se compra unos patines negros de hombre y sale al lago Mendota con una capa de piel. El viento se mete en la capa y la empuja como a una vela. Joel Bernstein toma las fotos, y terminan en el disco.",

  // The drive home, stop by stop
  "Los Angeles, California": "Los Ángeles, California",
  "The idea came up on the beach, at Neil Young’s house. One friend, an Australian, wanted to fetch his little girl from her grandmother in Maine. The other was a flight attendant, along for the ride.":
    "La idea surgió en la playa, en la casa de Neil Young. Uno de los amigos, un australiano, quería ir a buscar a su hija pequeña, que estaba con la abuela en Maine. El otro era un asistente de vuelo, que iba por el paseo.",
  "Maine is about five thousand kilometres away. Joni has a white Mercedes and no driving licence. She says yes.":
    "Maine está a unos cinco mil kilómetros. Joni tiene un Mercedes blanco y ninguna licencia de conducir. Dice que sí.",
  "Somewhere in Ontario": "En algún lugar de Ontario",
  "The car breaks down, more than once. They make a detour through Canada. That’s all that anybody has told us: not why, or through which towns. This dot is a guess.":
    "El auto se rompe, más de una vez. Dan un rodeo por Canadá. Es todo lo que nos ha contado alguien: ni por qué, ni por qué pueblos. Este punto es una suposición.",
  "Easter was on April 18 that year. They stay at an inn with strict rules and a lot of old dolls, and for a short time Joni and the flight attendant are in love.":
    "Ese año el Domingo de Pascua fue el 18 de abril. Se quedan en una posada con reglas estrictas y muchas muñecas antiguas, y por poco tiempo Joni y el asistente de vuelo están enamorados.",
  "What happened about the little girl has never been told. Joni leaves both men here and turns south, alone.":
    "Qué pasó con la niña no se ha contado nunca. Joni deja aquí a los dos hombres y toma hacia el sur, sola.",
  "She takes the ferry to a shop on Staten Island, and comes back with a mandocello and an old guitar. On the way she sees a wedding dress in a window. She sees a fortune teller, too.":
    "Toma el ferry hasta una tienda de Staten Island, y vuelve con una mandocello, que es una mandolina grande y grave, y una guitarra antigua. En el camino ve un vestido de novia en una vitrina. También ve a una adivina.",
  "It becomes a long letter to Sharon Bell, a friend from when they were little girls.":
    "Todo eso se convierte en una larga carta a Sharon Bell, una amiga de cuando eran niñas.",
  "Tybee Island, near Savannah": "Tybee Island, cerca de Savannah",
  "The DeSoto Beach Motel is an old place by the sea where you can cook in your room. She fills it with vitamins and runs on the beach in the mornings. It takes her a couple of nights to write John Guerin a slow, funny, hopeful song.":
    "El DeSoto Beach Motel es un lugar viejo junto al mar, donde puedes cocinar en la habitación. Ella la llena de vitaminas y por las mañanas corre en la playa. En un par de noches le escribe a John Guerin una canción lenta, graciosa y con esperanza.",
  "Somewhere in Florida": "En algún lugar de Florida",
  "She puts on a red wig and dark glasses, and tells people that her name is Charlene Latimer.":
    "Se pone una peluca roja y lentes oscuros, y dice que se llama Charlene Latimer.",
  "The radio down here plays country music and hard rock, and most people wouldn’t know her anyway. She called it a relief.":
    "Aquí en la radio ponen música country y rock duro, y de todas formas casi nadie la reconocería. Ella dijo que era un alivio.",
  "Somewhere on the Gulf of Mexico": "En algún lugar del Golfo de México",
  "A beach town. She never says which one. She meets some people with no plans and not much food, and ends up cooking for all of them. You can hear about it in “Refuge of the Roads.”":
    "Un pueblo de playa. Nunca dice cuál. Conoce a unas personas sin planes y con poca comida, y termina cocinando para todos. Lo cuenta en “Refuge of the Roads” (el refugio de los caminos).",
  "Along this coast, she slept in lighthouses.": "En esta costa durmió en faros.",
  "Point Clear, Alabama": "Point Clear, Alabama",
  "She walks into the Grand Hotel in the red wig and asks for a room. The barman wants a name. “Joan Black,” she says. He isn’t convinced. He has seen that mouth before.":
    "Entra en el Grand Hotel con la peluca roja y pide una habitación. El barman quiere un nombre. “Joan Black”, dice ella. Él no le cree. Esa boca ya la ha visto antes.",
  "New Orleans, Louisiana": "Nueva Orleans, Luisiana",
  "She wears her wigs here too. It’s one of the few cities in the country where that wouldn’t make anybody turn round.":
    "Aquí también usa sus pelucas. Es una de las pocas ciudades del país donde nadie se daría vuelta a mirarlas.",
  "Fort Worth, Texas": "Fort Worth, Texas",
  "The only exact dates of the whole spring. Dylan’s tour is on the road again. On May 15 Joni sings with them at a state school for boys in Gatesville, and on May 16 at a concert here.":
    "Las únicas fechas exactas de toda la primavera. La gira de Dylan está otra vez en la carretera. El 15 de mayo Joni canta con ellos en un reformatorio de varones en Gatesville, y el 16 de mayo en un concierto aquí.",
  "We don’t know if she came in the Mercedes. But Texas is on the way home.": "No sabemos si vino en el Mercedes. Pero Texas queda de camino a casa.",
  "She’s taken to see Chögyam Trungpa, a Buddhist teacher, and she has decided not to like him. They argue. She walks out, and for three days the voice in her head that says “I” is gone.":
    "La llevan a ver a Chögyam Trungpa, un maestro budista, y ella ya ha decidido que no le va a gustar. Discuten. Ella sale de ahí, y durante tres días desaparece la voz de su cabeza que dice “yo”.",
  "She has told this in two ways. In one, it happens on the way home. In the other it’s just before Easter, when she was still driving east.":
    "Lo ha contado de dos maneras. En una, pasa en el camino de vuelta. En la otra es justo antes de Pascua, cuando todavía iba hacia el este.",
  "The desert, Arizona": "El desierto, Arizona",
  "She looks up from the road. Six jets are leaving six white lines across the sky, like the strings of her guitar. They make her think of Amelia Earhart, who also travelled a long way by herself.":
    "Levanta la vista de la carretera. Seis aviones dejan seis líneas blancas en el cielo, como las cuerdas de su guitarra. La hacen pensar en Amelia Earhart, que también viajó muy lejos sola.",
  "Los Angeles, again": "Los Ángeles, otra vez",
  "She goes straight into the studio, and calls John Guerin to play the drums.":
    "Se va directo al estudio, y llama a John Guerin para que toque la batería.",
  "One of the nine songs isn’t on any of these roads. “Black Crow” is about leaving her other house, on the coast of British Columbia: a ferry, a car, a seaplane, a taxi, a train.":
    "Una de las nueve canciones no está en ninguno de estos caminos. “Black Crow” (cuervo negro) trata de salir de su otra casa, en la costa de Columbia Británica: un ferry, un auto, un hidroavión, un taxi, un tren.",

  // The songs each journey left
  "Twenty-five days and only one song, but it kept growing from town to town.":
    "Veinticinco días y una sola canción, pero no paró de crecer de pueblo en pueblo.",
  "Two verses in Maine, a third in Toronto, the last one in Montreal.": "Dos estrofas en Maine, la tercera en Toronto, la última en Montreal.",
  "It isn’t a straight line. “Blue Motel Room” is about the drummer on this tour, but she wrote it months later, by herself, in Georgia.":
    "No es una línea recta. “Blue Motel Room” (habitación azul de motel) habla del baterista de esta gira, pero la escribió meses después, ella sola, en Georgia.",
  "It began with a visit to an old man in his bedroom.": "Empezó con una visita a un anciano en su dormitorio.",
  "She was already singing it here, under another name.": "Ya la cantaba aquí, con otro nombre.",
  "Most of the record comes from this drive, but not in the order of the record. “Black Crow” isn’t on the road at all: it’s about leaving her house in British Columbia.":
    "Casi todo el disco sale de este viaje, pero no en el orden del disco. “Black Crow” (cuervo negro) no está en esta carretera: trata de salir de su casa de Columbia Británica. Y un aviso para quien vive en el sur: aquí la primavera va de marzo a junio.",
  "The flight attendant with the skateboard.": "El asistente de vuelo de la patineta.",
  "A ferry, a mandolin and a wedding dress.": "Un ferry, una mandolina y un vestido de novia.",
  "A letter to the drummer from a motel by the sea.": "Una carta al baterista, desde un motel junto al mar.",
  "It starts with the teacher, and then tells the whole road.": "Empieza con el maestro, y después cuenta todo el camino.",
  "Six white lines in the sky.": "Seis líneas blancas en el cielo.",
  "The one from somewhere else.": "La que viene de otro lado.",

  // When
  "Spring 1976": "Primavera de 1976",
  "Just after Easter 1976": "Justo después de la Pascua de 1976",
  "Spring or summer 1976": "Primavera o verano de 1976",
};

export const sayMap = makeSay(MAP_TEXTS, ["title", "how", "description", "dateRange"]);
