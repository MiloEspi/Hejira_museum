import { makeSay } from "../say";
import { TEXTS } from "./texts";

/** What is written the same way in Spanish */
const THE_SAME = [
  "Sam Shepard", "1943 – 2017", "Amelia Earhart", "Furry Lewis", "Jaco Pastorius", "1951 – 1987", "Sharon Bell",
  "John Guerin", "1939 – 2004", "Chögyam Trungpa", "1939 – 1987",
];

/** The page after the last song, by its English text */
export const EPILOGUE_TEXTS: Record<string, string> = {
  ...TEXTS,
  ...Object.fromEntries(THE_SAME.map((name) => [name, name])),

  // The photos
  "Two trucks, small, on an empty desert highway under an enormous dark sky":
    "Dos camiones, pequeños, en una carretera vacía del desierto, bajo un cielo enorme y oscuro",
  "Interstate 40 in Arizona, in 2007.": "La carretera interestatal 40 en Arizona, en 2007.",
  "The brick gatehouse of A&M Studios, with yellow cars going past": "La entrada de ladrillo de A&M Studios, con unos autos amarillos que pasan",
  "The gate of A&M Studios, in 1988. She drove in here with the songs.": "La entrada de A&M Studios, en 1988. Por aquí entró ella con las canciones.",
  "A crowded stage in black and white: singers around the microphones, Bob Dylan in a white hat, and drummers behind them":
    "Un escenario lleno de gente, en blanco y negro: cantantes alrededor de los micrófonos, Bob Dylan con sombrero blanco y, detrás, los bateristas",
  "The last song of The Last Waltz, November 25, 1976. Dylan has the white hat, and Ringo Starr is at the back. Joni is up there too, hidden behind the others.":
    "La última canción de The Last Waltz (el último vals), el 25 de noviembre de 1976. El del sombrero blanco es Dylan, y Ringo Starr está al fondo. Joni también está, tapada por los demás.",
  "Sam Shepard in 2004, thirteen years before the end.": "Sam Shepard en 2004, trece años antes del final.",
  "A stone plaque that says Earhart Light 1937, with red paint peeling off around it":
    "Una placa de piedra que dice Earhart Light 1937, rodeada de pintura roja que se descascara",
  "The Earhart Light on Howland Island, in 2018. The red paint is coming off.":
    "El faro Earhart, en la isla Howland, en 2018. La pintura roja se está cayendo.",
  "A blue metal sign with the title Furry Lewis, beside a path in a small town":
    "Un cartel azul de metal con el título Furry Lewis, junto a un camino, en un pueblo pequeño",
  "Greenwood, Mississippi, the town where he was born.": "Greenwood, Mississippi, el pueblo donde nació.",
  "Jaco Pastorius in a round cap, playing bass at a microphone, with a trumpet beside him":
    "Jaco Pastorius, con un gorro redondo, toca el bajo frente a un micrófono, con una trompeta al lado",
  "Jaco at the Lone Star, a club in New York, in 1986.": "Jaco en el Lone Star, un club de Nueva York, en 1986.",
  "A dark farmhouse and round grain bins on flat land, under a blue evening sky":
    "Una casa de campo oscura y unos silos redondos en tierra plana, bajo un cielo azul de atardecer",
  "Not Sharon’s farm. This one is near Gouverneur, in the same province.":
    "No es la granja de Sharon. Esta queda cerca de Gouverneur, en la misma provincia.",
  "John Guerin in April 1976, a few months before the recording.": "John Guerin en abril de 1976, unos meses antes de la grabación.",
  "A tall white tower with a gold top, in front of a dark forest, with flags on both sides":
    "Una torre blanca y alta con la punta dorada, delante de un bosque oscuro, con banderas a los dos lados",
  "The tower where his ashes are, in the mountains of Colorado, in 2004.": "La torre donde están sus cenizas, en las montañas de Colorado, en 2004.",
  "Joni Mitchell, with long white-blonde hair, smiling at somebody beside the camera":
    "Joni Mitchell, de pelo largo, rubio casi blanco, le sonríe a alguien al lado de la cámara",
  "Joni Mitchell in Washington, March 1, 2023. She was seventy-nine.":
    "Joni Mitchell en Washington, el 1 de marzo de 2023. Tenía setenta y nueve años.",
  "Joni Mitchell standing beside a piano in a long blue dress, one arm out, while a guitarist smiles at her":
    "Joni Mitchell de pie junto a un piano, con un vestido largo y azul y un brazo extendido, mientras un guitarrista le sonríe",
  "The same night, on her feet.": "La misma noche, de pie.",
  "Joni Mitchell sitting and laughing, with four younger women around her": "Joni Mitchell, sentada, se ríe, rodeada por cuatro mujeres más jóvenes",
  "The night before, with Jess Wolfe, Holly Laessig, Brandi Carlile and Sara Bareilles.":
    "La noche anterior, con Jess Wolfe, Holly Laessig, Brandi Carlile y Sara Bareilles.",

  // The drive home
  "The drive home": "El viaje a casa",
  "She came home to Los Angeles in a white Mercedes, {without a driving licence|no-licence}, and with most of a record in her head. She had made the songs up in the car and in motel rooms. That’s why there are {no piano songs} on Hejira. You can’t put a piano in a Mercedes.":
    "Volvió a su casa de Los Ángeles en un Mercedes blanco, {sin licencia de conducir|no-licence} y con casi todo un disco en la cabeza. Había compuesto las canciones en el auto y en habitaciones de motel. Por eso en Hejira {no hay canciones de piano}. En un Mercedes no entra un piano.",
  "The country was having a party that summer, because it was two hundred years old. In every town of the South there was some kind of festival. She drove through all that, on her own, writing about leaving.":
    "Ese verano el país estaba de fiesta, porque cumplía doscientos años. En cada pueblo del Sur había algún festival. Ella cruzó todo eso en su auto, sola, escribiendo sobre irse.",
  "Then she went to work at A&M Studios in Hollywood, in the buildings where {Charlie Chaplin} had made his films. The songs were already recorded when {Jaco Pastorius|jaco} came in with his bass. He played on four of them, and it’s hard now to believe that they ever existed without him.":
    "Después se puso a trabajar en A&M Studios, en Hollywood, en los edificios donde {Charlie Chaplin} había hecho sus películas. Las canciones ya estaban grabadas cuando llegó {Jaco Pastorius|jaco} con su bajo. Tocó en cuatro, y hoy cuesta creer que hayan existido alguna vez sin él.",

  // The record comes out
  "The record comes out": "Sale el disco",
  "Hejira was in the shops just before Thanksgiving. Even the date is not certain: some sources say {November 21}, and others say the 22nd. That Thursday she was in San Francisco, at The Last Waltz, the goodbye concert of The Band. She sang “Coyote.” She also sang about {Furry Lewis|furry}, with Neil Young on harmonica. Martin Scorsese was filming. He kept the coyote and left out Furry.":
    "Hejira llegó a las tiendas justo antes del Día de Acción de Gracias. Ni siquiera la fecha es segura: algunas fuentes dicen {21 de noviembre}, y otras, el 22. Ese jueves ella estaba en San Francisco, en The Last Waltz, el concierto de despedida de The Band. Cantó “Coyote”. También cantó sobre {Furry Lewis|furry}, con Neil Young en la armónica. Martin Scorsese filmaba. Se quedó con el coyote y dejó afuera a Furry.",
  "In about three weeks it was a {gold record}, half a million copies. It got to number thirteen in the United States and eleven in Britain. That sounds good, but {Court and Spark|court-and-spark} had been a number two. “Coyote” came out as a single and never reached the top hundred.":
    "En unas tres semanas ya era {disco de oro}: medio millón de copias. Llegó al puesto trece en Estados Unidos y al once en Gran Bretaña. Suena bien, pero {Court and Spark|court-and-spark} había llegado al número dos. “Coyote” salió como sencillo y nunca entró en los primeros cien.",
  "The critics heard different records. In the New York Times, John Rockwell said that {she had her gift back}, and that people would be discovering this one for years. In Los Angeles they said that she had missed. The Village Voice used 2,500 words to explain how she had failed. A newspaper in Minneapolis thought that it was powerful, and probably {too difficult for most people}.":
    "Cada crítico oyó un disco distinto. En el New York Times, John Rockwell dijo que {ella había recuperado su don}, y que la gente seguiría descubriendo este disco durante años. En Los Ángeles dijeron que había errado el tiro. The Village Voice usó 2500 palabras para explicar cómo había fracasado. A un diario de Minneapolis le pareció poderoso, y probablemente {demasiado difícil para casi todo el mundo}.",
  "And now": "Y ahora",
  "John Rockwell was right. There was no hit on it, so nobody ever got tired of it. In 2020 Rolling Stone put it at number 133 in its list of the five hundred greatest albums. In 2022 Pitchfork gave it {ten out of ten}, forty-six years late.":
    "John Rockwell tenía razón. El disco no tenía ningún éxito de radio, así que nadie se cansó nunca de él. En 2020 Rolling Stone lo puso en el puesto 133 de su lista de los quinientos mejores discos. En 2022 Pitchfork le puso {un diez sobre diez}, con cuarenta y seis años de retraso.",
  "In November 2026 it was fifty years old. Joni has never said that it’s her best. What she says is that other people could have written a lot of her songs, but {these could only have come from her}.":
    "En noviembre de 2026 cumplió cincuenta años. Joni nunca ha dicho que sea el mejor de los suyos. Lo que dice es que muchas de sus canciones las podría haber escrito otra persona, pero que {estas solo podían salir de ella}.",

  // Sam Shepard
  "One more book": "Un libro más",
  "He had ALS, a disease that slowly takes the muscles away. In 2016 he started a new book, and his hands couldn’t manage {the typewriter} any more. So he wrote with a pen. When he couldn’t hold the pen, he talked to a tape recorder, and his sisters and his daughter typed what he said. When the machine was too much as well, he just talked.":
    "Tenía ELA, una enfermedad que poco a poco va quitando los músculos. En 2016 empezó un libro nuevo, y sus manos ya no podían con {la máquina de escribir}. Así que escribió con un bolígrafo. Cuando no pudo sostener el bolígrafo, le habló a una grabadora, y sus hermanas y su hija pasaron a máquina lo que decía. Cuando la grabadora también fue demasiado, simplemente habló.",
  "Patti Smith helped him to edit it. In 1971 he had run away from a play that they were in together. This time he stayed until the last page, and checked it {a few days before he died}. It’s called Spy of the First Person.":
    "Patti Smith lo ayudó a corregirlo. En 1971 él se había escapado de una obra de teatro en la que actuaban los dos. Esta vez se quedó hasta la última página, y la revisó {unos días antes de morir}. Se llama Spy of the First Person (espía de la primera persona).",

  // Amelia Earhart
  "1897 – declared dead 1939": "1897 – declarada muerta en 1939",
  "The light that works by day": "La luz que funciona de día",
  "They are still looking. In October 2026 an expedition went to an island called Nikumaroro, because something in a satellite picture looked like her plane. It was {probably some trees}. The team still believes that she landed there.":
    "Todavía la buscan. En octubre de 2026 una expedición fue a una isla llamada Nikumaroro, porque algo en una imagen de satélite parecía su avión. {Probablemente eran árboles}. El equipo sigue creyendo que aterrizó allí.",
  "On Howland Island, the dot in the Pacific that she was trying to find, there is a stone tower with her name: the Earhart Light. It’s a landmark for ships, painted so that they can see it in the sunshine. So it’s a light that {only works by day}. It was bombed in the war, and repaired. Nobody lives there now except the birds.":
    "En la isla Howland, el punto del Pacífico que ella intentaba encontrar, hay una torre de piedra con su nombre: Earhart Light, la luz de Earhart. Es una señal para los barcos, pintada para que la vean con el sol. O sea que es una luz que {solo funciona de día}. La bombardearon en la guerra, y la repararon. Hoy no vive nadie allí, salvo los pájaros.",

  // Furry Lewis
  "About 1893 – 1981": "Hacia 1893 – 1981",
  "His name, twice": "Su nombre, dos veces",
  "In August 1981 there was a fire in his apartment. He died a month later, in hospital, and his guitar was {in the pawnshop} again. About two hundred people came to say goodbye, and somebody played his records.":
    "En agosto de 1981 hubo un incendio en su apartamento. Murió un mes después, en el hospital, y su guitarra estaba otra vez {en la casa de empeño}. Unas doscientas personas fueron a despedirlo, y alguien puso sus discos.",
  "He used to say that {the name Furry belonged to him}, and that Joni had used it without paying. Now it’s cut into a gravestone, paid for with money collected in the bars of Memphis. It’s also on a blue sign in the town where he was born. Anybody can read it, and it’s his.":
    "Solía decir que {el nombre Furry era suyo}, y que Joni lo había usado sin pagar. Ahora está tallado en una lápida, pagada con dinero que se juntó en los bares de Memphis. También está en un cartel azul, en el pueblo donde nació. Lo puede leer cualquiera, y es suyo.",

  // The strange boy
  "The strange boy": "El muchacho extraño",
  "Name unknown": "Nombre desconocido",
  "Nobody knows": "Nadie lo sabe",
  "He is the only man on this record who got away. Joni has {never said his name}, and nobody has published it. A magazine in Maine went to look for the story. It found an inn with a piano in the cellar, and an owner who knew about the dolls. It didn’t find him.":
    "Es el único hombre de este disco que se escapó. Joni {nunca ha dicho su nombre}, y nadie lo ha publicado. Una revista de Maine salió a buscar la historia. Encontró una posada con un piano en el sótano, y un dueño que sabía lo de las muñecas. A él no lo encontró.",
  "He was in his thirties then, so he would be {in his eighties} now. We could guess who he is. We would rather not.":
    "Entonces tenía treinta y tantos, así que ahora tendría {más de ochenta}. Podríamos adivinar quién es. Preferimos no hacerlo.",

  // Jaco Pastorius
  "The bass comes home": "El bajo vuelve a casa",
  "Somebody stole the bass, the one he took the frets out of with a knife. Some people say 1982. Others say 1986, {from a park bench} in New York. In 2006 it turned up in a music shop there, and the owner wouldn’t give it back.":
    "Alguien robó el bajo, el mismo al que él le había sacado los trastes con un cuchillo. Unos dicen que en 1982. Otros dicen que en 1986, {de un banco de un parque} de Nueva York. En 2006 apareció en una tienda de música de esa ciudad, y el dueño no quiso devolverlo.",
  "His family went to court. It ended when Robert Trujillo, who plays bass in Metallica, {paid for it himself} and left it with them. Jaco’s son Felix is a bass player too. For him it was like having somebody from the family back.":
    "La familia fue a juicio. Se terminó cuando Robert Trujillo, el bajista de Metallica, {lo pagó de su bolsillo} y se lo dejó a ellos. Felix, uno de los hijos de Jaco, también es bajista. Para él fue como si volviera alguien de la familia.",

  // Sharon Bell
  "Saskatchewan": "Saskatchewan",
  "The answer": "La respuesta",
  "She has the farm. After the song came out she made {a record of her own}, in Saskatoon, for her family and friends. It was never for sale. You could call it an answer.":
    "Ella tiene la granja. Después de que saliera la canción grabó {un disco propio}, en Saskatoon, para su familia y sus amigos. Nunca se vendió. Se podría decir que es una respuesta.",
  "That is all we know, and we stopped there. She is {a private person}. So there is no photograph of her here, only a farm at the end of the day.":
    "Es todo lo que sabemos, y ahí nos detuvimos. Es {una persona privada}. Por eso aquí no hay una foto de ella, solo una granja al final del día.",

  // John Guerin
  "In the first sentence": "En la primera frase",
  "He died of heart failure on January 5, 2004, at sixty-four. He had played with Thelonious Monk, Ella Fitzgerald and Frank Sinatra. He left a wife, a son and two grandchildren. Another son had died the summer before.":
    "Murió del corazón el 5 de enero de 2004, a los sesenta y cuatro años. Había tocado con Thelonious Monk, Ella Fitzgerald y Frank Sinatra. Dejó esposa, un hijo y dos nietos. Otro hijo había muerto el verano anterior.",
  "The notice that went to the newspapers had {Joni in the first sentence}. It named two of the records that they made together. It didn’t mention this one. He is on four of these nine songs, and one of them is a woman in a blue room, {asking him to wait for her}.":
    "La noticia que salió en los diarios tenía {a Joni en la primera frase}. Nombraba dos de los discos que hicieron juntos. Este no lo mencionaba. Él está en cuatro de estas nueve canciones, y en una de ellas hay una mujer en una habitación azul que {le pide que la espere}.",

  // Chögyam Trungpa
  "What he left behind": "Lo que dejó",
  "He died in Halifax, Canada, in April 1987. He was forty-seven or forty-eight, and {it was the drink}: his liver had failed. The harm didn’t stop with him. The man he chose to follow him had HIV, knew it, and had sex with students without telling them. A student who had almost certainly caught it from him {died of AIDS}.":
    "Murió en Halifax, Canadá, en abril de 1987. Tenía cuarenta y siete o cuarenta y ocho años, y {fue el alcohol}: le había fallado el hígado. El daño no terminó con él. El hombre al que eligió como sucesor tenía VIH, lo sabía, y tuvo relaciones sexuales con estudiantes sin decírselo. Un estudiante que casi seguro se contagió de él {murió de sida}.",
  "Later his son led the community. In 2018 several women accused the son of sexual abuse, and he stepped aside. An investigator hired by the community itself found that he had {caused a lot of harm}. He apologised. The police in Colorado looked into it for more than a year, and nobody was charged.":
    "Más tarde la comunidad quedó en manos de su hijo. En 2018 varias mujeres acusaron al hijo de abuso sexual, y él se hizo a un lado. Un investigador contratado por la propia comunidad concluyó que había {causado mucho daño}. Él pidió perdón. La policía de Colorado investigó durante más de un año, y no se acusó a nadie.",
  "Trungpa’s ashes are in a white tower in the mountains. The concrete was made to last a thousand years. The people who were hurt {have not stopped talking}, and that ought to last as well.":
    "Las cenizas de Trungpa están en una torre blanca en las montañas. El concreto se hizo para durar mil años. Las personas que sufrieron el daño {no han dejado de hablar}, y eso también debería durar.",

  // Joni
  "Born November 7, 1943": "Nació el 7 de noviembre de 1943",
  "Joni": "Joni",
  "She got lost again, more than once, and found the way back every time.":
    "Se perdió otra vez, y más de una, y siempre encontró el camino de vuelta.",
  "In 1979 she made Mingus, a record full of jazz, and it was her first since the sixties that {didn’t sell half a million}. She went on in spite of that, for nearly thirty years. Her last album of new songs, Shine, came out in 2007.":
    "En 1979 hizo Mingus, un disco lleno de jazz, y fue el primero desde los años sesenta que {no vendió medio millón}. Siguió de todos modos, durante casi treinta años. Su último disco de canciones nuevas, Shine, salió en 2007.",
  "In March 2015 a blood vessel burst in her brain. It’s called {an aneurysm}, and it can kill you. She was seventy-one. It took away her speech and her walking. {The speech came back first}. She’d had to learn to walk again once before, at nine, after polio.":
    "En marzo de 2015 se le rompió un vaso sanguíneo en el cerebro. Se llama {aneurisma}, y puede matarte. Tenía setenta y un años. Perdió el habla y no podía caminar. {Lo primero que volvió fue el habla}. A caminar ya había tenido que aprender de nuevo una vez, a los nueve años, después de la polio.",
  "Friends began to come to her house to play. They called it {a Joni Jam}, and Brandi Carlile brought the musicians. On July 24, 2022, they did it on a stage in Newport, Rhode Island, and nobody had told the audience who was coming. It was {her first concert since the aneurysm}. The next summer she sang for 27,000 people beside a canyon in Washington State.":
    "Los amigos empezaron a ir a su casa a tocar. Lo llamaban {Joni Jam}, y Brandi Carlile traía a los músicos. El 24 de julio de 2022 lo hicieron en un escenario en Newport, Rhode Island, y nadie le había dicho al público quién venía. Fue {su primer concierto desde el aneurisma}. El verano siguiente cantó para 27 000 personas al borde de un cañón, en el estado de Washington.",
  "In October 2024, at the Hollywood Bowl, she went back to this record. She sang “Hejira,” which she hadn’t done since 2000, and “Refuge of the Roads,” for the first time {since 1998}.":
    "En octubre de 2024, en el Hollywood Bowl, volvió a este disco. Cantó “Hejira”, que no cantaba desde el año 2000, y “Refuge of the Roads” (el refugio de los caminos), por primera vez {desde 1998}.",
  "In October 2026 she became an American citizen, so that she could vote. She is still a Canadian, and says that she’s a “Canerican.” Three weeks later, just before she turned {eighty-three}, she published a book of her paintings. On the back it says that she has retired from music, to go back to her first love. She means the paint.":
    "En octubre de 2026 se hizo ciudadana estadounidense, para poder votar. Sigue siendo canadiense, y dice que es “Canerican”, una palabra que inventó con “Canadian” y “American”. Tres semanas más tarde, poco antes de cumplir {ochenta y tres años}, publicó un libro con sus pinturas. En la contratapa dice que se ha retirado de la música para volver a su primer amor. Se refiere a la pintura.",

  // The nine lights
  "Baljennie, Saskatchewan": "Baljennie, Saskatchewan",
  "Some people came back": "Algunos volvieron",
  "The railway line closed in 1977 and the last shop in 1991. Three years later the church burned down, and for a while there was almost nobody. Since 2007 a few families have moved in again.":
    "La línea de tren cerró en 1977, y la última tienda en 1991. Tres años después se quemó la iglesia, y durante un tiempo no quedó casi nadie. Desde 2007 han vuelto a instalarse unas pocas familias.",
  "The desert, Arizona": "El desierto, Arizona",
  "This one is a guess": "Esta es una suposición",
  "Joni never said exactly where she saw the six planes, so we put the light in the middle of the desert. On a clear day there are still white lines in the sky.":
    "Joni nunca dijo exactamente dónde vio los seis aviones, así que pusimos la luz en medio del desierto. En un día despejado todavía hay líneas blancas en el cielo.",
  "Beale Street, Memphis": "Beale Street, Memphis",
  "Built again, for visitors": "Reconstruida, para los visitantes",
  "The city knocked down most of the old street, and then built it again with bars and neon signs. The statue of W. C. Handy is still there, holding his trumpet.":
    "La ciudad demolió casi toda la calle vieja, y después la volvió a construir, con bares y carteles de neón. La estatua de W. C. Handy sigue ahí, con su trompeta en la mano.",
  "The dolls were real": "Las muñecas eran de verdad",
  "There is an old inn across the river, in Newcastle. In 2018 its owner said that yes, an owner before her had a very big collection of dolls. The rest of the story is still a secret.":
    "Hay una vieja posada del otro lado del río, en Newcastle. En 2018 su dueño dijo que sí, que una dueña anterior tenía una colección enorme de muñecas. El resto de la historia sigue siendo un secreto.",
  "Lake Mendota, Wisconsin": "Lago Mendota, Wisconsin",
  "The ice comes later": "El hielo llega más tarde",
  "This is the frozen lake where she was photographed in a black cape. It used to freeze in December, most years. Now it often waits until January. Last winter it froze on New Year’s Day.":
    "Este es el lago helado donde la fotografiaron con una capa negra. Antes solía congelarse en diciembre. Ahora muchas veces espera hasta enero. El invierno pasado se congeló el día de Año Nuevo.",
  "The shop is closed": "La tienda está cerrada",
  "Mandolin Brothers shut its door in 2017, and the name was sold to a business on the internet. We couldn’t find out what is in the building now. The ferry still goes.":
    "Mandolin Brothers cerró sus puertas en 2017, y el nombre se vendió a una empresa de internet. No pudimos averiguar qué hay ahora en el edificio. El ferry sigue saliendo.",
  "Sunshine Coast, British Columbia": "Sunshine Coast, Columbia Británica",
  "She kept the house": "Se quedó con la casa",
  "You still need a ferry to get there, or a small plane. Fifty years later she still has a house on this coast. We don’t know who looks after the crows.":
    "Todavía se necesita un ferry para llegar, o un avión pequeño. Cincuenta años después, ella sigue teniendo una casa en esta costa. No sabemos quién cuida a los cuervos.",
  "Tybee Island, Georgia": "Tybee Island, Georgia",
  "You can book a room": "Puedes reservar una habitación",
  "The DeSoto is still on the beach, and it’s the only hotel on the island that is. Somebody has painted it and put in new furniture. We can’t promise you a blue one.":
    "El DeSoto sigue en la playa, y es el único hotel de la isla que lo está. Alguien lo ha pintado y le ha puesto muebles nuevos. No podemos prometerte una habitación azul.",
  "For sale": "En venta",
  "Naropa, the school that Trungpa started, is still teaching. In 2024 it decided to sell its main campus, and it plans to leave after June 2027. Refuges move too.":
    "Naropa, la escuela que fundó Trungpa, sigue dando clases. En 2024 decidió vender su sede principal, y piensa dejarla después de junio de 2027. Los refugios también se mudan.",

  // Sources
  "The record": "El disco",
  "The people": "Las personas",
  "The nine places": "Los nueve lugares",

  // The page itself
  "After the last song on Hejira: the drive home, the record that came out in November 1976, what became of Sam Shepard, Furry Lewis, Jaco Pastorius and the others, and Joni Mitchell today.":
    "Después de la última canción de Hejira: el viaje a casa, el disco que salió en noviembre de 1976, qué fue de Sam Shepard, Furry Lewis, Jaco Pastorius y los demás, y Joni Mitchell hoy.",
  "A small white car on a winding road at night, under an enormous Earth":
    "Un pequeño auto blanco en un camino con curvas, de noche, bajo una Tierra enorme",
  "The record ends at a gas station, somewhere on the road, with most of the way home still to go. This is what happened to everybody after that.":
    "El disco termina en una gasolinera, en algún lugar de la carretera, con casi todo el camino a casa por delante. Esto es lo que les pasó a todos después.",
  "What became of them": "Qué fue de ellos",
  "Eight people from the songs, in the order you met them. These are only the endings. The stories are on their own pages.":
    "Ocho personas de las canciones, en el orden en que las conociste. Aquí solo están los finales. Las historias están en sus propias páginas.",
  "There is no picture of him. This is his skateboard, going on without him.": "No hay ninguna foto de él. Esta es su patineta, que sigue sin él.",
  "A yellow skateboard rolling by itself along an empty sidewalk, with a long evening shadow":
    "Una patineta amarilla que rueda sola por una acera vacía, con una sombra larga de atardecer",
  "The other picture of the Earth": "La otra foto de la Tierra",
  "In the last song there’s a photograph on the wall of a gas station: the whole Earth, by day, from a very long way off. She looks for the cities and the roads, and she looks for herself. She can’t find any of it.":
    "En la última canción hay una fotografía en la pared de una gasolinera: la Tierra entera, de día, desde muy lejos. Ella busca las ciudades y las carreteras, y se busca a sí misma. No encuentra nada de eso.",
  "This is the picture from the night side. Here the cities are the only thing you can see. The nine songs are down there among them.":
    "Esta es la foto del lado de la noche. Aquí las ciudades son lo único que se ve. Las nueve canciones están ahí abajo, entre ellas.",
  "Night lights:": "Luces de la noche:",
  "We put the map on a globe, and looked at it from above the Gulf of Mexico.":
    "Pusimos el mapa sobre un globo, y lo miramos desde encima del Golfo de México.",
  "She isn’t hard to find now. She is painting.": "Ahora no es difícil encontrarla. Está pintando.",
  "Where to go now": "Adónde ir ahora",
  "Start again with “Coyote”": "Empezar de nuevo con “Coyote”",
  "Drive carefully. If a truck flashes its lights at you, slow down.":
    "Conduce con cuidado. Si un camión te hace señas con las luces, baja la velocidad.",
  "Sources": "Fuentes (en inglés)",
  "Checked in December 2026. Every picture on this site is listed in [Credits and sources](/credits).":
    "Comprobadas en diciembre de 2026. Todas las imágenes de este sitio están en la página de [Créditos y fuentes](/credits).",
};

export const sayEpilogue = makeSay(EPILOGUE_TEXTS, ["title", "name", "years", "paragraphs", "lead", "before", "after"]);
