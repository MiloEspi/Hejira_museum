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
  "Arizona, where Joni will look up thirty-nine years later.": "Arizona, donde Joni va a levantar la vista treinta y nueve años después.",
  "Now she says it out loud: around the world, heading east. They leave on June 1.": "Ahora lo dice en voz alta: la vuelta al mundo, hacia el este. Salen el 1 de junio.",
  "The last land on this side of the Atlantic.": "La última tierra de este lado del Atlántico.",
  "Her third Atlantic crossing. The first time, she was baggage.": "Es la tercera vez que cruza el Atlántico. La primera, era equipaje.",
  "Nobody had ever flown nonstop from the Red Sea to India.": "Nadie había volado nunca sin escalas del mar Rojo a la India.",
  "The monsoon holds them on the ground for days.": "El monzón, la temporada de lluvias, los deja varios días en tierra.",
  "Back again. The plane needs repairs, and Earhart has dysentery.": "Otra vez aquí. Hay que reparar el avión, y Earhart tiene disentería, una infección intestinal.",
  "The radio direction finder has failed; a blown fuse is replaced. The parachutes are sent home.": "Falló el aparato que indica de dónde viene una señal de radio; cambian un fusible quemado. Los paracaídas los mandan de vuelta a casa.",
  "Some 22,000 miles are behind them. The 7,000 that remain are nearly all water.": "Ya hicieron unos 35 000 kilómetros. Los 11 000 que faltan son casi todos de agua.",
  "A strip of land a mile and a quarter long and ten feet high. The Coast Guard cutter Itasca is waiting beside it, making smoke.": "Una franja de tierra de dos kilómetros de largo y tres metros de alto. Al lado la espera el Itasca, un barco de la Guardia Costera, que echa humo para que lo vean.",

  // Photos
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
