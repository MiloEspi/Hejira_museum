import type { UIText } from "@/lib/i18n";
import { COMES_OUT, ENTERS, LEAVES, PAWNSHOPS } from "./path";

export type PlaceId = "street" | "room" | "pawnshops";
export type ThingId = "sweeties" | "tailor" | "shine" | "lost" | "handy" | "furry" | "teeth" | "leg" | "ginny" | "gold" | "guitar";

/** The three parts of the walk. `at` is where the button goes, in seconds of the song. */
export const PLACES: { id: PlaceId; from: number; at: number; name: UIText }[] = [
  { id: "street", from: 0, at: LEAVES, name: "The street" },
  { id: "room", from: ENTERS, at: 57.2, name: "Furry’s room" },
  { id: "pawnshops", from: COMES_OUT, at: PAWNSHOPS + 0.6, name: "The pawnshops" },
];
export const placeAt = (second: number) => PLACES.findLastIndex(({ from }) => second >= from);

interface Thing {
  id: ThingId;
  place: PlaceId;
  name: UIText;
  /** The second of the walk from where it is seen best */
  at: number;
  /** The line that names it, and the last one that is heard */
  line: string;
  until: string;
  text: UIText;
}

export const THINGS: Thing[] = [
  { id: "sweeties", place: "street", name: "Sweeties’ Snack Bar", at: 24.8, line: "Sweeties' Snack Bar boarded up now", until: "Sweeties' Snack Bar boarded up now", text: "It was a real place, on the north side of Beale Street, almost across from the tailor. Today there is nothing on that piece of ground. The pink sign is ours." },
  { id: "tailor", place: "street", name: "Egles the Tailor", at: 28.3, line: "And Egles the Tailor and the Shine Boy's gone", until: "And Egles the Tailor and the Shine Boy's gone", text: "The sign said Eggleston. In December 1976 a Memphis newspaper noticed that she had cut the name, so that it fits the rhythm. You can still read it in the photograph of the empty street, further down." },
  { id: "shine", place: "street", name: "The Shine Boy", at: 30.4, line: "And Egles the Tailor and the Shine Boy's gone", until: "And Egles the Tailor and the Shine Boy's gone", text: "A place to have your shoes shined. The same newspaper says it was on the street when she came. We don’t know who worked there. In the South, grown Black men were often called “boy” too." },
  { id: "lost", place: "street", name: "The houses that are gone", at: 34.4, line: "Old Beale Street is coming down", until: "Old Beale Street is coming down", text: "From 1969 the city knocked down the blocks around Beale and called it renewal. One history counts 474 buildings. Another says that 625 became 65. When a house goes, its wallpaper can stay on the wall next door. This wall is our drawing." },
  { id: "handy", place: "street", name: "W. C. Handy", at: 43.4, line: "Handy's cast in bronze", until: "And the click of high heeled shoes", text: "He didn’t invent the blues. He heard them, wrote them down and sold them as sheet music, and so they travelled far from this street. The statue has been in this park since 1960, with the trumpet pointing at the ground." },
  { id: "furry", place: "room", name: "Furry Lewis", at: 57.2, line: "Old Furry sings the blues", until: "Propped up in his bed", text: "He was past eighty and could hardly see. He received people in bed, with the guitar, and slid a small metal tube along the strings. He didn’t live on Beale: his home was some streets away, on Mosby Street. The door between the two is ours." },
  { id: "teeth", place: "room", name: "His teeth", at: 60, line: "With his dentures and his leg removed", until: "With his dentures and his leg removed", text: "He was at home and in bed, so he had taken them out. In what we have read about the visit, only the song mentions them. The glass is ours. The crate is not: a writer who came to see him years before saw one used as a table." },
  { id: "leg", place: "room", name: "His leg", at: 62.3, line: "With his dentures and his leg removed", until: "With his dentures and his leg removed", text: "In 1916 he was riding a freight train in Illinois and his foot was caught between two cars. He was 23, or perhaps 17. With an artificial leg he played on stages and boats, and swept the streets of Memphis for some forty years." },
  { id: "ginny", place: "room", name: "Ginny", at: 66.4, line: "And Ginny's there", until: "She's the old man's angel overseer", text: "We looked for her and didn’t find who she was. All we know is in these three lines: she was kind, she shared his beer, and she looked after him. So we drew her from behind. The wings are only a shadow." },
  { id: "gold", place: "pawnshops", name: "The gold teeth", at: 88.6, line: "Pawn shops glitter like gold tooth caps", until: "Old Beale Street's carcass", text: "You left a watch or a trumpet, and they lent you a few dollars. If you couldn’t pay it back, they sold it. In 1968 there were some eight or ten of these shops in three blocks. In 1976 some of them were still open." },
  { id: "guitar", place: "pawnshops", name: "The cheap guitars", at: 105.4, line: "Blue and silver sparkling drums", until: "Aimed at the hot blood of being no one", text: "One of them could have been his. When the writer Stanley Booth met Furry, his own guitar was in a pawnshop on Beale Street. He needed sixteen dollars to get it back." },
];

/** Where each thing is: x, height and metres down the street, from one corner to the other */
export const BOXES: { thing: ThingId; from: [number, number, number]; to: [number, number, number]; indoors?: true }[] = [
  { thing: "sweeties", from: [7.9, 0, 6], to: [9, 8.2, 15] },
  { thing: "tailor", from: [-9, 0, 4.4], to: [-7.9, 3.4, 10] },
  { thing: "shine", from: [-9, 0, 10.1], to: [-6.2, 5.2, 18] },
  { thing: "lost", from: [-21, 0, 29.8], to: [-8, 9, 30] },
  { thing: "handy", from: [13.2, 0, 32.8], to: [15.8, 5, 35.2] },
  { thing: "furry", from: [11, 0.6, 47.75], to: [11.3, 1.62, 49.2], indoors: true },
  { thing: "teeth", from: [10.05, 0, 47.4], to: [10.45, 0.84, 48.4], indoors: true },
  { thing: "leg", from: [11.8, 0, 46.15], to: [12.1, 0.95, 46.7], indoors: true },
  { thing: "ginny", from: [10.35, 0, 50.15], to: [10.75, 1.42, 51.35], indoors: true },
  { thing: "gold", from: [-9, 0, 52], to: [-7.9, 4.4, 63] },
  { thing: "guitar", from: [7.9, 0, 54], to: [9, 4.4, 66] },
];
