import type { FestivalId } from "../../../lib/festivals";
import type { Role } from "./actors";

type Story =
    | "gifts"
    | "hearth"
    | "carpet"
    | "kani"
    | "flute"
    | "moon"
    | "supper"
    | "race"
    | "procession"
    | "dance"
    | "books"
    | "candles"
    | "vigil"
    | "hare"
    | "colors"
    | "flag"
    | "sparks"
    | "drums"
    | "chariot"
    | "remembrance"
    | "garden"
    | "boatTemple";

function cast(story: Story, a: Role, b: Role, c: Role, night = false) {
    return { story, roles: [a, b, c] as const, night };
}

export const visits = {
    christmas: cast("gifts", "santa", "elf", "deer", true),
    pongal: cast("hearth", "farmer", "mother", "boy"),
    "attukal-pongala": cast("hearth", "mother", "girl", "mother"),
    chingam: cast("garden", "farmer", "girl", "mother"),
    onam: cast("carpet", "girl", "boy", "maveli"),
    vishu: cast("kani", "mother", "boy", "krishna"),
    janmashtami: cast("flute", "girl", "boy", "krishna"),
    eid: cast("moon", "eidGirl", "eidBoy", "father", true),
    ramadan: cast("supper", "eidBoy", "eidGirl", "father", true),
    bakrid: cast("supper", "father", "eidGirl", "eidBoy"),
    milad: cast("moon", "eidBoy", "eidGirl", "father", true),
    kodikuthu: cast("drums", "eidBoy", "eidGirl", "father", true),
    easter: cast("hare", "bunny", "girl", "boy"),
    "good-friday": cast("vigil", "father", "mother", "boy", true),
    "palm-sunday": cast("candles", "boy", "girl", "mother"),
    "st-george": cast("candles", "girl", "boy", "father", true),
    pentecost: cast("candles", "girl", "boy", "dove"),
    ettunombu: cast("candles", "mother", "girl", "dove", true),
    arthunkal: cast("candles", "boy", "mother", "father"),
    athirampuzha: cast("candles", "father", "girl", "boy", true),
    malayattoor: cast("vigil", "boy", "girl", "father"),
    puthupally: cast("hearth", "father", "mother", "girl"),
    parumala: cast("candles", "mother", "father", "dove", true),
    "republic-day": cast("flag", "student", "girl", "boy"),
    "independence-day": cast("flag", "girl", "boy", "student"),
    "gandhi-jayanti": cast("remembrance", "boy", "girl", "dove"),
    "may-day": cast("garden", "farmer", "mother", "student"),
    "new-year": cast("sparks", "boy", "girl", "student", true),
    "kerala-piravi": cast("drums", "musician", "girl", "boy"),
    literature: cast("books", "student", "girl", "father"),
    vijayadashami: cast("books", "father", "girl", "student"),
    navaratri: cast("books", "mother", "girl", "musician", true),
    diwali: cast("sparks", "girl", "boy", "mother", true),
    holi: cast("colors", "girl", "boy", "student"),
    champakkulam: cast("race", "rower", "rower", "rower"),
    "nehru-trophy": cast("race", "rower", "rower", "rower"),
    aranmula: cast("race", "rower", "rower", "rower"),
    attuvela: cast("boatTemple", "rower", "rower", "rower", true),
    "thrissur-pooram": cast("procession", "musician", "musician", "elephant"),
    adoor: cast("procession", "elephant", "musician", "elephant"),
    ponnana: cast("procession", "boy", "girl", "elephant", true),
    aanayottam: cast("procession", "elephant", "elephant", "elephant"),
    pariyanampetta: cast("procession", "musician", "girl", "elephant"),
    chinakkathoor: cast("procession", "musician", "elephant", "elephant"),
    uthralikkavu: cast("procession", "musician", "musician", "elephant", true),
    arattupuzha: cast("procession", "elephant", "musician", "elephant", true),
    thirunakkara: cast("procession", "musician", "boy", "elephant"),
    nenmara: cast("procession", "musician", "musician", "elephant", true),
    "ganesh-chaturthi": cast("carpet", "girl", "boy", "ganesha"),
    thiruvathira: cast("dance", "mother", "girl", "mother", true),
    theyyam: cast("dance", "musician", "musician", "theyyam", true),
    pulikali: cast("dance", "tiger", "tiger", "musician"),
    thaipooyam: cast("drums", "musician", "boy", "father"),
    othera: cast("dance", "musician", "boy", "theyyam", true),
    kadammanitta: cast("dance", "musician", "musician", "theyyam", true),
    neelamperoor: cast("drums", "musician", "boy", "girl", true),
    machattu: cast("drums", "musician", "boy", "father"),
    kalpathi: cast("chariot", "musician", "father", "boy"),
    bharani: cast("chariot", "musician", "boy", "girl"),
    shivaratri: cast("vigil", "girl", "father", "mother", true),
    makaravilakku: cast("vigil", "father", "boy", "musician", true),
    mandala: cast("vigil", "boy", "father", "mother"),
    chamayavilakku: cast("candles", "father", "boy", "musician", true),
    karthika: cast("candles", "girl", "mother", "boy", true),
    ayilyam: cast("vigil", "mother", "girl", "father"),
    vavu: cast("remembrance", "father", "mother", "dove"),
} satisfies Record<FestivalId, ReturnType<typeof cast>>;
