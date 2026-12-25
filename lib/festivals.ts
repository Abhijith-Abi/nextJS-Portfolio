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

type MovingDates = {
    holi: string;
    eid: string;
    easter: string;
    bakrid: string;
    onam: string;
    diwali: string;
    secondEid?: string;
};

// Local MM-DD dates. Refresh projections when Kerala publishes its annual diary.
// Both Eids depend on local moon sightings, so include a day either side.
// https://gad.kerala.gov.in/sites/default/files/2025-Govt-Diary.pdf#page=189
// https://gad.kerala.gov.in/sites/default/files/inline-files/diary2026.pdf#page=180
// https://gad.kerala.gov.in/sites/default/files/inline-files/diary27.pdf#page=180
// https://www.onmanorama.com/news/kerala/2026/05/17/eid-al-adha-kerala-may-28.html
// 2028–35 estimates by year, cross-checked against the Malayalam calendar.
// https://www.timeanddate.com/holidays/india/2028
// https://www.prokerala.com/festivals/onam.html
// https://www.prokerala.com/festivals/vishu.html
const calendar: Partial<Record<number, MovingDates>> = {
    2025: { holi: "03-14", eid: "03-31", easter: "04-20", bakrid: "06-07", onam: "09-05", diwali: "10-20" },
    2026: { holi: "03-04", eid: "03-20", easter: "04-05", bakrid: "05-28", onam: "08-26", diwali: "11-08" },
    2027: { holi: "03-23", eid: "03-10", easter: "03-28", bakrid: "05-17", onam: "09-12", diwali: "10-28" },
    2028: { holi: "03-11", eid: "02-27", easter: "04-16", bakrid: "05-06", onam: "09-01", diwali: "10-17" },
    2029: { holi: "03-01", eid: "02-15", easter: "04-01", bakrid: "04-25", onam: "08-22", diwali: "11-05" },
    2030: { holi: "03-20", eid: "02-05", easter: "04-21", bakrid: "04-14", onam: "09-09", diwali: "10-26" },
    2031: { holi: "03-09", eid: "01-25", easter: "04-13", bakrid: "04-03", onam: "08-30", diwali: "11-14" },
    2032: { holi: "03-27", eid: "01-15", easter: "03-28", bakrid: "03-22", onam: "08-20", diwali: "11-02" },
    2033: { holi: "03-16", eid: "01-03", easter: "04-17", bakrid: "03-12", onam: "09-06", diwali: "10-22", secondEid: "12-24" },
    2034: { holi: "03-05", eid: "12-13", easter: "04-09", bakrid: "03-02", onam: "08-28", diwali: "11-10" },
    2035: { holi: "03-24", eid: "12-02", easter: "03-25", bakrid: "02-19", onam: "09-14", diwali: "10-30" },
};

// Kerala Tourism's local calendar and announcements take priority over national
// estimates. Add each race when organisers announce it. Boats, temple festivals
// and nakshatra dates cannot safely be carried forward to the following year.
// https://www.keralatourism.org/festivalcalendar/
// https://www.keralatourism.org/event/kuttikol-thampuratti-theyyam/51/
// https://www.keralatourism.org/event/pulikali/40/
// https://www.onmanorama.com/news/kerala/2026/08/29/pulikali-dance-thrissur-celebrations.html
// https://www.drikpanchang.com/malayalam/calendar/malayalam-calendar.html?geoname-id=1273874&year=2026
// https://www.keralatourism.org/ktadmin/img/file_upload/lowres/digital-event-calendar-2026-27-0c8f278c72.pdf
// https://www.keralatourism.org/monsoon-festivals/festival.php?id=43
// https://www.dtpcthrissur.com/uploads/festival-calendar-2026.pdf
// https://www.onmanorama.com/travel/kerala/2026/08/21/nehru-trophy-2026-punnamada-details-live.html
// https://www.onmanorama.com/travel/kerala/2026/12/07/aranmula-vallasadya-2027-to-begin-on-july-29.html
// https://www.drikpanchang.com/malayalam/calendar/malayalam-calendar.html?geoname-id=1254163&year=2027
// https://www.drikpanchang.com/malayalam/calendar/malayalam-calendar.html?year=2028
// https://www.prokerala.com/festivals/malayalam-new-year.html
// https://www.prokerala.com/festivals/ashtami-rohini.html
// https://www.prokerala.com/festivals/mandala-puja.html
// https://www.prokerala.com/festivals/sabarimala-makaravilakku.html
// https://www.prokerala.com/festivals/thrissur-pooram.html
// https://www.prokerala.com/festivals/milad-ul-nabi.html
type DayMap = Partial<Record<string, FestivalId>>;
const regional: Partial<Record<number, DayMap>> = {
    2026: {
        "08-29": "pulikali",
        "01-03": "thiruvathira", "01-14": "makaravilakku", "02-15": "shivaratri",
        "03-03": "attukal-pongala", "04-26": "thrissur-pooram", "06-29": "champakkulam",
        "08-17": "chingam", "08-22": "nehru-trophy", "08-25": "milad", "08-30": "aranmula",
        "09-04": "janmashtami", "09-14": "ganesh-chaturthi", "11-17": "mandala",
        "11-24": "karthika", "12-27": "mandala",
    },
    2027: {
        // Kerala Tourism's event calendar, with single-day observances taking
        // precedence inside multi-day events. Highlight Kuttikkol on one day.
        "01-19": "adoor",
        "01-20": "arthunkal",
        "01-21": "literature", "01-23": "literature",
        "01-22": "thaipooyam",
        "01-24": "athirampuzha", "01-25": "athirampuzha",
        "02-15": "ponnana",
        "02-18": "aanayottam",
        "02-19": "pariyanampetta",
        "02-21": "chinakkathoor",
        "02-23": "machattu",
        "02-25": "theyyam",
        "03-02": "uthralikkavu",
        "03-13": "bharani",
        "03-20": "arattupuzha",
        "03-24": "chamayavilakku",
        "04-03": "nenmara",
        "04-04": "malayattoor",
        "04-05": "othera", "04-06": "othera", "04-07": "othera", "04-09": "othera", "04-10": "othera", "04-11": "othera", "04-12": "othera", "04-13": "othera",
        "04-08": "attuvela",
        "04-21": "kadammanitta",
        "08-02": "vavu",
        "09-15": "pulikali",
        "09-27": "ayilyam",
        "09-28": "neelamperoor",
        "11-02": "parumala",
        "11-14": "kalpathi", "11-15": "kalpathi", "11-16": "kalpathi",
        "01-14": "makaravilakku", "02-22": "attukal-pongala", "03-06": "shivaratri",
        "04-17": "thrissur-pooram", "06-19": "champakkulam", "08-14": "milad",
        "08-18": "chingam", "08-24": "janmashtami", "09-04": "ganesh-chaturthi",
        "09-17": "aranmula", "11-17": "mandala", "12-11": "karthika", "12-27": "mandala",
    },
    2028: {
        "01-11": "thiruvathira", "01-15": "makaravilakku", "02-23": "shivaratri",
        "03-10": "attukal-pongala", "05-04": "thrissur-pooram", "08-03": "milad",
        "08-17": "chingam", "08-23": "ganesh-chaturthi", "09-11": "janmashtami",
        "11-16": "mandala", "12-01": "karthika", "12-26": "mandala",
    },
    2029: {
        "01-14": "makaravilakku", "02-11": "shivaratri", "04-25": "thrissur-pooram",
        "07-24": "milad", "08-17": "chingam", "08-31": "janmashtami",
        "09-11": "ganesh-chaturthi", "12-27": "mandala",
    },
    2030: {
        "01-14": "makaravilakku", "03-02": "shivaratri", "07-13": "milad",
        "08-17": "chingam", "08-20": "janmashtami", "09-01": "ganesh-chaturthi", "12-27": "mandala",
    },
    2031: {
        "01-14": "makaravilakku", "02-20": "shivaratri", "05-02": "thrissur-pooram",
        "07-02": "milad", "08-18": "chingam", "09-20": "ganesh-chaturthi", "12-27": "mandala",
    },
    2032: {
        "01-15": "makaravilakku", "03-10": "shivaratri", "04-21": "thrissur-pooram",
        "06-21": "milad", "08-17": "chingam", "09-08": "ganesh-chaturthi", "12-26": "mandala",
    },
    2033: {
        "01-14": "makaravilakku", "02-27": "shivaratri", "05-08": "thrissur-pooram",
        "06-10": "milad", "08-17": "chingam", "08-28": "ganesh-chaturthi", "12-27": "mandala",
    },
    2034: { "02-17": "shivaratri", "09-16": "ganesh-chaturthi" },
    2035: { "03-08": "shivaratri", "09-05": "ganesh-chaturthi" },
};

// First day of Navaratri through Vidyarambham in Kerala.
// https://www.prokerala.com/when-is/navratri.html
// https://www.prokerala.com/when-is/vidyarambham.html
const navaratri: Partial<Record<number, [string, string]>> = {
    2026: ["10-11", "10-21"], 2027: ["09-30", "10-10"],
    2028: ["09-19", "09-28"], 2029: ["10-08", "10-16"],
    2030: ["09-28", "10-06"], 2031: ["10-17", "10-25"],
    2032: ["10-05", "10-14"], 2033: ["09-24", "10-04"],
};

// The fasting month can cross New Year. The December theme takes priority
// through Christmas, then January resumes Ramadan until Eid. In 2033 the
// first Eid falls immediately after New Year, and the next fast starts in November.
// https://www.onmanorama.com/news/kerala/2026/02/17/ramadan-kerala-feb-19.html
// https://www.timeanddate.com/holidays/india/2027
const ramadanStart: Partial<Record<number, string>> = {
    2026: "02-19", 2027: "02-09", 2028: "01-29", 2029: "01-17", 2030: "01-06",
    2031: "01-01", 2032: "01-01", 2033: "11-24", 2034: "11-13", 2035: "11-02",
};

// Edathua and Manarcad are represented by the final feast day of each Perunnal.
// https://www.keralatourism.org/1000festivals/assets/uploads/pdf/1511251405-0.pdf
// https://www.keralatourism.org/event/manarcad-perunnal/66/
const fixed: DayMap = {
    "01-01": "new-year", "01-02": "new-year", "01-26": "republic-day",
    "05-01": "may-day", "05-07": "st-george", "08-15": "independence-day",
    "09-08": "ettunombu", "10-02": "gandhi-jayanti", "11-01": "kerala-piravi",
    "12-25": "christmas", "12-31": "new-year",
};

const dayMs = 86_400_000;
export const istOffsetMs = 330 * 60_000;

// On shared dates alternate at noon IST. These are display windows only.
const morning: DayMap = {
    "2026-12-24": "thiruvathira",
    "2027-01-14": "kodikuthu",
    "2027-03-24": "thirunakkara",
    "2027-05-07": "puthupally",
};

/** The same Kerala calendar day for visitors in every time zone. */
export function getFestival(date = new Date()): FestivalId | null {
    if (!Number.isFinite(date.getTime())) return null;
    const local = new Date(date.getTime() + istOffsetMs);
    const year = local.getUTCFullYear();
    const today = local.toISOString().slice(5, 10);
    const first = morning[local.toISOString().slice(0, 10)];
    if (first && local.getUTCHours() < 12) return first;

    // A holiday's own date outranks the surrounding days of another celebration.
    if (fixed[today]) return fixed[today];
    const dates = calendar[year];
    if (dates?.bakrid === today) return "bakrid";
    if (dates?.eid === today || dates?.secondEid === today) return "eid";
    if (dates?.onam === today) return "onam";
    // Vishu falls on April 14 or 15. In 2030, Bakrid is expected on April 14.
    if (today === "04-14" || today === "04-15") return "vishu";
    const localFestival = regional[year]?.[today];
    if (localFestival) return localFestival;
    // Keep the Pongal harvest celebration visible after Makaravilakku.
    if (today === "01-15" || today === "01-16") return "pongal";
    const puja = navaratri[year];
    if (puja && today === puja[1]) return "vijayadashami";
    if (puja && today >= puja[0] && today < puja[1]) return "navaratri";

    if (dates) {
        const day = Math.floor(local.getTime() / dayMs);
        const since = (event: string) => day - Date.parse(`${year}-${event}`) / dayMs;
        switch (since(dates.easter)) {
            case -7: return "palm-sunday";
            case -2: return "good-friday";
            case 0: return "easter";
            case 49: return "pentecost";
        }
        const onam = since(dates.onam);
        if (onam >= -9 && onam <= 2) return "onam";
        if (Math.abs(since(dates.eid)) <= 1 || (dates.secondEid && Math.abs(since(dates.secondEid)) <= 1)) return "eid";
        if (Math.abs(since(dates.bakrid)) <= 1) return "bakrid";
        if (Math.abs(since(dates.holi)) <= 1) return "holi";
        if (Math.abs(since(dates.diwali)) <= 1) return "diwali";
        const firstFast = ramadanStart[year];
        if (firstFast && today >= firstFast && today < (dates.secondEid ?? dates.eid) && !today.startsWith("12-")) {
            return "ramadan";
        }
    }

    return today.startsWith("12-") ? "christmas" : null;
}
