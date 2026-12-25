import { annualDays, fixedDays, type MainDays } from "./festival-dates";

export const festivalTitles = {
    "new-year": "New Year",
    thiruvathira: "Thiruvathira",
    makaravilakku: "Makaravilakku",
    pongal: "Pongal",
    "republic-day": "Republic Day",
    shivaratri: "Maha Shivaratri",
    "attukal-pongala": "Attukal Pongala",
    ramadan: "Ramadan",
    holi: "Holi",
    eid: "Eid al-Fitr",
    "palm-sunday": "Palm Sunday",
    "good-friday": "Good Friday",
    easter: "Easter",
    vishu: "Vishu",
    "thrissur-pooram": "Thrissur Pooram",
    "may-day": "May Day",
    "st-george": "Edathua Perunnal",
    bakrid: "Eid al-Adha",
    pentecost: "Pentecost",
    champakkulam: "Champakkulam Boat Race",
    "nehru-trophy": "Nehru Trophy Boat Race",
    milad: "Milad-un-Nabi",
    "independence-day": "Independence Day",
    chingam: "Chingam 1",
    janmashtami: "Ashtami Rohini",
    onam: "Onam",
    aranmula: "Aranmula Vallamkali",
    ettunombu: "Manarcad Perunnal",
    "ganesh-chaturthi": "Vinayaka Chaturthi",
    navaratri: "Navaratri",
    "gandhi-jayanti": "Gandhi Jayanti",
    vijayadashami: "Vijayadashami",
    diwali: "Diwali",
    "kerala-piravi": "Kerala Piravi",
    mandala: "Mandala season",
    karthika: "Thrikkarthika",
    christmas: "Christmas",
    kodikuthu: "Kanjiramattom Kodikuthu",
    adoor: "Adoor Gajamela",
    arthunkal: "Arthunkal Perunnal",
    literature: "Kerala Literature Festival",
    thaipooyam: "Thaipooyam",
    athirampuzha: "Athirampuzha Perunnal",
    ponnana: "Ezhara Ponnana",
    aanayottam: "Guruvayur Aanayottam",
    pariyanampetta: "Pariyanampetta Pooram",
    chinakkathoor: "Chinakkathoor Pooram",
    machattu: "Machattu Mamangam",
    theyyam: "Kuttikkol Theyyam",
    uthralikkavu: "Uthralikkavu Pooram",
    bharani: "Chettikulangara Bharani",
    arattupuzha: "Arattupuzha Pooram",
    chamayavilakku: "Chamayavilakku",
    thirunakkara: "Thirunakkara Arattu",
    nenmara: "Nenmara Vallangi Vela",
    malayattoor: "Malayattoor Perunnal",
    othera: "Othera Padayani",
    attuvela: "Attuvela Mahotsavam",
    kadammanitta: "Kadammanitta Padayani",
    puthupally: "Puthupally Perunnal",
    vavu: "Karkidaka Vavu Bali",
    pulikali: "Pulikali",
    ayilyam: "Vettikode Ayilyam",
    neelamperoor: "Neelamperoor Padayani",
    parumala: "Parumala Perunnal",
    kalpathi: "Kalpathi Ratholsavam",
} as const;

export type FestivalId = keyof typeof festivalTitles;
export const festivalIds = Object.keys(festivalTitles) as FestivalId[];

export const istOffsetMs = 330 * 60_000;
const dayMs = 86_400_000;

// Western Easter, Gregorian computus. The related observances remain
// available even in years for which no civil calendar has been published.
function easterSunday(year: number) {
    const a = year % 19;
    const b = Math.floor(year / 100), c = year % 100;
    const f = Math.floor((b + 8) / 25);
    const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - f + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const n = h + l - 7 * m + 114;
    return Date.UTC(year, Math.floor(n / 31) - 1, n % 31 + 1);
}

export function calendarForYear(year: number) {
    const easter = easterSunday(year);
    const offset = (n: number) => new Date(easter + n * dayMs).toISOString().slice(5, 10);
    const days: MainDays = {
        ...annualDays[year],
        ...fixedDays,
        "palm-sunday": offset(-7), "good-friday": offset(-2),
        easter: offset(0), pentecost: offset(49),
    };
    const byDate = new Map<string, FestivalId[]>();
    for (const id of Object.keys(days) as FestivalId[]) {
        const value = days[id]!;
        for (const day of typeof value === "string" ? [value] : value) {
            const ids = byDate.get(day) ?? [];
            ids.push(id);
            byDate.set(day, ids);
        }
    }
    return byDate;
}

const schedules = new Map<number, ReturnType<typeof calendarForYear>>();

// A date shared by multiple festivals is split into equal slots within
// that same IST day. No film spills onto a neighbouring date.
export function festivalsOn(date: Date): readonly FestivalId[] {
    if (!Number.isFinite(date.getTime())) return [];
    const local = new Date(date.getTime() + istOffsetMs);
    const year = local.getUTCFullYear();
    let schedule = schedules.get(year);
    if (!schedule) {
        schedule = calendarForYear(year);
        schedules.set(year, schedule);
    }
    return schedule.get(local.toISOString().slice(5, 10)) ?? [];
}

export function getFestival(date = new Date()): FestivalId | null {
    const ids = festivalsOn(date);
    const elapsed = (date.getTime() + istOffsetMs) % dayMs;
    return ids[Math.floor(elapsed * ids.length / dayMs)] ?? null;
}

export function nextFestivalCheck(now: number) {
    const date = new Date(now);
    const interval = dayMs / Math.max(1, festivalsOn(date).length);
    const wait = Math.ceil(interval - (now + istOffsetMs) % interval);
    const local = new Date(now + istOffsetMs);
    // Wake an already open tab for just the last minute of New Year's Eve.
    if (local.getUTCMonth() === 11 && local.getUTCDate() === 31 && wait > 60_000) {
        return wait - 60_000;
    }
    return wait;
}
