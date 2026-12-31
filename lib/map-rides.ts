import type { Photo } from "./photos";
import { VENUE_PHOTOS } from "./map-venues";
import type { JourneySlug } from "./songs-data";

const COMMONS = "https://commons.wikimedia.org/wiki/File:";

export interface Ride {
  title: string;
  text: string[];
  cover: Photo;
  photos: Photo[];
  sources: { name: string; url: string }[];
}

export const RIDE_PHOTOS = {
  mercedes: {
    src: "/photos/map/rides/mercedes-280se.webp",
    width: 960,
    height: 640,
    alt: "A long white Mercedes with four round headlights and a star on the bonnet, parked on a brick drive",
    caption: "A white Mercedes 280SE from 1971. She bought hers in 1969.",
    credit: "Bretbmorgan. CC BY-SA 4.0",
    creditUrl: `${COMMONS}1971_280SE.jpg`,
    position: "center 60%",
  },
  cadillac: {
    src: "/photos/map/rides/cadillac-eldorado-1975.webp",
    width: 960,
    height: 639,
    alt: "A very long dark red convertible with its roof down, on the grass at a car show",
    caption: "A Cadillac Eldorado from 1975, the same kind as Dylan’s.",
    credit: "Greg Gjerdingen. CC BY 2.0",
    creditUrl: `${COMMONS}1975_Cadillac_Eldorado_(9684064256).jpg`,
    position: "center 60%",
  },
  greyhoundDog: {
    src: "/photos/map/rides/greyhound-window-1972.webp",
    width: 928,
    height: 618,
    alt: "A shop window with the word Greyhound and a drawing of a running dog. A small poodle with a red ribbon is sitting under it",
    caption: "A Greyhound office in Northern California, in May 1972. Two dogs, and only one of them is working.",
    credit: "Tomas Sennett, for the U.S. government. Public domain",
    creditUrl: `${COMMONS}NORTHERN_CALIFORNIA_-_NARA_-_542952.jpg`,
    position: "center 55%",
  },
  charter: {
    src: "/photos/map/rides/greyhound-charter-1974.webp",
    width: 928,
    height: 614,
    alt: "An old Greyhound bus with a sign that says Charter, beside a station, with people waiting to get on",
    caption: "A hired Greyhound in Fort Worth, Texas, in June 1974.",
    credit: "Charles O’Rear, for the U.S. government. Public domain",
    creditUrl: `${COMMONS}TRAIN_PASSENGERS_BOUND_FOR_ST._LOUIS,_MISSOURI,_BOARD_A_CHARTERED_BUS_IN_FORT_WORTH,_TEXAS._THE_INTER-AMERICAN_TRAIN..._-_NARA_-_556050.jpg`,
    position: "center 45%",
  },
} satisfies Record<string, Photo>;

/** What the little vehicle on the map really was, as far as anybody knows */
export const RIDES: Record<JourneySlug, Ride> = {
  thunder: {
    title: "A bus called Phydeaux",
    text: [
      "Say it aloud: it’s Fido, a name for a dog. It was a joke about Greyhound, the company whose buses cross the whole country with a running dog on the side. This bus had been rebuilt inside, and people said it cost $125,000.",
      "Dylan went in front in a red Cadillac with the roof down. Most of the people on the bus didn’t know which town was next.",
    ],
    cover: VENUE_PHOTOS.dylanGinsberg,
    photos: [RIDE_PHOTOS.cadillac, RIDE_PHOTOS.greyhoundDog],
    sources: [
      { name: "The Village Voice, 1975", url: "https://www.villagevoice.com/?p=715738" },
      { name: "a concert report of December 1975", url: "https://jonimitchell.com/library/view.cfm?id=4558" },
    ],
  },
  guerin: {
    title: "We don’t know",
    text: [
      "Thirty cities in forty-five days, and nobody seems to have written down what they travelled in. The bus on our map is a guess. It’s how most bands did it.",
      "The one in the picture is real, but it was for other people.",
    ],
    cover: RIDE_PHOTOS.charter,
    photos: [],
    sources: [],
  },
  solo: {
    title: "A white car called Bluebird",
    text: [
      "It was a Mercedes 280SE. She bought it in 1969 with her first royalties, the money that comes in when people buy your songs.",
      "It was a car that everybody looked at, and she had no driving licence. So she stayed behind the trucks. Truck drivers have signals for when the police are near.",
      "When people asked how she came to have such a car, she was driving it across the country for somebody else.",
    ],
    cover: RIDE_PHOTOS.mercedes,
    photos: [],
    sources: [
      { name: "Uncut", url: "https://jonimitchell.com/library/view.cfm?id=4408" },
      { name: "“Leaving the Dream”", url: "https://www.everand.com/article/736913927/Leaving-The-Dream" },
    ],
  },
};
