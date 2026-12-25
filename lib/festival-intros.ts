import { festivalTitles, istOffsetMs, type FestivalId } from "./festivals";
import { stories } from "./festival-stories";

// Slots in the studio voice reel. The last line uses Santa's separate take.
export const lines = [
    "Happy New Year!",
    "Happy Onam!",
    "Happy Vishu!",
    "Eid Mubarak!",
    "Happy Pongal!",
    "Happy Diwali!",
    "Happy Holi!",
    "Happy Easter!",
    "Ramadan Mubarak.",
    "Happy Independence Day!",
    "Happy Republic Day!",
    "Wishing you peace and light.",
    "May your home be filled with joy.",
    "May the harvest bring you plenty.",
    "Let the boat race begin!",
    "Listen to the beat of the drums.",
    "May this feast bring us together.",
    "Today, we pause and remember.",
    "May every child discover the joy of learning.",
    "Welcome to the festival of lights!",
    "The procession is coming!",
    "Happy birthday, Kerala!",
    "Let the celebrations begin!",
    "Wishing you a joyful festival!",
    "A moment of peace for you and your family.",
    "Ho, ho, ho! Merry Christmas, everyone!",
] as const;

export const narration = {
    "new-year": 0, thiruvathira: 23, makaravilakku: 11, pongal: 4, "republic-day": 10,
    shivaratri: 24, "attukal-pongala": 12, ramadan: 8, holi: 6, eid: 3,
    "palm-sunday": 11, "good-friday": 17, easter: 7, vishu: 2, "thrissur-pooram": 15,
    "may-day": 22, "st-george": 16, bakrid: 3, pentecost: 11, champakkulam: 14,
    "nehru-trophy": 14, milad: 24, "independence-day": 9, chingam: 13, janmashtami: 12,
    onam: 1, aranmula: 23, ettunombu: 16, "ganesh-chaturthi": 12, navaratri: 23,
    "gandhi-jayanti": 17, vijayadashami: 18, diwali: 5, "kerala-piravi": 21, mandala: 24,
    karthika: 19, christmas: 25, kodikuthu: 20, adoor: 20, arthunkal: 16, literature: 22,
    thaipooyam: 20, athirampuzha: 16, ponnana: 20, aanayottam: 22, pariyanampetta: 15,
    chinakkathoor: 20, machattu: 20, theyyam: 15, uthralikkavu: 15, bharani: 20,
    arattupuzha: 20, chamayavilakku: 11, thirunakkara: 20, nenmara: 15, malayattoor: 24,
    othera: 15, attuvela: 20, kadammanitta: 15, puthupally: 16, vavu: 17, pulikali: 15,
    ayilyam: 11, neelamperoor: 20, parumala: 16, kalpathi: 20,
} as const satisfies Record<FestivalId, number>;

// Some Malayalam wishes name the local custom or instrument.
const wishes: Partial<Record<FestivalId, string>> = {
    thiruvathira: "Happy Thiruvathira!",
    onam: "Warmest Onam wishes to everyone!",
    aranmula: "Wishing you a joyful boat race season!",
    navaratri: "Happy Navaratri!",
    "gandhi-jayanti": "Let us honour Gandhi’s memory.",
    thaipooyam: "Here come the kavadi dancers!",
    bharani: "Here comes the Kettukazhcha procession!",
    thirunakkara: "Here comes the Arattu procession!",
    attuvela: "Here comes the boat procession!",
    kadammanitta: "Hear the beat of the thappu drum!",
    vavu: "Let’s remember them with love.",
    neelamperoor: "Here comes the procession of swans!",
    kalpathi: "Here comes the chariot procession!",
};

// Times are in film seconds, independent of the wall clock or playback rate.
// Christmas leaves space for Santa to laugh. Midnight leads with the wish.
export function dialogueCues(id: FestivalId) {
    const wish = wishes[id] ?? lines[narration[id]];
    if (id === "christmas") return [
        { at: 0, text: "At Christmas, we celebrate the birth of Jesus." },
        { at: 3.88, text: "Here comes Santa with a gift to share that joy!" },
        { at: 8.6, text: "Ho, ho, ho!" },
        { at: 10.53, text: "Merry Christmas, everyone!" },
    ];
    const [first, second] = stories[id];
    if (id === "new-year") return [
        { at: 0, text: wish }, { at: 1.7, text: first },
        { at: 7.05, text: second }, { at: 12.7, text: wish },
    ];
    return [
        { at: 0, text: first }, { at: id === "onam" ? 5.7 : id === "vishu" ? 5.45 : 6.15, text: second },
        { at: 11.65, text: wish },
    ];
}

export function englishCaption(id: FestivalId, time: number, year: number) {
    const cues = dialogueCues(id);
    const cue = cues.findLast(item => time >= item.at) ?? cues[0];
    const ending = cue === cues[cues.length - 1];
    if (id === "new-year" && (ending || cue === cues[0])) {
        return { heading: cue.text, line: String(year), large: true };
    }
    // Keep longer blessings in the subtitle area, with the occasion above.
    if (ending && (narration[id] <= 10 || id === "christmas" || id === "kerala-piravi")) {
        return { heading: cue.text, line: "", large: true };
    }
    return { heading: festivalTitles[id], line: cue.text, large: false };
}

// The countdown is separate from the January 1 theme.
export function countdownTarget(now: number) {
    const local = new Date(now + istOffsetMs);
    return local.getUTCMonth() === 11 && local.getUTCDate() === 31
        && local.getUTCHours() === 23 && local.getUTCMinutes() === 59
        ? Date.UTC(local.getUTCFullYear() + 1, 0, 1) - istOffsetMs : null;
}
