import { AUGUSTA, MONTREAL, TORONTO } from "./radio";

/**
 * What she sang differently in 1975, line by line: [the words on the record|what she sings that night].
 * The numbers are the lines of lib/lyrics.ts, all stanzas in a row.
 *
 * From Les Irvin, "The evolution of Coyote", jonimitchell.com, checked against the captions of each video.
 * Left out: spellings, a lone "and" or "the", and words where the two sources don't agree.
 * In the last verse of Montreal the captions and the timing give one line about the tides, not two, and a longer ending.
 */
export const SUNG_THAT_NIGHT: Record<string, Record<number, string>> = {
  [AUGUSTA]: {
    1: "We just come from [such different sets of circumstance|two sets of different circumstances]",
    4: "[You'll be brushing|Brushing] out a brood mare's tail",
    12: "Like stations [in|on] some relay",
    36: "I looked a coyote [right|] in the face",
    41: "Coyote was jumping [straight|] up and making passes",
    45: "And peeking thru [keyholes in|the] numbered doors",
    49: "[No|I've got no] regrets Coyote",
    52: "A [prisoner|victim] of the [|fine] white lines on the [|free] freeway",
  },
  [TORONTO]: {
    21: "Till we [turned into some|pulled into the] road house lights",
    23: "Locals were [up kicking and shaking|squirming and rocking] on the floor",
    24: "And the next thing I know[|, Coyote]",
    25: "[That coyote's|You're knocking] at my door",
    26: "[He pins|You pin] me in a corner and [he|you] won't take no",
    27: "[He drags me out on the|You drag me on that] dance floor",
    28: "And we're dancing [|so] close and slow",
    29: "[Now he's|You've] got a woman at home",
    30: "[He's got another woman down the hall|A woman for the night]",
    31: "[He seems to want me anyway|Now you want one for the day]",
    34: "[You|You know, you] just picked up a hitcher",
  },
  [MONTREAL]: {
    21: "Till we [turned into|came to] some road house lights",
    22: "[Where|And] a local band was playing",
    23: "Locals were up [kicking and shaking|shaking and kicking] on the floor",
    27: "He [drags me out on the|leads me on that] dance floor",
    29: "[Now he's|He's] got a woman at home",
    30: "[He's got another woman down the hall|A woman for the night]",
    31: "[He seems to want me anyway|And now he wants one for the day]",
    35: "A [prisoner|victim] of the white lines on the freeway",
    36: "I looked a coyote [right|] in the face",
    41: "Coyote was jumping [straight|] up and making passes",
    49: "[No|I have no] regrets Coyote",
    50: "[I'll just get|I'm getting] off up aways",
    52: "A prisoner of [the|fine] white lines on the [|free] freeway",
    53: "Coyote's in the [coffee shop|restaurant]",
    58: "From [appaloosas and eagles and|salt air and fifty mile] tides",
    62: "Either he's [going to have|got] to stand and fight",
    64: "[I tried to run away myself|From Louie on the balcony]",
    65: "[To run away and wrestle with my ego|And the ladies in the show]",
    66: "And [with this flame|from me, Coyote]",
    67: "[You put here in this Eskimo|The flame you typed up in an Eskimo]",
    68: "[In this|Me, the] hitcher",
    69: "[In this prisoner|Me, the victim, the prisoner]",
    70: "Of [the|] fine white lines",
    71: "[Of the white lines on|On] the free free way",
  },
};

export interface Words {
  text: string;
  /** Only on the record, only that night, or in both */
  only?: "record" | "night";
}

/** A line cut where the two versions part */
export function wordsOf(line: string, slug: string, index: number): Words[] {
  const night = SUNG_THAT_NIGHT[slug]?.[index];
  if (!night) return [{ text: line }];
  return night.split(/(\[[^\]]*\])/).flatMap((part): Words[] => {
    if (!part.startsWith("[")) return [{ text: part }];
    const [record, sung] = part.slice(1, -1).split("|");
    return [{ text: record, only: "record" }, { text: sung, only: "night" }];
  }).filter(({ text }) => text);
}
