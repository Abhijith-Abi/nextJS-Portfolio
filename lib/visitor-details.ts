function place(value: string | null) {
    if (!value) return "";
    try {
        return decodeURIComponent(value.replace(/\+/g, " ")).trim().slice(0, 80);
    } catch {
        return "";
    }
}

export function visitorDetails(headers: Headers) {
    const agent = headers.get("user-agent") ?? "";
    const device = /iPad|Tablet|Android(?!.*Mobile)/i.test(agent) ? "Tablet" :
        /Mobile|iPhone/i.test(agent) || headers.get("sec-ch-ua-mobile") === "?1" ? "Mobile" : "Desktop";
    return {
        city: place(headers.get("x-vercel-ip-city")),
        region: place(headers.get("x-vercel-ip-country-region")),
        country: place(headers.get("x-vercel-ip-country")),
        device,
    };
}
