import type { EncounterData } from "./encounters";
import { PHOTOS } from "./photos";

const LIBRARY = "https://jonimitchell.com/library/view.cfm?id=";
const OTTAWA = { name: "Doug Fischer, Ottawa Citizen, 2006", url: `${LIBRARY}1459` };

/** The people (and one bird) of the second half of the record. */
export const SOLO_ENCOUNTERS: Record<string, EncounterData> = {
  hejira: {
    navLabel: "The Bassist",
    name: "Jaco Pastorius",
    role: "Bass player",
    years: "1951 – 1987",
    lead: "He told everybody that he was the greatest bass player in the world. It was an annoying thing to say, and he was probably right.",
    portrait: PHOTOS.jacoSeated,
    interludeAfter: "knife",
    chapters: [
      {
        id: "beach",
        date: "1951 – 1970",
        title: "The boy they called Mowgli",
        paragraphs: [
          "John Francis Pastorius III was born in Pennsylvania and grew up near Fort Lauderdale, Florida, mostly in trees, in the sea, and {without a shirt}. His brother called him {Mowgli|mowgli}. Their father was a singer and drummer, nearly always away on the road. Jaco was going to be a drummer too, until he hurt his wrist playing football at thirteen.",
          "So he moved to the bass. He saved up for {a double bass|double-bass}, the big wooden kind. One morning he found it {cracked by the damp air}. He traded it for a second-hand electric one, a Fender from 1962. The Florida weather couldn’t hurt that. But it was a machine for playing one clean note after another, and he wanted to sing.",
        ],
        photos: [PHOTOS.jacoSeated],
      },
      {
        id: "knife",
        date: "The early 1970s",
        title: "The knife",
        paragraphs: [
          "An electric bass has {frets|frets}, thin metal bars across the neck. They tell your finger where the notes are, and they keep the notes apart. Jaco {took them out with a knife}. He filled the empty lines with wood paste and painted the neck with epoxy, the hard varnish people put on boats.",
          "What he had now was an electric bass that could {slide between the notes|slide-notes}, like a voice does, or a cello. And nothing was left to show him the way. If his finger was two millimetres off, everybody would hear it. He practised until it never was.",
        ],
        photos: [PHOTOS.bassOfDoom],
      },
      {
        id: "greatest",
        date: "1975 – 1979",
        title: "Good evening, I’m the greatest",
        paragraphs: [
          "He went up to Joe Zawinul after a concert in Miami. Zawinul ran {Weather Report|weather-report}, the most admired electric jazz band there was. Jaco gave his full name and said he was the greatest bass player in the world. Zawinul wasn’t interested. Later he heard a tape, and Jaco got the job.",
          "Joni, meanwhile, was having the same argument with one bass player after another. She wanted the bass to {leave the bottom} of the music now and then, go up, say something, and come back. They told her that wasn’t how it was done. Then Robben Ford, a guitarist from her band, played her a record by a man from Florida. When he came to the studio, it was John Guerin who said it: she must love this guy, he {almost never plays the root|root}.",
          "She did. He was loud, rude, and wonderful company. Before a concert in 1976 he decided that {her new amplifier|amplifier} was better than his, and took it. She went on stage with a tiny one, and could hardly hear herself, and has told the story ever since as if it were a present.",
        ],
        photos: [PHOTOS.jaco1979],
      },
      {
        id: "sign",
        date: "1982 – 1987",
        title: "A sign written by hand",
        paragraphs: [
          "In 1982 doctors gave a name to what was happening to him: {bipolar disorder|bipolar}. He was drinking too, and taking cocaine. He lost the band and the record company, and then his home. In a teaching film from 1985, the man who had changed the instrument says that he is always being praised, and that {he wishes somebody would give him a job}.",
          "Joni saw him for the last time by accident. She was in New York, looking for somewhere to eat, and across the street was a little place with his name on a sign, {written by hand}. There were about ten people inside. He held on to her like a man drowning. They tried to play together, and it didn’t work.",
          "In September 1987 he was turned away from a club near his old home in Florida, and {a man who worked there beat him}. He never woke up. He was thirty-five.",
        ],
        photos: [PHOTOS.jaco],
      },
    ],
    closing: {
      title: "The voice underneath",
      paragraphs: [
        "He thought that “Hejira” was the first thing they ever did together. Play it once and listen only to him. {He hardly keeps time}. He waits until she has finished a line, and then he says something, low and slightly bent, like a friend in the passenger seat who has been thinking about it.",
        "He is on four of the nine songs: “Coyote,” “Hejira,” “Black Crow” and “Refuge of the Roads.” Joni has said that she {can’t imagine the record without him}. It is a strange thing to be told about a man who arrived when the songs were already finished.",
      ],
    },
    sources: [
      { name: "Joni Mitchell on Jaco, Musician, 1987", url: `${LIBRARY}1756` },
      { name: "Rick Suchow, “Jaco at 60”", url: `${LIBRARY}2450` },
      OTTAWA,
      { name: "Wikipedia, “Jaco Pastorius”", url: "https://en.wikipedia.org/wiki/Jaco_Pastorius" },
    ],
  },

  sharon: {
    navLabel: "The Friend",
    name: "Sharon Bell",
    role: "A friend from childhood",
    years: "Maidstone, Saskatchewan",
    lead: "The song is a letter, and this is who it’s for. One of the two girls wanted to be a singer. The other one wanted a farm.",
    portrait: { src: "/illustrations/ref/sharon-bell.svg", width: 800, height: 600, alt: "Sharon Bell, drawn from behind on her farm at sunset, holding the letter" },
    interludeAfter: "maidstone",
    chapters: [
      {
        id: "maidstone",
        date: "The 1940s",
        title: "A town with a train",
        paragraphs: [
          "Maidstone is a small town on {the prairie|prairie}, the flat farm country in the middle of Canada. Joni lived there as a little girl, when her name was {Joan Anderson}. She still remembers the train coming round the bend, and the sun turning {the grain elevators|elevators} pink on the other side of the road.",
          "In a place like that a wedding is the best show there is. She says in the song that she went to all of them. At home there was a game, with a girl called Marilyn McGee: bride and groom. Joni has said that she {always had to be the groom}.",
        ],
        photos: [PHOTOS.maidstone],
      },
      {
        id: "ferry",
        date: "1976",
        title: "A long day in New York",
        paragraphs: [
          "Somebody had stolen a guitar of hers, so she took {the ferry|staten-ferry} to Staten Island, to a shop called Mandolin Brothers. She left with {a mandocello|mandocello} from 1915 and an old Martin guitar. “Mandolin” sings better. On the way she passed {a wedding dress|dress} in a shop window.",
          "Stan Jay, who sold her the instruments, always said that she started the song {on the boat back}. What she remembers is the hotel, late at night, at the end of too much of a day: the ferry, the shop, a fortune teller, and {cocaine|cocaine}. It came out as a letter, more than eight minutes long and with no chorus, to somebody she hadn’t seen since they were teenagers.",
        ],
        photos: [PHOTOS.statenFerry],
      },
      {
        id: "record",
        date: "After 1976",
        title: "A record for the family",
        paragraphs: [
          "Then the song came out, and Sharon did something about it. She went to {a studio in Saskatoon|saskatoon} and recorded songs of her own. She had always had a beautiful voice, Joni says. It wasn’t to sell. She wanted a record {to give to her family and friends}.",
          "We don’t know much more about her, and there is a good reason. She is a private person who opened a door one day and found herself in a famous song. She didn’t ask to be there.",
        ],
        photos: [PHOTOS.saskatchewan],
      },
    ],
    closing: {
      title: "Who got the better life?",
      paragraphs: [
        "Years later Joni put it plainly. She thought that Sharon {resented her fame}, and she knew that she {envied Sharon’s family}. That is only one side of it. It is also a very normal thing to feel about an old friend.",
        "It would be easy to say that one of them was brave and the other one was safe. The song never does. Joni is the one who can’t walk past a white dress, and who pays a stranger to tell her that love is coming. And at the end nobody has lost. Sharon has the farm, and {still sings}. Joni has the songs, and {still looks at the land}.",
      ],
    },
    sources: [
      OTTAWA,
      { name: "New York Observer, on Mandolin Brothers", url: `${LIBRARY}1893` },
      { name: "Reader’s Digest, 2005", url: `${LIBRARY}1317` },
      { name: "CBC, on Joni’s places in Canada", url: `${LIBRARY}6003` },
      { name: "Songfacts, “Song for Sharon”", url: "https://www.songfacts.com/facts/joni-mitchell/song-for-sharon" },
    ],
  },

  "black-crow": {
    navLabel: "The Bird",
    name: "The crow",
    role: "Corvus brachyrhynchos",
    years: "Lives about eight years",
    lead: "She saw one from a window in British Columbia and recognised somebody.",
    portrait: PHOTOS.crow,
    chapters: [
      {
        id: "house",
        date: "From 1971",
        title: "A good place to hide",
        paragraphs: [
          "After she and {James Taylor|taylor} broke up, Joni bought a place on {the Sunshine Coast|sunshine-coast}, north of Vancouver: a little stone house that she has compared to {a monastery}. She wanted somewhere to go away and hide. In those days her neighbours were fishermen without much money. There were trees down to the water, and there were crows.",
          "It was so good for hiding that it was hard to come out again. No road goes from there to Vancouver, so everything {begins with a ferry|ferry-bc}. When Los Angeles called, she might need a boat, a car, {a plane with floats|pontoon}, a taxi and a train, one after another. She has said that the song is quite literal about this. It’s a timetable.",
        ],
        photos: [PHOTOS.sunshineCoast, PHOTOS.horseshoeBay],
      },
      {
        id: "shiny",
        date: "What everybody knows",
        title: "Every shiny thing",
        paragraphs: [
          "Everybody knows that crows steal {shiny things}. Joni got the idea for the song from watching one dive for something bright. It’s a weakness, she said, that she could understand.",
          "The trouble is that it may not be true. In 2014 scientists in England left little piles of screws, rings and foil next to some food, and waited for {magpies|magpie}, the crow’s most famous thief of a cousin. In sixty-four tests the birds touched the objects {twice}. If anything, the bright things made them nervous.",
          "What crows really are is {curious}. A young one will pick up anything once, to see what it is. They can recognise a human face and remember it. They live in families, and the older children stay at home for years to help with the new ones. It’s a better life than the one in the song.",
        ],
        photos: [PHOTOS.crow, PHOTOS.magpie],
      },
      {
        id: "cape",
        date: "Winter 1976",
        title: "The cape",
        paragraphs: [
          "The other crow in this story is Joni. When she went out on the frozen lake in Madison she had {black skates}, a long black skirt and a black fur cape. The plan was to look like a girl in an old Dutch picture. Then she opened her arms, and the wind got into the cape, and {pushed her across the ice} like a sail.",
          "They got the pretty picture too. She liked the others better, the unruly ones, where she looked like {a crow with an attitude}. She put them in the record.",
        ],
        photos: [PHOTOS.mendotaIce],
      },
    ],
    closing: {
      title: "The bird and the bright thing",
      paragraphs: [
        "Look at the order of the words in the third verse. First {illumination}, then {corruption}, and then all that diving. She has been given a lot of bright things by 1976: gold records, a house with a pool, everybody’s attention. She isn’t complaining. She is saying that she sees one, and down she goes.",
        "{There are no drums} on this track. Joni’s guitar hammers, Jaco’s bass runs around under it, and Larry Carlton’s electric guitar cries over the top. It’s the only road song on the record that sounds as if it might not find anywhere to land.",
      ],
    },
    sources: [
      OTTAWA,
      { name: "Corvid Research, “Do crows collect shiny objects?”", url: "https://corvidresearch.blog/2015/12/04/crow-curiosities-do-crows-collect-shiny-objects/" },
      { name: "CBC, on Joni’s places in Canada", url: `${LIBRARY}6003` },
      { name: "Rock Photo, “The making of the Hejira cover”", url: `${LIBRARY}565` },
      { name: "Wikipedia, “American crow”", url: "https://en.wikipedia.org/wiki/American_crow" },
    ],
  },

  "blue-motel": {
    navLabel: "The Drummer",
    name: "John Guerin",
    role: "Drummer",
    years: "1939 – 2004",
    lead: "He is the man she’s running away from on this record. He is also the man playing the drums.",
    portrait: PHOTOS.guerin,
    chapters: [
      {
        id: "folk-singer",
        date: "1939 – 1973",
        title: "What am I doing with a folk singer?",
        paragraphs: [
          "He was born in Hawaii and grew up in San Diego, and by his early thirties he had played for everyone: {Thelonious Monk|monk}, Frank Sinatra, Ella Fitzgerald, Frank Zappa. He spent a few months in the Byrds. You have probably heard him without knowing it. Those are his drums at the beginning of {Hawaii Five-O|five-o}.",
          "In 1973 Joni’s drummer gave up. He was a good one, but he told her that he {couldn’t play this music}, and that she needed somebody from jazz. She went round the clubs until she found Guerin. He asked himself what he was doing with a folk singer. Then he heard her play, and decided that she was {an orchestra on one guitar}.",
        ],
        photos: [PHOTOS.guerin],
      },
      {
        id: "rings",
        date: "1973 – 1975",
        title: "The rings",
        paragraphs: [
          "They fell in love while they were making {Court and Spark|court-and-spark}, which became the biggest record of her life. He moved into her house in Los Angeles with his drums and his jazz albums. She was a very complicated person, he said, and he was a pretty simple one, and it did her good. A friend of theirs counted {six or seven break-ups} in five years.",
          "In 1975 they were engaged, and kept it quiet. Joni {designed the rings} herself: gold, with a sign on them that was supposed to mean a lasting relationship. That November she went off to play one night with {Bob Dylan’s tour|rolling-thunder}. She stayed for weeks, and there she met {Sam Shepard|shepard}.",
        ],
        photos: [PHOTOS.dylan],
      },
      {
        id: "motel",
        date: "Spring 1976",
        title: "A room by the sea",
        paragraphs: [
          "In February they had a fight so bad that the rest of a big tour was {cancelled}. She drove to Maine with two friends, and then down the coast by herself. Outside Savannah she stopped at the DeSoto Beach Motel, an old place on {Tybee Island|tybee} where you could cook in your room. She filled it with vitamins and health food, and in the mornings she {ran on the beach} to get the winter out of her body.",
          "She stayed long enough to write him this. It took a couple of nights. It’s a slow, smoky song, the kind a singer does leaning on a piano, and it’s a joke, and she means it. {Don’t find anybody else}. I’m coming home.",
        ],
        photos: [PHOTOS.tybee],
      },
    ],
    closing: {
      title: "The peace talks",
      paragraphs: [
        "At the end she proposes a deal, in some neutral café: he gives up the other women, and she gives up the road. As far as anybody knows, {neither of them signed}. She came home, and went into the studio to record nine songs, about half of them with him in them. And {she called him to play the drums}.",
        "He came. That may be the most surprising thing about this record. He went on working for almost thirty years, on hundreds of other people’s albums, and died in 2004. One of Joni’s friends has said that he was the one man she {never said anything bad about}. You could argue with that. But she let him keep the time.",
      ],
    },
    sources: [
      { name: "John Guerin Discography, on Joni and John", url: `${LIBRARY}3000` },
      { name: "Cincinnati Post, interview with Guerin, February 1976", url: `${LIBRARY}5251` },
      OTTAWA,
      { name: "Wikipedia, “John Guerin”", url: "https://en.wikipedia.org/wiki/John_Guerin" },
    ],
  },

  refuge: {
    navLabel: "The Teacher",
    name: "Chögyam Trungpa",
    role: "Buddhist teacher",
    years: "1939 – 1987",
    lead: "She went in looking down on him. She came out, for three days, without the person who does the looking.",
    portrait: PHOTOS.trungpa,
    interludeAfter: "fifteen-minutes",
    chapters: [
      {
        id: "mountains",
        date: "1939 – 1960",
        title: "Over the mountains",
        paragraphs: [
          "He was a small child in the east of Tibet when monks recognised him as {the eleventh Trungpa|tulku}, the new life of a teacher who had died. He was brought up to lead monasteries. He was twenty when he had to run. The Chinese army had taken the country, and in April 1959 he set out for India {over the Himalayas}.",
          "About three hundred people joined him on the way. It took nine months. They walked at night and got lost. They crossed a great river {under fire}, and only about seventy got to the other side. In the last mountains there was nothing left to eat, so they ate {their leather belts and bags}. So he knew something about {leaving honourably|hijra}, too.",
        ],
        photos: [PHOTOS.trungpa],
      },
      {
        id: "suit",
        date: "1963 – 1974",
        title: "A suit and a drink",
        paragraphs: [
          "He studied at Oxford, and started {a Buddhist centre in Scotland|samye-ling}. In 1969 he drove a car into the front of {a joke shop}, which is true, and was partly paralysed for the rest of his life. He decided that robes were part of the problem: people looked at the robes. He gave up his vows as a monk, put on a suit, and married one of his students, who was sixteen.",
          "Then he went to America. In Boulder, Colorado, he opened a school, Naropa, where {Allen Ginsberg|ginsberg} taught poetry. He was quick, funny, and brilliant at explaining things, and he drank so much that he sometimes had to be carried. He called his way of teaching {crazy wisdom|crazy-wisdom}. For a lot of young Americans he was the first person who made Buddhism sound like something you could do on a Tuesday.",
        ],
        photos: [PHOTOS.samyeLing, PHOTOS.ginsberg],
      },
      {
        id: "door",
        date: "1975",
        title: "The locked door",
        paragraphs: [
          "There is another side, and it has to be told. At a retreat in the autumn of 1975 the poet {W. S. Merwin|merwin} and his partner, Dana Naone, left a party and locked themselves in their room. Trungpa ordered his guards to fetch them. They {broke in}, took them downstairs by force, and stripped them in front of everybody. She was shouting for somebody to call the police. {Nobody did}.",
          "He also slept with many of his students. Some of them were {minors}, and some have described being abused. Former members of his community have been talking about it for years, and about the men who led it after him. When Joni sings that he drank and womanized, she’s telling the truth, but it’s the short version.",
        ],
        photos: [PHOTOS.naropa],
      },
      {
        id: "fifteen-minutes",
        date: "Spring 1976",
        title: "Fifteen minutes",
        paragraphs: [
          "A few months after that, Joni was taken to see him. She didn’t want to go. He asked her if she believed in God. She took out {her cocaine|cocaine}, said that this was her god and this was her prayer, and {took some in front of him}. He didn’t seem to mind. She noticed his nose, and his breathing, which had gone slow and strange. They argued. He told her to stop analysing herself. She said that she was an artist, and it was her job.",
          "She walked out of his office and something was missing. For {three days} the voice in her head that said “I” had stopped. She wasn’t thinking about herself, or how she looked, or what anybody meant. It came back when she thought: oh, my God, {he has enlightened me}. That was the first sentence with “me” in it, and it was over.",
          "She has said that this was the end of her cocaine habit. The dates don’t quite agree. In one interview it happens before Easter, and in another it’s on the way home, after three days as his guest. She {tells it the same way} every time, though.",
        ],
        photos: [],
      },
    ],
    closing: {
      title: "“Really?”",
      paragraphs: [
        "About ten years later she heard that he was dying, and went to say thank you. He was the colour of wax, and his eyes were empty. She bent down and told him about her three days. The light came back into his face for a second. {“Really?”} he said. Then it went away again.",
        "It isn’t a comfortable story, and the song doesn’t pretend that it is: the bad things are in the second line. He {hurt people}. He also gave her something that she was still grateful for thirty years later. Both are true, and you don’t have to add them up. She didn’t stay with him, in any case. She got back in the car.",
      ],
    },
    sources: [
      { name: "Reader’s Digest, 2005", url: `${LIBRARY}1317` },
      { name: "Joni on Trungpa, several interviews", url: `${LIBRARY}2658` },
      OTTAWA,
      { name: "Wikipedia, “Chögyam Trungpa”", url: "https://en.wikipedia.org/wiki/Ch%C3%B6gyam_Trungpa" },
    ],
  },
};
