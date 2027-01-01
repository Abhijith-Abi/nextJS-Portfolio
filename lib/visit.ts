// Only recognise common campaign labels. Never send arbitrary query values.
const campaigns = new Set([
    "google", "bing", "instagram", "facebook", "linkedin", "whatsapp", "youtube",
    "twitter", "x", "github", "email", "newsletter", "reddit", "threads", "telegram",
    "chatgpt", "resume", "portfolio", "google_ads", "meta", "microsoft_ads",
]);
const aliases = new Map([
    ["ig", "instagram"], ["fb", "facebook"], ["wa", "whatsapp"], ["yt", "youtube"],
    ["ln", "linkedin"], ["li", "linkedin"], ["chatgpt.com", "chatgpt"],
    ["instagram.com", "instagram"], ["linkedin.com", "linkedin"], ["whatsapp.com", "whatsapp"],
    ["facebook.com", "facebook"], ["google.com", "google"], ["googleads", "google_ads"],
]);

export function sourceLabel(value: string | null) {
    if (!value || value.length > 253) return "";
    const host = value.toLowerCase().replace(/^www\./, "");
    if (campaigns.has(host)) return host;
    if (host === "abisolutions.in" || host.endsWith(".abisolutions.in")) return "";
    return /^(?:[a-z0-9][a-z0-9-]{0,62}\.)+[a-z]{2,63}$/.test(host) ? host : "";
}

export function landingSource(referrer: string, landing: URL) {
    const params = landing.searchParams;
    const tag = params.get("utm_source")?.trim().toLowerCase() ?? "";
    if (campaigns.has(tag)) return tag;
    const alias = aliases.get(tag);
    if (alias) return alias;
    // Check only for the presence of ad parameters. Never send the identifiers.
    if (params.get("gclid") || params.get("gbraid") || params.get("wbraid")) return "google_ads";
    if (params.get("msclkid")) return "microsoft_ads";
    const fallback = params.get("fbclid") ? "meta" : "";
    try {
        const from = new URL(referrer);
        if (from.hostname === landing.hostname || !/^https?:$/.test(from.protocol)) return fallback;
        return sourceLabel(from.hostname) || fallback;
    } catch {
        return fallback;
    }
}

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

export type EnquiryKind = "whatsapp" | "form";
export const enquirySignal = "portfolio-enquiry";

// Carry no destination URL, draft text or form fields into the analytics channel.
export function recordEnquiry(kind: EnquiryKind) {
    window.dispatchEvent(new CustomEvent(enquirySignal, { detail: kind }));
}

export function enquiryDetails(headers: Headers, page: string, pages: ReadonlySet<string>) {
    const id = headers.get("x-enquiry-id");
    const kind = headers.get("x-enquiry-kind");
    const from = headers.get("x-enquiry-from");
    if (!id || !uuid.test(id) || !pages.has(page)) return null;
    if (kind !== "whatsapp" && !(kind === "form" && (page === "/" || page === "/contact"))) return null;
    return {
        id, kind,
        source: page === "/contact" && from && pages.has(from) ? from : page,
    };
}

export function viewDetails(headers: Headers) {
    const id = headers.get("x-view-id");
    const elapsed = headers.get("x-visible-ms");
    if (!id || !uuid.test(id) ||
        !elapsed || !/^\d{1,10}$/.test(elapsed)) return null;
    return {
        id,
        visible: Math.min(30 * 86400000, Number(elapsed)),
        source: sourceLabel(headers.get("x-visit-source")),
    };
}
