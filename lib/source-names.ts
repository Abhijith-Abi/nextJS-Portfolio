// One dictionary for the history and grouped traffic report, including older referrer domains.
export const sourceNames: Record<string, string> = {
    "": "No referrer",
    unknown: "Not recorded",
    google: "Google", "google.com": "Google", "google.co.in": "Google", "google.co.uk": "Google",
    "maps.google.com": "Google Maps", "maps.app.goo.gl": "Google Maps",
    google_ads: "Google Ads", meta: "Meta", microsoft_ads: "Microsoft Ads",
    instagram: "Instagram", "instagram.com": "Instagram", "l.instagram.com": "Instagram",
    "m.instagram.com": "Instagram",
    facebook: "Facebook", "facebook.com": "Facebook", "l.facebook.com": "Facebook",
    "m.facebook.com": "Facebook", "lm.facebook.com": "Facebook", "fb.com": "Facebook",
    linkedin: "LinkedIn", "linkedin.com": "LinkedIn", "lnkd.in": "LinkedIn",
    whatsapp: "WhatsApp", "whatsapp.com": "WhatsApp", "web.whatsapp.com": "WhatsApp",
    "api.whatsapp.com": "WhatsApp", "wa.me": "WhatsApp",
    x: "X", twitter: "X", "twitter.com": "X", "x.com": "X", "t.co": "X",
    youtube: "YouTube", "youtube.com": "YouTube", "m.youtube.com": "YouTube", "youtu.be": "YouTube",
    github: "GitHub", "github.com": "GitHub", bing: "Bing", "bing.com": "Bing",
    reddit: "Reddit", "reddit.com": "Reddit", "old.reddit.com": "Reddit",
    telegram: "Telegram", "telegram.org": "Telegram", "t.me": "Telegram",
    threads: "Threads", "threads.com": "Threads", "threads.net": "Threads",
    chatgpt: "ChatGPT", "chatgpt.com": "ChatGPT", "chat.openai.com": "ChatGPT",
    "duckduckgo.com": "DuckDuckGo", "search.yahoo.com": "Yahoo Search",
    email: "Email", newsletter: "Newsletter", portfolio: "Portfolio", resume: "Résumé",
};

export function sourceName(raw: string) {
    return sourceNames[raw.toLowerCase()] ?? raw;
}
