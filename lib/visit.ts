// Only recognise common campaign labels. Never send arbitrary query values.
const campaigns = new Set([
    "google", "bing", "instagram", "facebook", "linkedin", "whatsapp", "youtube",
    "twitter", "x", "github", "email", "newsletter", "reddit", "threads", "telegram",
]);

export function sourceLabel(value: string | null) {
    if (!value || value.length > 253) return "";
    const host = value.toLowerCase().replace(/^www\./, "");
    if (campaigns.has(host)) return host;
    if (host === "abisolutions.in" || host.endsWith(".abisolutions.in")) return "";
    return /^(?:[a-z0-9][a-z0-9-]{0,62}\.)+[a-z]{2,63}$/.test(host) ? host : "";
}

export function landingSource(referrer: string, landing: URL) {
    const tag = landing.searchParams.get("utm_source")?.toLowerCase();
    if (tag && campaigns.has(tag)) return tag;
    try {
        const from = new URL(referrer);
        if (from.hostname === landing.hostname || !/^https?:$/.test(from.protocol)) return "";
        return sourceLabel(from.hostname);
    } catch {
        return "";
    }
}

export function viewDetails(headers: Headers) {
    const id = headers.get("x-view-id");
    const elapsed = headers.get("x-visible-ms");
    if (!id || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id) ||
        !elapsed || !/^\d{1,10}$/.test(elapsed)) return null;
    return {
        id,
        visible: Math.min(30 * 86400000, Number(elapsed)),
        source: sourceLabel(headers.get("x-visit-source")),
    };
}
