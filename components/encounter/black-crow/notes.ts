import type { UIText } from "@/lib/i18n";
import type { Thing } from "./world";

export interface Note {
  /** From which second of the song it is on; the next one takes its place */
  from: number;
  /** Where to stop to look at it */
  look: number;
  title: UIText;
  text: UIText;
  /** What has to be touched in the drawing to open it */
  thing?: Thing;
  /** The name of its button: only the five things that she takes have one */
  ride?: UIText;
}

/** What there is to know on the way, in the order of the song */
export const NOTES: Note[] = [
  { from: 0, look: 6, thing: "crow", title: "The crow", text: "“Ragged” is old and torn. Look at the gaps in his wings. Move the mouse or your finger, and he leans that way." },
  { from: 17.2, look: 19.4, title: "The black highway", text: "The road below him is as black as he is. It’s the first hint that this isn’t only about a bird." },
  { from: 22.6, look: 27.5, thing: "shiny", title: "Something shiny", text: "From up there he can’t tell what it is, and he goes down anyway. Here it’s a bit of foil, but that is our idea. The song doesn’t say." },
  { from: 33.4, look: 35.6, thing: "her", title: "Her, looking up", text: "She sees the crow and thinks: that’s me. Her real house is still hers, so we don’t show it. This coast is imagined." },
  { from: 41, look: 45, title: "The way out", text: "No road goes from that coast to Vancouver. The mountains are in the way. To leave, you have to cross the water." },
  { from: 51.2, look: 51.6, thing: "ferry", ride: "Ferry", title: "First, a ferry", text: "It crosses to Horseshoe Bay, where the highway starts. Until 1976 one of the boats there was the Langdale Queen, built in 1903. Ours is like those old boats. We don’t know which one she took." },
  { from: 53.1, look: 54.5, thing: "car", ride: "Car", title: "Then she drives", text: "The ferry carries cars, so she drives off the boat and onto the highway. She only stays on it until the next water." },
  { from: 55.7, look: 57.2, thing: "plane", ride: "Seaplane", title: "A pontoon plane", text: "Pontoons are the two long floats it lands on. In the 1970s Tyee Airways flew small planes like this Beaver from Sechelt, on that coast, and had a dock in Vancouver. She doesn’t say whose plane it was." },
  { from: 58.5, look: 59.7, thing: "taxi", ride: "Taxi", title: "A plane to a taxi", text: "The seaplane leaves her at a dock, with her bags, and her car is on the other side of the water." },
  { from: 61, look: 62.1, thing: "train", ride: "Train", title: "And a taxi to a train", text: "She doesn’t say where the train goes. In those years there was one from Vancouver to Seattle, and another from there to Los Angeles. We can’t know if they were hers." },
  { from: 64.4, look: 68, title: "Which one is home?", text: "From up here all the roofs look the same. One could be hers. She has been away so long that she’s afraid she won’t know it." },
];
export const RIDES = NOTES.flatMap(({ ride }, i) => (ride ? [i] : []));
export const noteAt = (second: number) => Math.max(0, NOTES.findLastIndex(({ from }) => second >= from));
export const noteOf = (thing: Thing) => NOTES.findIndex((note) => note.thing === thing);
