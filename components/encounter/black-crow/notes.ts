import type { UIText } from "@/lib/i18n";
import type { Thing } from "./kit";

export interface Note {
  /** From which second of the song it is on; the next one takes its place */
  from: number;
  /** Where to stop to look at it */
  look: number;
  title: UIText;
  text: UIText;
  /** What has to be touched in the drawing to open it */
  thing?: Thing;
  /** The name of its button, for what is worth going back to */
  stop?: UIText;
}

/** What there is to know on the way, in the order of the song */
export const NOTES: Note[] = [
  { from: 0, look: 6, thing: "crow", title: "The crow", text: "“Ragged” is old and torn: look at the gaps in his wings. He beats them at about the pace of her guitar. Move the mouse or your finger, and he leans that way." },
  { from: 17.2, look: 19.4, title: "The black highway", text: "The road below him is as black as he is. It’s the first hint that this isn’t only about a bird." },
  { from: 22.6, look: 27.5, thing: "shiny", title: "Something shiny", text: "From up there he can’t tell what it is, and he goes down anyway. He walks up to it and takes it. Here it’s a bit of foil, but that is our idea. The song doesn’t say." },
  { from: 33.4, look: 35.6, thing: "her", title: "Her, looking up", text: "She sees the crow and thinks: that’s me. Look at her shadow: now it has his wings. Her real house is still hers, so we don’t show it. This coast is imagined." },
  { from: 41, look: 45, title: "The way out", text: "No road goes from that coast to Vancouver. The mountains are in the way. To leave, you have to cross the water." },
  { from: 51.2, look: 51.6, thing: "ferry", stop: "Ferry", title: "First, a ferry", text: "It crosses to Horseshoe Bay, where the highway starts. Until 1976 one of the boats there was the Langdale Queen, built in 1903. Ours is like those old boats. We don’t know which one she took." },
  { from: 53.1, look: 54.5, thing: "car", stop: "Car", title: "Then she drives", text: "The ferry carries cars, so she drives off the boat and onto the highway. She only stays on it until the next water." },
  { from: 55.7, look: 57.2, thing: "plane", stop: "Seaplane", title: "A pontoon plane", text: "Pontoons are the two long floats it lands on. In the 1970s Tyee Airways flew small planes like this Beaver from Sechelt, on that coast, and had a dock in Vancouver. She doesn’t say whose plane it was." },
  { from: 58.5, look: 59.7, thing: "taxi", stop: "Taxi", title: "A plane to a taxi", text: "The seaplane leaves her at a dock, with her bags, and her car is on the other side of the water." },
  { from: 61, look: 62.1, thing: "train", stop: "Train", title: "And a taxi to a train", text: "She doesn’t say where the train goes. In those years there was one from Vancouver to Seattle, and another from there to Los Angeles. We can’t know if they were hers." },
  { from: 64.4, look: 68, title: "Which one is home?", text: "From up here all the roofs look the same. One could be hers. She has been away so long that she’s afraid she won’t know it." },
  { from: 76, look: 84, title: "Blue, blue", text: "Now she says it twice: a blue blue sky. In English, “blue” is also sad. The day ends, and the first lamps come on." },
  { from: 89, look: 94, title: "Love and music", text: "That is what she has looked for all her life. From up here, a city at night seems to promise both. Four lights shine more than the others. Touch one, and he goes down to it." },
  { from: 96.3, look: 97, title: "Light, and then", text: "“Illumination” is light, and also the moment when you understand something. “Corruption” is when something good goes bad. She found the two of them in the same search." },
  { from: 99.2, look: 100.3, title: "Diving, diving", text: "To dive is to throw yourself down, head first. She sings the word again and again, and each time the ground is nearer." },
  { from: 101.9, look: 103, thing: "song", stop: "A song", title: "It was a song", text: "“Every shiny thing”, she sings, but she doesn’t say which ones. These four are our idea. Here it’s a guitar that somebody has left out in a yard." },
  { from: 104.8, look: 105.9, thing: "man", stop: "A man", title: "It was a man", text: "His watch was what shone. The other half of the blanket is free. We can’t see his face, because he could be anybody." },
  { from: 107.5, look: 108.6, thing: "prize", stop: "A prize", title: "It was a prize", text: "A gold cup, beside a pool with its lights on. By 1976 she had gold records and a house with a pool. She isn’t complaining. She says that she sees it, and down she goes." },
  { from: 110.2, look: 111.4, thing: "drug", stop: "A drug", title: "It was a drug", text: "White powder on a small mirror: cocaine. Look at what shines in the glass. It’s him, looking at himself." },
  { from: 113, look: 117.5, stop: "Is it true?", title: "Do crows steal shiny things?", text: "Probably not. In 2014, scientists in England left screws, rings and foil beside some food, and waited for magpies, cousins of the crow. In 64 tests they touched them twice. It was a small study, and they weren’t crows." },
  { from: 125.5, look: 129.2, title: "One light on", text: "It’s almost morning, and everybody is asleep. Everybody except one. He shuts his wings on the roof, and for the first time he stops." },
  { from: 130.7, look: 137.5, thing: "mirror", stop: "The mirror", title: "The bathroom light", text: "For the first time we are as high as a person. She has been up all night. A “haggard” face is tired and worried. There’s steam on the glass, so only she can see it." },
  { from: 141.7, look: 146.4, thing: "window", stop: "The window", title: "A ragged soul", text: "She looks out of the window, and a “ragged soul” takes flight. It can be the crow. It can also be hers, that goes out without her. We have drawn it coming out of the mirror." },
  { from: 150, look: 165, stop: "No words", title: "Nobody sings now", text: "For more than twenty seconds there’s only music. There are no drums in this song. You can hear Joni’s guitar, Jaco Pastorius’s bass, and Larry Carlton’s electric guitar. Nothing shines down there, and he flies for himself." },
  { from: 184, look: 197, stop: "One black dot", title: "One black dot", text: "“In a blue sky”, for the last time. It’s a beautiful day, and there’s one black thing in it. She says it’s her." },
  { from: 204, look: 237, thing: "skater", stop: "The ice", title: "Another crow", text: "In the winter of 1976 Joni went out on a frozen lake in a black fur cape, and opened her arms. From up here, which one is the bird?" },
];
/** The four parts of the flight, and where each one begins */
export const PARTS: { from: number; go: number; name: UIText }[] = [
  { from: 0, go: 6, name: "The way out" },
  { from: 76, go: 94, name: "Every shiny thing" },
  { from: 130.7, go: 133.5, name: "The bathroom" },
  { from: 150, go: 153, name: "The open sky" },
];
export const partAt = (second: number) => PARTS.findLastIndex(({ from }) => second >= from);
/** The notes of a part that have a button */
export const stopsOf = (part: number) => NOTES.flatMap(({ stop, from }, i) => (stop && partAt(from) === part ? [i] : []));
export const noteAt = (second: number) => Math.max(0, NOTES.findLastIndex(({ from }) => second >= from));
export const noteOf = (thing: Thing) => NOTES.findIndex((note) => note.thing === thing);
