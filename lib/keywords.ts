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
  biplane: { text: "A plane with two pairs of wings, one above the other." },
  "settlement-house": { text: "A house in a poor part of a city where new immigrants found classes, help and company." },
  instruments: { text: "To fly without seeing outside, trusting only the dials in front of you." },
  "dual-control": { text: "A plane with two sets of controls, so that either pilot can fly it." },
  vega: { text: "A small, fast plane made of wood, with one engine." },
  noonan: { photo: PHOTOS.noonan },
  itasca: { text: "The Coast Guard ship that was waiting for her near Howland Island." },

  // Furry Sings the Blues
  furry: { photo: PHOTOS.furry },
  beale: { photo: PHOTOS.fourthStreet },
  "handy-statue": { photo: PHOTOS.handyStatue, text: "The statue of W. C. Handy, who wrote “Beale Street Blues.”" },
  limousine: { drawing: "limousine", text: "A long, expensive car with a driver." },
  harmonica: { drawing: "harmonica", text: "A small instrument you play by breathing in and out through it." },
  "cigar-box": { photo: PHOTOS.cigarBox, text: "People who couldn’t buy a guitar built one from a wooden cigar box, a stick and some wire." },
  martin: { text: "A famous American make of guitar, and not a cheap one." },
  "freight-train": { text: "A train that carries goods and not people. Many poor men rode them without paying." },
  coupling: { text: "The heavy metal piece that joins one train car to the next." },
  "medicine-show": { photo: PHOTOS.medicineShow, text: "A travelling show with free music. In between, a man sold the crowd bottles of “medicine.”" },
  slide: { photo: PHOTOS.slides, text: "It is called a slide. You move it along the strings, and the notes bend like a voice." },
  "fish-fry": { text: "A party where people cook and share fried fish." },
  depression: { text: "The economic crisis of the 1930s, when millions of Americans lost their jobs." },
  opened: { text: "He played first, before the main band came on." },
  renewal: { text: "“Urban renewal” meant knocking down old, poor neighbourhoods to build something new." },
  landmark: { text: "A place the law protects because of its history." },
  headstone: { text: "The stone over a grave, with the person’s name on it." },

  // Coyote
  "rolling-thunder": { photo: PHOTOS.dylan, text: "Bob Dylan’s tour of 1975, with many musicians and friends, in small halls." },
  shepard: { photo: PHOTOS.shepard },
  farmhouse: { drawing: "farmhouse", text: "She saw it from the road, at night, and nobody stopped." },
  "real-coyote": { photo: PHOTOS.coyote, text: "A wild animal of North America, like a small wolf." },
  jaco: { photo: PHOTOS.jaco },
  fretless: { drawing: "fretless", text: "Frets are the metal lines across the neck of a guitar. Without them, the notes can slide." },
  beckett: { text: "The Irish writer of Waiting for Godot, a play where two men wait for somebody who never comes." },
  "village-gate": { text: "A jazz club in New York." },
  colt: { text: "A young male horse." },
  appaloosa: { photo: PHOTOS.appaloosa, text: "A horse with spots." },
  pulitzer: { text: "One of the most important American prizes for writing." },
  yeager: { photo: PHOTOS.yeager },
  "sound-barrier": { text: "Passing the speed of sound, about 1,200 kilometres an hour. Nobody was sure a plane could do it." },
  breakfast: { drawing: "breakfast", text: "The breakfast scene in the last verse." },
  predator: { text: "An animal that hunts other animals." },
  thumb: { text: "She is hitchhiking: standing by the road with her thumb up, asking for a ride." },
};
