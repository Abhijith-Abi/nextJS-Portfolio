import type { FestivalId } from "./festivals";

// Kerala civil dates. Each entry is a main day, never a surrounding window.
// An array represents distinct occurrences within the same civil year.
export type MainDays = Partial<Record<FestivalId, string | string[]>>;
export const fixedDays = {
    "new-year": "01-01", "republic-day": "01-26", "may-day": "05-01",
    "independence-day": "08-15", "gandhi-jayanti": "10-02", "kerala-piravi": "11-01",
    christmas: "12-25", "st-george": "05-07", ettunombu: "09-08",
} satisfies MainDays;

// Annual government calendars and Kerala Tourism's regional event tables.
// https://gad.kerala.gov.in/sites/default/files/inline-files/diary2026.pdf#page=181
// https://gad.kerala.gov.in/sites/default/files/inline-files/diary27.pdf#page=181
// https://www.keralatourism.org/festivalcalendar/
// https://www.keralatourism.org/ktadmin/img/file_upload/lowres/digital-event-calendar-2026-27-0c8f278c72.pdf
// https://packolkata.imd.gov.in/panchang/index.php/en/festivals
// https://www.prd.kerala.gov.in/en/node/356309
// https://keralaliteraturefestival.com/guest-nation-australia
// https://prd.kerala.gov.in/sites/default/files/inline-files/Kerala%20Calling_November%202026_0.pdf#page=12
// https://www.onmanorama.com/news/kerala/2026/05/17/eid-al-adha-kerala-may-28.html
// https://www.onmanorama.com/news/kerala/2026/02/17/ramadan-kerala-feb-19.html
// https://www.onmanorama.com/travel/kerala/2026/12/07/aranmula-vallasadya-2027-to-begin-on-july-29.html
// For extended observances use the first fast, Maha Navami, Mandala Puja
// and the main procession or closing ritual. Vijayadashami has its own film.
export const annualDays: Partial<Record<number, MainDays>> = {
    2025: {
        pongal: "01-14", holi: "03-14", eid: "03-31", vishu: "04-14",
        bakrid: "06-07", onam: "09-05", diwali: "10-20",
    },
    2026: {
        thiruvathira: ["01-03", "12-24"], pongal: "01-15", makaravilakku: "01-14",
        shivaratri: "02-15", ramadan: "02-19", "attukal-pongala": "03-03",
        holi: "03-04", eid: "03-20", vishu: "04-15", "thrissur-pooram": "04-26",
        bakrid: "05-28", champakkulam: "06-29", chingam: "08-17", "nehru-trophy": "08-22", milad: "08-25",
        onam: "08-26", pulikali: "08-29", aranmula: "08-30", janmashtami: "09-04",
        "ganesh-chaturthi": "09-14", navaratri: "10-20", vijayadashami: "10-21",
        diwali: "11-08", karthika: "11-24", mandala: "12-27",
    },
    2027: {
        kodikuthu: "01-14", makaravilakku: "01-14", pongal: "01-15",
        adoor: "01-19", arthunkal: "01-20", literature: "01-21",
        thaipooyam: "01-22", athirampuzha: "01-25", ramadan: "02-09", ponnana: "02-15",
        aanayottam: "02-18", pariyanampetta: "02-19", chinakkathoor: "02-21",
        "attukal-pongala": "02-22", machattu: "02-23", theyyam: "02-25",
        uthralikkavu: "03-02", shivaratri: "03-06", eid: "03-10", bharani: "03-13",
        arattupuzha: "03-20", holi: "03-23", thirunakkara: "03-24", chamayavilakku: "03-24",
        nenmara: "04-03", malayattoor: "04-04", attuvela: "04-08", othera: "04-13",
        vishu: "04-15", "thrissur-pooram": "04-17", kadammanitta: "04-21",
        puthupally: "05-07", bakrid: "05-17", champakkulam: "06-19", vavu: "08-02",
        milad: "08-14", chingam: "08-18", janmashtami: "08-24", "ganesh-chaturthi": "09-04",
        onam: "09-12", pulikali: "09-15", aranmula: "09-17", ayilyam: "09-27",
        neelamperoor: "09-28", navaratri: "10-09", vijayadashami: "10-10",
        diwali: "10-28", parumala: "11-02", kalpathi: "11-16", karthika: "12-11", mandala: "12-27",
    },
    // Some later dates are projections. Never repeat a previous year's boat races.
    // https://www.prokerala.com/when-is/vishu.html
    // https://www.prokerala.com/when-is/pongal.html
    // https://www.prokerala.com/festivals/onam.html
    // https://www.prokerala.com/when-is/vidyarambham.html
    // https://www.timeanddate.com/holidays/india/2028
    2028: {
        thiruvathira: "01-11", makaravilakku: "01-15", pongal: "01-15", ramadan: "01-29",
        shivaratri: "02-23", eid: "02-27", "attukal-pongala": "03-10", holi: "03-11",
        vishu: "04-14", "thrissur-pooram": "05-04", bakrid: "05-06", milad: "08-03",
        chingam: "08-17", "ganesh-chaturthi": "08-23", onam: "09-01", janmashtami: "09-11",
        navaratri: "09-27", vijayadashami: "09-28", diwali: "10-17", karthika: "12-01", mandala: "12-26",
    },
    2029: {
        makaravilakku: "01-14", pongal: "01-14", ramadan: "01-17", shivaratri: "02-11",
        eid: "02-15", holi: "03-01", vishu: "04-14", "thrissur-pooram": "04-25",
        bakrid: "04-25", milad: "07-24", chingam: "08-17", onam: "08-22", janmashtami: "08-31",
        "ganesh-chaturthi": "09-11", navaratri: "10-15", vijayadashami: "10-16", diwali: "11-05", mandala: "12-27",
    },
    2030: {
        ramadan: "01-06", makaravilakku: "01-14", pongal: "01-14", eid: "02-05",
        shivaratri: "03-02", holi: "03-20", bakrid: "04-14", vishu: "04-15", milad: "07-13",
        chingam: "08-17", janmashtami: "08-20", "ganesh-chaturthi": "09-01", onam: "09-09",
        navaratri: "10-05", vijayadashami: "10-06", diwali: "10-26", mandala: "12-27",
    },
    2031: {
        makaravilakku: "01-14", pongal: "01-15", eid: "01-25", shivaratri: "02-20", holi: "03-09",
        bakrid: "04-03", vishu: "04-15", "thrissur-pooram": "05-02", milad: "07-02", chingam: "08-18",
        onam: "08-30", "ganesh-chaturthi": "09-20", navaratri: "10-24", vijayadashami: "10-25", diwali: "11-14", mandala: "12-27",
    },
    2032: {
        makaravilakku: "01-15", pongal: "01-15", eid: "01-15", shivaratri: "02-11", bakrid: "03-22",
        holi: "03-27", vishu: "04-14", "thrissur-pooram": "04-21", milad: "06-21", chingam: "08-17",
        onam: "08-20", "ganesh-chaturthi": "09-08", navaratri: "10-13", vijayadashami: "10-14", diwali: "11-02", mandala: "12-26",
    },
    2033: {
        eid: ["01-03", "12-24"], makaravilakku: "01-14", shivaratri: "02-27", bakrid: "03-12",
        holi: "03-16", vishu: "04-14", "thrissur-pooram": "05-08", milad: "06-10", chingam: "08-17",
        "ganesh-chaturthi": "08-28", onam: "09-06", navaratri: "10-03", vijayadashami: "10-04",
        diwali: "10-22", ramadan: "11-24", mandala: "12-27",
    },
    2034: { shivaratri: "02-17", bakrid: "03-02", holi: "03-05", onam: "08-28", "ganesh-chaturthi": "09-16", diwali: "11-10", ramadan: "11-13", eid: "12-13" },
    2035: { shivaratri: "03-08", bakrid: "02-19", holi: "03-24", "ganesh-chaturthi": "09-05", onam: "09-14", diwali: "10-30", ramadan: "11-02", eid: "12-02" },
};
