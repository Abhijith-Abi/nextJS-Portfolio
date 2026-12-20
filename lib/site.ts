/**
 * Shared site facts used by metadata, JSON-LD and visible copy so they
 * never drift apart. Update SITE_UPDATED when homepage content changes.
 */
export const SITE_URL = "https://abisolutions.in";

export const HOME_TITLE = "Abhijith P A | Full Stack Developer & AI Engineer in Kerala";
export const HOME_DESCRIPTION =
    "Abhijith P A is a full stack developer and AI engineer in Wayanad, Kerala. Explore his work on web platforms, Mac apps and AI tools at Abi Solutions.";

/** First public release of the site (first commit). */
export const SITE_PUBLISHED = "2025-12-01T00:00:00+05:30";
/** Last meaningful homepage content update. */
export const SITE_UPDATED = "2026-12-20T00:00:00+05:30";

export const CONTACT = {
    email: "abi@abisolutions.in",
    phone: "+919961316468",
    phoneDisplay: "+91 99613 16468",
    whatsapp: "https://wa.me/919961316468",
    location: "Wayanad, Kerala, India",
} as const;

export function whatsappUrl(text: string) {
    return `${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
}

export const SAME_AS = [
    "https://github.com/Abhijith-Abi",
    "https://www.linkedin.com/in/abhijith-pa/",
];

export const SCHEMA_IDS = {
    website: `${SITE_URL}/#website`,
    person: `${SITE_URL}/#person`,
    organization: `${SITE_URL}/#organization`,
    homePage: `${SITE_URL}/#webpage`,
    homeFaq: `${SITE_URL}/#faq`,
} as const;

/** Formats an ISO date (YYYY-MM-DD or YYYY-MM-DDTHH:mm:ssZ) for display, e.g. "October 28, 2026". */
export function formatSiteDate(iso: string): string {
    const dateObj = iso.includes("T") ? new Date(iso) : new Date(`${iso}T00:00:00Z`);
    return dateObj.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "Asia/Kolkata",
    });
}
