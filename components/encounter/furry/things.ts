import type { UIText } from "@/lib/i18n";
import { DOORS, HIS_SIDE, LEAVES, NIGHT, PAWNSHOPS } from "./path";

export type PlaceId = "street" | "room" | "pawnshops" | "drink" | "daisies" | "dislike" | "ghosts" | "limousine" | "versions";
export type ThingId =
  | "sweeties" | "tailor" | "shine" | "lost" | "handy" | "furry" | "teeth" | "leg" | "ginny" | "gold" | "guitar"
  | "bring" | "spiel" | "one-song" | "new-daisy" | "old-daisy" | "parking" | "finger" | "laugh" | "welcome"
  | "songs" | "full" | "empty" | "darktown" | "thieves" | "houses" | "limo" | "hers" | "his" | "harmonica";

/** The parts of the walk. `at` is where the button goes, in seconds of the song. `indoors` are the ones in his room. */
export const PLACES: { id: PlaceId; from: number; at: number; name: UIText; indoors?: true }[] = [
  { id: "street", from: 0, at: LEAVES, name: "The street" },
  { id: "room", from: DOORS[0].in, at: 57.2, name: "Furry’s room", indoors: true },
  { id: "pawnshops", from: DOORS[0].out, at: PAWNSHOPS + 0.6, name: "The pawnshops" },
  { id: "drink", from: DOORS[1].in, at: 118.8, name: "Smoke and drink", indoors: true },
  { id: "daisies", from: DOORS[1].out, at: 149.6, name: "The two Daisys" },
  { id: "dislike", from: DOORS[2].in, at: 188.4, name: "“I don’t like you”", indoors: true },
  { id: "ghosts", from: DOORS[2].out, at: 213.6, name: "The ghosts" },
  { id: "limousine", from: NIGHT.gone, at: 252.6, name: "The limousine" },
  { id: "versions", from: DOORS[3].in, at: 277, name: "Two versions", indoors: true },
];
export const placeAt = (second: number) => PLACES.findLastIndex(({ from }) => second >= from);

interface Thing {
  id: ThingId;
  place: PlaceId;
  name: UIText;
  /** The second of the walk from where it is seen best */
  at: number;
  /** The line that names it, and the last one that is heard. A number when the song says it more than once: the place of the line, from 0. The harmonica has no words. */
  line?: string | number;
  until?: string | number;
  text: UIText;
  /** A real photograph. It takes the place of the drawing, as it is. */
  photo?: { src: string; alt: UIText; credit: string; url: string };
}

export const THINGS: Thing[] = [
  { id: "sweeties", place: "street", name: "Sweeties’ Snack Bar", at: 24.8, line: "Sweeties' Snack Bar boarded up now", until: "Sweeties' Snack Bar boarded up now", text: "It was a real place, on the north side of Beale Street, almost across from the tailor. Today there is nothing on that piece of ground. The pink sign is ours." },
  { id: "tailor", place: "street", name: "Egles the Tailor", at: 28.3, line: "And Egles the Tailor and the Shine Boy's gone", until: "And Egles the Tailor and the Shine Boy's gone", text: "The sign said Eggleston. In December 1976 a Memphis newspaper noticed that she had cut the name, so that it fits the rhythm. You can still read it in the real photograph of the street, in the part of the ghosts." },
  { id: "shine", place: "street", name: "The Shine Boy", at: 30.4, line: "And Egles the Tailor and the Shine Boy's gone", until: "And Egles the Tailor and the Shine Boy's gone", text: "A place to have your shoes shined. The same newspaper says it was on the street when she came. We don’t know who worked there. In the South, grown Black men were often called “boy” too." },
  { id: "lost", place: "street", name: "The houses that are gone", at: 34.4, line: "Old Beale Street is coming down", until: "Old Beale Street is coming down", text: "From 1969 the city knocked down the blocks around Beale and called it renewal. One history counts 474 buildings. Another says that 625 became 65. When a house goes, its wallpaper can stay on the wall next door. This wall is our drawing." },
  { id: "handy", place: "street", name: "W. C. Handy", at: 43.4, line: "Handy's cast in bronze", until: "And the click of high heeled shoes", text: "He didn’t invent the blues. He heard them, wrote them down and sold them as sheet music, and so they travelled far from this street. The statue has been in this park since 1960, with the trumpet pointing at the ground." },
  { id: "furry", place: "room", name: "Furry Lewis", at: 57.2, line: "Old Furry sings the blues", until: "Propped up in his bed", text: "He was past eighty and could hardly see. He received people in bed, with the guitar, and slid a small metal tube along the strings. He didn’t live on Beale: his home was some streets away, on Mosby Street. The door between the two is ours." },
  { id: "teeth", place: "room", name: "His teeth", at: 60, line: "With his dentures and his leg removed", until: "With his dentures and his leg removed", text: "He was at home and in bed, so he had taken them out. In what we have read about the visit, only the song mentions them. The glass is ours. The crate is not: a writer who came to see him years before saw one used as a table." },
  { id: "leg", place: "room", name: "His leg", at: 62.3, line: "With his dentures and his leg removed", until: "With his dentures and his leg removed", text: "In 1916 he was riding a freight train in Illinois and his foot was caught between two cars. He was 23, or perhaps 17. With an artificial leg he played on stages and boats, and swept the streets of Memphis for some forty years." },
  { id: "ginny", place: "room", name: "Ginny", at: 66.4, line: "And Ginny's there", until: "She's the old man's angel overseer", text: "We looked for her and didn’t find who she was. All we know is in these three lines: she was kind, she shared his beer, and she looked after him. So we drew her from behind. The wings are only a shadow." },
  { id: "gold", place: "pawnshops", name: "The gold teeth", at: 88.6, line: "Pawn shops glitter like gold tooth caps", until: "Old Beale Street's carcass", text: "You left a watch or a trumpet, and they lent you a few dollars. If you couldn’t pay it back, they sold it. In 1968 there were some eight or ten of these shops in three blocks. In 1976 some of them were still open." },
  { id: "guitar", place: "pawnshops", name: "The cheap guitars", at: 105.4, line: "Blue and silver sparkling drums", until: "Aimed at the hot blood of being no one", text: "One of them could have been his. When the writer Stanley Booth met Furry, his own guitar was in a pawnshop on Beale Street. He needed sixteen dollars to get it back." },
  { id: "bring", place: "drink", name: "What you had to bring", at: 122.6, line: "You bring him smoke and drink and he'll play for you", until: "You bring him smoke and drink and he'll play for you", text: "A bottle of Jack Daniel’s and a carton of cigarettes. That was the deal, says a Canadian newspaper: she brought them, and he sang a few songs for her." },
  { id: "spiel", place: "drink", name: "The old showman", at: 128.2, line: "It's mostly muttering now and sideshow spiel", until: "It's mostly muttering now and sideshow spiel", text: "When he was young he played in medicine shows. The music brought people together, and then a man sold them a bottle that cured everything. His fast talk is the “spiel.” Furry still knew how to do it." },
  { id: "one-song", place: "drink", name: "The one song", at: 134.6, line: "But there was one song he played", until: "I could really feel", text: "She doesn’t say which one. We looked for its name in three articles about the two of them, and none of them gives it. So here nothing tells you either. Only the room gets darker around him." },
  { id: "new-daisy", place: "daisies", name: "The New Daisy", at: 150.6, line: "There's a double bill murder at the New Daisy", until: "There's a double bill murder at the New Daisy", text: "Two films for one ticket, and murder in both. We don’t know which films they were: the words under the name are ours. The cinema is real, and the building is still there." },
  { id: "old-daisy", place: "daisies", name: "The old Daisy", at: 156, line: "The old girl's silent across the street", until: "Silent staring at her stolen name", text: "She was here first, with her arch like half a sunflower. Then the new one came and took her name. In the song she waits for the machine that will knock her down. It never came for her: she is still standing." },
  { id: "parking", place: "daisies", name: "Where there were houses", at: 177.8, line: "To parking lots and shopping malls", until: "As they tear down old Beale Street", text: "The law had called Beale Street a historic place in 1966. Three years later the machines began with the blocks around it. People used to live there. This car park and its sign are our drawing of what she sings." },
  { id: "finger", place: "dislike", name: "The finger", at: 189.4, line: "He points a bony finger at you and says", until: "\"I don't like you\"", text: "He did say it, and not only in the song. Her own manager told Rolling Stone in 1977: Furry told her that he didn’t like her." },
  { id: "laugh", place: "dislike", name: "Those who laugh", at: 195.6, line: "Everybody laughs as if it's the old man's standard joke", until: "Everybody laughs as if it's the old man's standard joke", text: "We don’t know who else was in the room. None of the articles says it, so these two are invented. They think it is part of the show. She is the only one who believes him." },
  { id: "welcome", place: "dislike", name: "The bottle again", at: 201.2, line: "But it's true", until: "We're only welcome for our drink and smoke", text: "The same bottle as before, but now she sees it in another way. She brought a present, and it was the price of the ticket. And she says “we”: she puts herself among the visitors." },
  { id: "songs", place: "ghosts", name: "The music she didn’t know", at: 216, line: "W. C. Handy I'm rich and I'm fey", until: "And I'm not familiar with what you played", text: "She says it to the statue, and she doesn’t pretend. These are three of his songs. “Beale Street Blues” is a goodbye to this street, from some sixty years before hers. The shop is our drawing." },
  { id: "full", place: "ghosts", name: "A real night, 1939", at: 238, line: "Ghosts of the darktown society", until: "Dancing it up and making deals", text: "This is a photograph, and not a drawing. People arrive at a cinema on Beale Street in October 1939. She was imagining, but not very much: they had been here, and dressed like this.", photo: { src: "/photos/furry/beale-1939.webp", alt: "Men and women in hats and coats gather under the lamp of a cinema entrance", credit: "Marion Post Wolcott, 1939. Library of Congress", url: "https://commons.wikimedia.org/wiki/File:Entrance_to_a_movie_house,_Beale_Street,_Memphis,_Tennessee,..._(3110574828).jpg" } },
  { id: "empty", place: "ghosts", name: "The real street, empty", at: 226, line: "Looking up and down old Beale Street", until: "Looking up and down old Beale Street", text: "Another corner of the same street, before they rebuilt it for visitors. Our street begins here. Look for the name of the tailor: Eggleston.", photo: { src: "/photos/furry/beale-empty.webp", alt: "Beale Street with boarded-up buildings on both sides and nobody on the pavement", credit: "Historic American Buildings Survey, Library of Congress", url: "https://commons.wikimedia.org/wiki/File:FROM_FOURTH_STREET,_LOOKING_WEST_-_Beale_Street_Historic_District,_Memphis,_Shelby_County,_TN_HABS_TENN,79-MEMPH,6-2.tif" } },
  { id: "darktown", place: "ghosts", name: "“Darktown”", at: 232, line: "Ghosts of the darktown society", until: "Ghosts of the darktown society", text: "An old word for the part of a town where Black people lived. Songs used it a lot around 1910. It isn’t a respectful word, and today nobody would say it like that." },
  { id: "thieves", place: "limousine", name: "Hard luck", at: 254.6, line: "Why should I expect that old guy to give it to me true", until: "And time and other thieves", text: "He made records from 1927 to 1929. They didn’t sell enough to live on, and the next one came thirty years later. In between he swept the streets of this city. He had reasons not to trust a visitor." },
  { id: "houses", place: "limousine", name: "The little houses", at: 258.4, line: "While our limo is shining on his shanty street", until: "While our limo is shining on his shanty street", text: "A shanty is a poor house, badly made. We don’t know how his street really looked that day, so we drew wooden houses like many in the South: one room wide, with a porch to sit on." },
  { id: "limo", place: "limousine", name: "Her limousine", at: 262, line: "While our limo is shining on his shanty street", until: "While our limo is shining on his shanty street", text: "We only know about it because she sings it. She could have left it out. Look at its doors: they are so clean that the little houses are in them." },
  { id: "hers", place: "versions", name: "From her chair", at: 277, line: 37, until: "We're only welcome for our drink and smoke", text: "She went home and wrote it all down: the teeth, the leg, the finger, her own limousine. She says that he didn’t like her and that it was true, because they were only welcome for what they brought." },
  { id: "harmonica", place: "versions", name: "The harmonica", at: 280, text: "On the record it is Neil Young who plays it. We put it in Furry’s hands, and that is ours. One biography says that he learned it when he was young and played it in the streets of Memphis. Another says that he tried, and never got the hang of it." },
  { id: "his", place: "versions", name: "From his bed", at: HIS_SIDE + 4, line: 57, until: 58, text: "A year later he told Rolling Stone his side. She said that she wanted to hear about the old days, only for herself. Beale Street is everybody’s, but his name was his. She used it without asking, and gave him nothing. Her manager answered that the song doesn’t say his last name." },
];

/** Where each thing is: x, height and metres down the street, from one corner to the other. What is indoors is measured at the first door, and moves with the room; `visits` are the times that it is there. */
export const BOXES: { thing: ThingId; from: [number, number, number]; to: [number, number, number]; indoors?: true; visits?: number[]; night?: true }[] = [
  { thing: "sweeties", from: [7.9, 0, 6], to: [9, 8.2, 15] },
  { thing: "tailor", from: [-9, 0, 4.4], to: [-7.9, 3.4, 10] },
  { thing: "shine", from: [-9, 0, 10.1], to: [-6.2, 5.2, 18] },
  { thing: "lost", from: [-21, 0, 29.8], to: [-8, 9, 30] },
  { thing: "handy", from: [13.2, 0, 32.8], to: [15.8, 5, 35.2] },
  { thing: "furry", from: [11, 0.6, 47.75], to: [11.3, 1.62, 49.2], indoors: true, visits: [0] },
  { thing: "one-song", from: [11, 0.6, 47.75], to: [11.3, 1.62, 49.2], indoors: true, visits: [1] },
  { thing: "finger", from: [11, 0.6, 47.75], to: [11.3, 1.62, 49.7], indoors: true, visits: [2] },
  { thing: "thieves", from: [11, 0.6, 47.75], to: [11.3, 1.62, 49.2], indoors: true, visits: [3] },
  { thing: "bring", from: [10.7, 0.55, 49.1], to: [11, 1.05, 49.75], indoors: true, visits: [1] },
  { thing: "welcome", from: [10.7, 0.55, 49.1], to: [11, 1.05, 49.75], indoors: true, visits: [2, 3] },
  { thing: "laugh", from: [11.9, 0, 49.8], to: [12.2, 1.8, 51.45], indoors: true, visits: [2] },
  { thing: "teeth", from: [10.05, 0, 47.4], to: [10.45, 0.84, 48.4], indoors: true },
  { thing: "leg", from: [11.8, 0, 46.15], to: [12.1, 0.95, 46.7], indoors: true },
  { thing: "ginny", from: [10.35, 0, 50.15], to: [10.75, 1.42, 51.35], indoors: true },
  { thing: "gold", from: [-9, 0, 52], to: [-7.9, 4.4, 63] },
  { thing: "guitar", from: [7.9, 0, 54], to: [9, 4.4, 66] },
  { thing: "new-daisy", from: [7.9, 0, 76], to: [9, 9, 88] },
  { thing: "old-daisy", from: [-9, 0, 76], to: [-7.9, 9.6, 88] },
  { thing: "parking", from: [-18, 0, 88.2], to: [-10, 8, 105.5] },
  { thing: "songs", from: [-9, 0.3, 109.6], to: [-7.8, 3.2, 114.2] },
  { thing: "full", from: [-7, 0, 123.8], to: [7, 2.3, 133], night: true },
  { thing: "houses", from: [-9.6, 0, 138.4], to: [-8.8, 5.4, 158] },
  { thing: "limo", from: [-4.7, 0, 141.2], to: [-4.1, 1.8, 148.8] },
];
