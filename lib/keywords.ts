import type { DrawingName } from "@/components/song/ReferenceDrawings";
import { PHOTOS, type Photo } from "./photos";

/** What a marked word of the story shows: a picture, a plain explanation, or both. */
export interface KeywordEntry {
  /** Without it, the card shows the caption of the photo */
  text?: string;
  photo?: Photo;
  drawing?: DrawingName;
}

/** Used in the story texts as {phrase|id}. See components/shared/Prose.tsx */
export const KEYWORDS: Record<string, KeywordEntry> = {
  // Amelia
  "six-jets": { drawing: "trails", text: "Each jet leaves a line of white cloud behind it, called a vapor trail." },
  earhart: { photo: PHOTOS.electra },
  guerin: { photo: PHOTOS.guerin },
  "false-alarm": { text: "A warning goes off, and there is no danger." },
  vibraphone: { photo: PHOTOS.vibraphone, text: "Metal bars played with soft sticks. The sound is like bells, and it stays in the air." },
  scrapbook: { text: "A book of empty pages where you glue the things you want to keep." },
  stenographer: { text: "An office worker who writes down what people say, as fast as they say it, in short signs." },
  biplane: { photo: PHOTOS.biplane, text: "A plane with two pairs of wings, one above the other." },
  "settlement-house": { text: "A house in a poor part of a city where new immigrants found classes, help and company." },
  instruments: { text: "To fly without seeing outside, trusting only the dials in front of you." },
  "dual-control": { text: "A plane with two sets of controls, so that either pilot can fly it." },
  vega: { text: "A small, fast plane made of wood, with one engine." },
  noonan: { photo: PHOTOS.noonan },
  itasca: { photo: PHOTOS.itasca, text: "The Coast Guard ship that was waiting for her near Howland Island." },

  // Furry Sings the Blues
  furry: { photo: PHOTOS.furry },
  beale: { photo: PHOTOS.fourthStreet },
  "handy-statue": { photo: PHOTOS.handyStatue, text: "The statue of W. C. Handy, who wrote “Beale Street Blues.”" },
  limousine: { drawing: "limousine", text: "A long, expensive car with a driver." },
  harmonica: { drawing: "harmonica", text: "A small instrument you play by breathing in and out through it." },
  "cigar-box": { photo: PHOTOS.cigarBox, text: "People who couldn’t buy a guitar built one from a wooden cigar box, a stick and some wire." },
  martin: { text: "A famous American make of guitar, and not a cheap one." },
  "freight-train": { photo: PHOTOS.boxcar, text: "A train that carries goods and not people. Many poor men rode them without paying." },
  coupling: { text: "The heavy metal piece that joins one train car to the next." },
  "medicine-show": { photo: PHOTOS.medicineShow, text: "A travelling show with free music. In between, a man sold the crowd bottles of “medicine.”" },
  slide: { photo: PHOTOS.slides, text: "It is called a slide. You move it along the strings, and the notes bend like a voice." },
  "fish-fry": { text: "A party where people cook and share fried fish." },
  depression: { photo: PHOTOS.depression, text: "The economic crisis of the 1930s, when millions of Americans lost their jobs." },
  opened: { text: "He played first, before the main band came on." },
  renewal: { text: "“Urban renewal” meant knocking down old, poor neighbourhoods to build something new." },
  landmark: { text: "A place the law protects because of its history." },
  headstone: { photo: PHOTOS.gravestone, text: "The stone over a grave, with the person’s name on it." },

  // Coyote
  "rolling-thunder": { photo: PHOTOS.dylan, text: "Bob Dylan’s tour of 1975, with many musicians and friends, in small halls." },
  shepard: { photo: PHOTOS.shepard },
  farmhouse: { drawing: "farmhouse", text: "She saw it from the road, at night, and nobody stopped." },
  "real-coyote": { photo: PHOTOS.coyote, text: "A wild animal of North America, like a small wolf." },
  jaco: { photo: PHOTOS.jaco },
  fretless: { drawing: "fretless", text: "Frets are the metal lines across the neck of a guitar. Without them, the notes can slide." },
  beckett: { photo: PHOTOS.beckett, text: "The Irish writer of Waiting for Godot, a play where two men wait for somebody who never comes." },
  "village-gate": { photo: PHOTOS.villageGate, text: "A jazz club in New York." },
  colt: { photo: PHOTOS.colt, text: "A young male horse." },
  appaloosa: { photo: PHOTOS.appaloosa, text: "A horse with spots." },
  pulitzer: { text: "One of the most important American prizes for writing." },
  yeager: { photo: PHOTOS.yeager },
  "sound-barrier": { text: "Passing the speed of sound, about 1,200 kilometres an hour. Nobody was sure a plane could do it." },
  breakfast: { drawing: "breakfast", text: "The breakfast scene in the last verse." },
  predator: { text: "An animal that hunts other animals." },
  thumb: { text: "She is hitchhiking: standing by the road with her thumb up, asking for a ride." },

  // A Strange Boy
  "no-licence": { text: "So she drove only in daylight, behind the big trucks. When the police were ahead, the truckers flashed their lights." },
  steward: { text: "A man who looks after the passengers on a plane." },
  "cellar-piano": { drawing: "cellar-piano", text: "A cellar is the room under a house. This one had a piano, and an audience." },
  dolls: { photo: PHOTOS.doll },
  bobbye: { photo: PHOTOS.hall, text: "A percussionist from Detroit. As a teenager she was already playing on Motown records." },
  alone: { text: "To Florida, and then all the way along the south of the country, back to California." },

  // Hejira
  "ice-storm": { text: "Rain that freezes when it touches anything: the roads, the trees, the power lines." },
  mendota: { photo: PHOTOS.mendotaIce },
  hijra: { photo: PHOTOS.jabalThawr, text: "Muhammad’s journey from Mecca to Medina. On the way he hid in a cave on this mountain." },
  plaza: { photo: PHOTOS.plaza },
  "white-flag": { drawing: "bank-mirror", text: "In a war, a white flag means: stop, we want to talk." },
  clarinet: { photo: PHOTOS.goodman, text: "The clarinet was the voice of the dance bands of the 1930s. This is Benny Goodman with his." },
  mowgli: { photo: PHOTOS.mowgli, text: "The boy who grows up with the animals in The Jungle Book." },
  "double-bass": { photo: PHOTOS.doubleBass, text: "The biggest instrument of the violin family. You play it standing up." },
  frets: { photo: PHOTOS.bassOfDoom },
  "slide-notes": { drawing: "fretless", text: "Below you can try it, with the frets and without them." },
  "weather-report": { photo: PHOTOS.jacoSeated },
  root: { text: "The note that gives a chord its name. Bass players are supposed to play it, so that everybody knows where they are." },
  amplifier: { text: "The box that makes an electric instrument loud." },
  bipolar: { text: "An illness of very high moods and very low ones. It can be treated, and it’s nobody’s fault." },

  // Song for Sharon
  maidstone: { drawing: "maidstone", text: "About four hundred people, one church, and a train that came round the bend." },
  "staten-ferry": { photo: PHOTOS.statenFerry },
  "mandolin-brothers": { photo: PHOTOS.mandolin, text: "A famous shop for old guitars and mandolins, open from 1971 to 2017." },
  fortune: { drawing: "fortune-teller", text: "Somebody who says that she can see your future, for money." },
  nylons: { text: "Thin stockings for grown-up women." },
  prairie: { photo: PHOTOS.saskatchewan },
  elevators: { drawing: "prairie-tracks", text: "Tall wooden buildings beside the railway, where farmers kept the grain until the train came." },
  mandocello: { photo: PHOTOS.mandocello, text: "A big mandolin with a deep voice. It is to a mandolin what a cello is to a violin." },
  dress: { drawing: "dress-window" },
  cocaine: { text: "A drug that keeps you awake and very sure of yourself. A lot of the music business was using it in 1976." },
  saskatoon: { photo: PHOTOS.saskatoon, text: "The biggest city in Saskatchewan, and the one where Joni was a teenager." },

  // Black Crow
  "sunshine-coast": { photo: PHOTOS.sunshineCoast },
  "crow-dive": { drawing: "crow-dive", text: "It has seen something shiny." },
  pontoon: { drawing: "commute", text: "A plane with floats where the wheels should be. It takes off from the water." },
  gull: { photo: PHOTOS.gull, text: "The white bird that shouts over every harbour in the world." },
  "bathroom-mirror": { drawing: "bathroom-mirror", text: "The same dawn, inside and outside." },
  taylor: { text: "The American singer. They were together in 1970 and 1971." },
  "ferry-bc": { photo: PHOTOS.horseshoeBay },
  magpie: { photo: PHOTOS.magpie },

  // Blue Motel Room
  desoto: { drawing: "blue-room", text: "In the song, everything in the room is blue." },
  "torch-song": { text: "A sad, slow love song. To “carry a torch” for somebody is to love them when they don’t love you." },
  germs: { text: "The tiny living things that make us ill." },
  "cold-war": { photo: PHOTOS.checkpointCharlie },
  monk: { photo: PHOTOS.monk, text: "One of the great jazz pianists, and one of the strangest." },
  "five-o": { text: "A police series from 1968. The music is more famous than the police." },
  "court-and-spark": { text: "Joni’s album from January 1974. It went to number two in the United States." },
  tybee: { photo: PHOTOS.tybee },

  // Refuge of the Roads
  trungpa: { photo: PHOTOS.trungpa },
  "cold-cuts": { text: "Slices of ham and other cold meat, for sandwiches." },
  "shrimp-boat": { photo: PHOTOS.shrimpBoat },
  thunderhead: { photo: PHOTOS.thunderhead },
  "sand-road": { drawing: "sand-road", text: "She runs “to lose the blues.”" },
  deer: { photo: PHOTOS.deer },
  "gas-station": { photo: PHOTOS.gasStation },
  "blue-marble": { photo: PHOTOS.blueMarble },
  tulku: { text: "In Tibet, a teacher who is believed to have come back, in a new body, to continue the work." },
  "samye-ling": { photo: PHOTOS.samyeLing },
  ginsberg: { photo: PHOTOS.ginsberg },
  "crazy-wisdom": { text: "The idea that a teacher may act like a madman to wake people up. It can also be a very good excuse." },
  merwin: { text: "He became one of the most honoured poets in the United States." },
};
