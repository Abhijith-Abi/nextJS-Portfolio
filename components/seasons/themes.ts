import {
    BookOpen, CalendarDays, Church, Cross, Drum, Egg, Flame, Flower, Flower2,
    HandHeart, HardHat, Landmark, Leaf, MoonStar, Music, Palette, PartyPopper,
    Sailboat, Snowflake, Sparkles, Star, Sun, TreePalm, Wheat, type LucideIcon,
} from "lucide-react";
import { festivalTitles, type FestivalId } from "../../lib/festivals";

export type Visitor = "santa" | "maveli" | "krishna" | "elephant" | "bunny" |
    "rower" | "musician" | "girl" | "boy" | "farmer" | "dove" | "student" | "tiger";

const palettes = {
    snow: ["#fff", "#b5d2e7", "#fff"],
    jasmine: ["#fff2bd", "#efbf46", "#fff"],
    lotus: ["#e84681", "#fa9896", "#ffc672"],
    konna: ["#ffc628", "#e8a722"],
    pookkalam: ["#ffa92b", "#db4162", "#ffc628"],
    lantern: ["#f3b640", "#4bb6ac"],
    palms: ["#29936c", "#9eb53c"],
    water: ["#47bbe4", "#57bfad"],
    india: ["#ff8429", "#38a67b", "#607bd8"],
    party: ["#fcb942", "#8a77ef", "#71b3e3"],
    holi: ["#ee3188", "#13bece", "#f2b82d", "#ac6cf3"],
};

const artwork = {
    christmas: "a Christmas star and a hillside church",
    onam: "an Onam pookkalam in a traditional courtyard",
    vishu: "golden konna flowers and a brass lamp",
    eid: "a crescent and a lantern over a mosque",
    diwali: "a hillside home lit by rows of diyas",
    holi: "a Holi celebration in the hills",
    "new-year": "fireworks reflected in a lake at dusk",
    "kerala-piravi": "a houseboat in the Kerala backwaters",
    india: "the Indian flag over the hills",
    pooram: "an elephant in festival finery with a chenda drum",
    vallamkali: "a traditional snake boat race",
    harvest: "a pot of rice by golden paddy fields",
    church: "a white hillside church in the morning mist",
    temple: "a Kerala temple and glowing lamps",
    ratholsavam: "a wooden temple chariot",
    literature: "books overlooking the coast",
    pulikali: "a Pulikali performance",
    "may-day": "workers in the tea gardens of Wayanad",
};

export function landscapeUrl(id: FestivalId) {
    return `/seasons/landscapes/${scenes[id].art}.webp`;
}

function scene(art: keyof typeof artwork, visitor: Visitor, icon: LucideIcon,
    palette: keyof typeof palettes, effect: "snow" | "petals" | "confetti" | "stars" = "petals") {
    return { art, description: artwork[art], visitor, icon, particles: palettes[palette], effect };
}

export const scenes = {
    "new-year": scene("new-year", "boy", PartyPopper, "party", "confetti"),
    "republic-day": scene("india", "student", Landmark, "india", "confetti"),
    holi: scene("holi", "girl", Palette, "holi", "confetti"),
    eid: scene("eid", "boy", MoonStar, "lantern", "stars"),
    easter: scene("church", "bunny", Egg, "lotus"),
    vishu: scene("vishu", "krishna", Sun, "konna"),
    bakrid: scene("eid", "girl", MoonStar, "lantern", "stars"),
    "independence-day": scene("india", "girl", Sun, "india", "confetti"),
    onam: scene("onam", "maveli", Flower, "pookkalam"),
    diwali: scene("diwali", "girl", Flame, "konna", "stars"),
    "kerala-piravi": scene("kerala-piravi", "musician", TreePalm, "palms"),
    christmas: scene("christmas", "santa", Snowflake, "snow", "snow"),
    makaravilakku: scene("temple", "boy", Star, "konna", "stars"),
    pongal: scene("harvest", "farmer", Wheat, "konna"),
    thiruvathira: scene("temple", "girl", Music, "jasmine"),
    shivaratri: scene("temple", "boy", MoonStar, "jasmine", "stars"),
    "attukal-pongala": scene("harvest", "girl", Flame, "pookkalam"),
    ramadan: scene("eid", "girl", MoonStar, "lantern", "stars"),
    "palm-sunday": scene("church", "dove", Leaf, "palms"),
    "good-friday": scene("church", "dove", Cross, "jasmine"),
    "thrissur-pooram": scene("pooram", "elephant", Drum, "pookkalam", "confetti"),
    "st-george": scene("church", "boy", Church, "konna", "stars"),
    "may-day": scene("may-day", "farmer", HardHat, "lotus"),
    pentecost: scene("church", "dove", Flame, "konna", "stars"),
    champakkulam: scene("vallamkali", "rower", Sailboat, "water", "stars"),
    "nehru-trophy": scene("vallamkali", "rower", Sailboat, "water", "stars"),
    chingam: scene("harvest", "farmer", CalendarDays, "palms"),
    janmashtami: scene("vishu", "krishna", Music, "konna"),
    milad: scene("eid", "boy", MoonStar, "lantern", "stars"),
    ettunombu: scene("church", "girl", Church, "jasmine"),
    aranmula: scene("vallamkali", "rower", Sailboat, "water", "stars"),
    "ganesh-chaturthi": scene("temple", "elephant", Flower2, "lotus"),
    navaratri: scene("temple", "musician", Sparkles, "lotus", "stars"),
    vijayadashami: scene("temple", "student", BookOpen, "jasmine"),
    "gandhi-jayanti": scene("india", "dove", HandHeart, "india"),
    mandala: scene("temple", "boy", Flame, "jasmine", "stars"),
    karthika: scene("temple", "girl", Flame, "konna", "stars"),
    kodikuthu: scene("eid", "boy", Star, "lantern", "stars"),
    adoor: scene("pooram", "elephant", Sparkles, "jasmine", "stars"),
    arthunkal: scene("church", "boy", Cross, "jasmine", "stars"),
    literature: scene("literature", "student", BookOpen, "water", "stars"),
    thaipooyam: scene("temple", "musician", Music, "konna", "petals"),
    athirampuzha: scene("church", "girl", Church, "lotus", "petals"),
    ponnana: scene("temple", "elephant", Star, "konna", "stars"),
    aanayottam: scene("pooram", "elephant", Flower, "konna", "petals"),
    pariyanampetta: scene("pooram", "musician", Drum, "lotus", "petals"),
    chinakkathoor: scene("pooram", "elephant", Music, "party", "confetti"),
    machattu: scene("temple", "musician", Flower, "jasmine", "petals"),
    theyyam: scene("temple", "musician", Flame, "pookkalam", "stars"),
    uthralikkavu: scene("pooram", "elephant", Sparkles, "party", "confetti"),
    bharani: scene("temple", "girl", Flower2, "lotus", "petals"),
    arattupuzha: scene("pooram", "elephant", Drum, "jasmine", "petals"),
    chamayavilakku: scene("temple", "girl", Flame, "konna", "stars"),
    thirunakkara: scene("temple", "elephant", Drum, "pookkalam", "petals"),
    nenmara: scene("pooram", "musician", Sparkles, "party", "confetti"),
    malayattoor: scene("church", "dove", Cross, "palms", "petals"),
    othera: scene("temple", "musician", Drum, "lotus", "petals"),
    attuvela: scene("kerala-piravi", "rower", Sailboat, "lantern", "stars"),
    kadammanitta: scene("temple", "musician", Drum, "jasmine", "petals"),
    puthupally: scene("church", "boy", Cross, "konna", "petals"),
    vavu: scene("kerala-piravi", "dove", HandHeart, "jasmine", "petals"),
    pulikali: scene("pulikali", "tiger", Drum, "pookkalam", "confetti"),
    ayilyam: scene("temple", "girl", Flower, "palms", "petals"),
    neelamperoor: scene("temple", "dove", Flower2, "jasmine", "petals"),
    parumala: scene("church", "dove", Church, "jasmine", "stars"),
    kalpathi: scene("ratholsavam", "musician", Landmark, "pookkalam", "petals"),
} satisfies Record<FestivalId, ReturnType<typeof scene>>;

const wishes: Partial<Record<FestivalId, string>> = {
    christmas: "Merry Christmas!", eid: "Eid Mubarak!", bakrid: "Eid Mubarak!",
    onam: "ഓണാശംസകൾ!", vishu: "വിഷു ആശംസകൾ!", "kerala-piravi": "കേരളപ്പിറവി ആശംസകൾ!",
    "good-friday": "Peace on Good Friday", ramadan: "Ramadan Mubarak",
    milad: "Milad Mubarak", "palm-sunday": "Blessed Palm Sunday",
    "st-george": "Blessed feast of St. George", ettunombu: "Blessed feast of Mary",
    champakkulam: "Champakkulam Vallam Kali", "nehru-trophy": "Nehru Trophy", aranmula: "Aranmula Vallam Kali",
    makaravilakku: "Makara Jyothi", mandala: "Mandala Pooja",
    pulikali: "പുലികളി!", vavu: "In remembrance", literature: "Happy reading!",
    "new-year": "Happy New Year!", easter: "Happy Easter!", diwali: "Happy Diwali!",
    pongal: "Happy Pongal!", holi: "Happy Holi!", navaratri: "Happy Navaratri!",
    "republic-day": "Happy Republic Day!", "independence-day": "Happy Independence Day!",
    parumala: "Blessed Parumala Perunnal", malayattoor: "Blessed Malayattoor Perunnal",
};
export function greeting(id: FestivalId) {
    return wishes[id] ?? festivalTitles[id];
}
