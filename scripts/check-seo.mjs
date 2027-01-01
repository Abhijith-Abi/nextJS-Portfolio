// After next build and next start, run PORT=3137 node scripts/check-seo.mjs [--strict].
// Inspect server responses only. Never run page JS, follow redirects or fetch published URLs.
import { readFile } from "node:fs/promises";
import { require as loadTS } from "tsx/cjs/api";
import html from "next/dist/compiled/node-html-parser/index.js";

const { SITE_URL } = loadTS("../lib/site.ts", import.meta.url);
const published = new URL(SITE_URL).origin;
const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT must be a valid local TCP port");
const local = `http://127.0.0.1:${port}`;
const privatePath = /^\/(?:_|(?:api|admin|private|msg|visitors|animated-beam)(?:\/|$))/i;
const titles = new Map(), descriptions = new Map(), images = new Set();
const issues = new Map();
let errors = 0, warnings = 0, pages = 0, blocks = 0, excluded = 0;

function report(path, message, warning = false) {
    if (warning) warnings++;
    else errors++;
    const label = (warning ? "WARN " : "FAIL ") + message;
    if (!issues.has(label)) issues.set(label, []);
    issues.get(label).push(path);
}

// Only take the path from a sitemap. The origin for every request is fixed above.
function publishedPath(value, source) {
    const url = URL.parse(value);
    if (!url || url.origin !== published || url.username || url.password || url.search || url.hash) {
        report(source, `Expected an absolute URL under ${published}, found ${value || "(empty)"}`);
        return;
    }
    if (privatePath.test(url.pathname) || /\/\/|[\[\]]|\/(undefined|null)(\/|$)/i.test(url.pathname)) {
        report(source, `Private or malformed slug ${url.pathname}`);
        return;
    }
    return url.pathname;
}

async function request(path, type, optional = false) {
    try {
        const response = await fetch(local + path, {
            method: type === "image" ? "HEAD" : "GET",
            redirect: "manual",
            signal: AbortSignal.timeout(20000),
        });
        if (response.status >= 300 && response.status < 400) {
            if (optional) excluded++;
            else report(path, `HTTP ${response.status} redirects to ${response.headers.get("location")}. List the target instead.`);
        } else if (response.status !== 200) {
            report(path, `HTTP ${response.status}. Check slug and route generation.`);
        } else if (!(response.headers.get("content-type") || "").toLowerCase().includes(type === "image" ? "image/" : type)) {
            report(path, `Expected ${type}, received ${response.headers.get("content-type")}`);
        } else return response;
        await response.body?.cancel();
    } catch (error) {
        report(path, `Request to ${local} failed (${error.cause?.code || error.message})`);
    }
}

// Check the crawler groups emitted by app/robots.ts. Specific groups replace
// the wildcard group. A more specific path wins, with Allow winning a tie.
function crawlerRules(text, bot) {
    const groups = new Map();
    let agents = [], hasRules = false;
    for (const line of text.split(/\r?\n/)) {
        const match = line.split("#")[0].match(/^\s*(user-agent|allow|disallow):\s*(\S+)/i);
        if (!match) continue;
        const [, key, value] = match;
        if (key.toLowerCase() === "user-agent") {
            if (hasRules) agents = [];
            agents.push(value.toLowerCase());
            if (!groups.has(value.toLowerCase())) groups.set(value.toLowerCase(), []);
            hasRules = false;
            continue;
        }
        hasRules = true;
        const pattern = value.replace(/\$$/, "").split("*").map(s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*");
        const regex = new RegExp("^" + pattern + (value.endsWith("$") ? "$" : ""));
        for (const agent of agents) groups.get(agent).push({ regex, value, allow: key.toLowerCase() === "allow" });
    }
    const rules = groups.get(bot) ?? groups.get("*") ?? [];
    rules.sort((a, b) => b.value.length - a.value.length || Number(b.allow) - Number(a.allow));
    return path => {
        const rule = rules.find(r => r.regex.test(path));
        if (rule && !rule.allow) report(path, `Blocked in robots.txt for ${bot} by ${rule.value}`);
    };
}

async function sitemap(file, withImages = false) {
    const result = new Set();
    const response = await request(file, "xml");
    if (!response) return result;
    const xml = await response.text();
    const root = html.parse(xml).querySelector("urlset");
    if (!root || !html.valid(xml) || /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[\da-f]+;)/i.test(xml)) {
        report(file, "Malformed XML or unescaped ampersand in sitemap");
        return result;
    }
    if (root.getAttribute("xmlns") !== "http://www.sitemaps.org/schemas/sitemap/0.9") {
        report(file, "Missing sitemap namespace");
    }
    if (withImages && root.getAttribute("xmlns:image") !== "http://www.google.com/schemas/sitemap-image/1.1") {
        report(file, "Missing image sitemap namespace");
    }
    for (const entry of root.querySelectorAll("url")) {
        const loc = entry.querySelectorAll("loc");
        if (loc.length !== 1) {
            report(file, "Each <url> needs one <loc>");
            continue;
        }
        const path = publishedPath(loc[0].text.trim(), file);
        if (!path) continue;
        if (result.has(path)) report(path, `Duplicate URL in ${file}`);
        result.add(path);
        if (!withImages) continue;
        const found = new Set();
        for (const image of entry.querySelectorAll("image\\:image")) {
            const src = publishedPath(image.querySelector("image\\:loc")?.text.trim(), path);
            if (!src) continue;
            if (found.has(src)) report(path, `Duplicate image ${src}`);
            found.add(src);
            images.add(src);
        }
        if (!found.size) report(path, "No valid image:loc in image sitemap");
    }
    if (!result.size) report(file, "No public URLs in sitemap");
    return result;
}

function metadata(path, name, values, seen, min) {
    if (values.length !== 1 || !values[0]?.trim()) {
        report(path, `Expected one nonempty ${name}, found ${values.length}`);
        return;
    }
    const text = values[0].trim().replace(/\s+/g, " ");
    if (/\b(?:undefined|lorem ipsum|page not found|create next app|generated by create next app)\b/i.test(text)) {
        report(path, `Placeholder ${name} "${text}"`);
    } else if (text.length < min || !/\p{L}/u.test(text)) {
        report(path, `Review short or uninformative ${name} "${text}"`, true);
    }
    const key = text.toLowerCase();
    if (!seen.has(key)) seen.set(key, []);
    seen.get(key).push(path);
}

function checkAnswers(path, document, questions) {
    const faq = document.querySelector("#faq");
    if (!faq || !Array.isArray(questions) || !questions.length) {
        report(path, "Missing FAQ section or structured answers");
        return;
    }
    const clean = text => text.replace(/\s+/g, " ").trim();
    const content = clean(faq.text);
    for (const question of questions) {
        const answer = question.acceptedAnswer?.text;
        if (!question.name || !answer || !content.includes(clean(question.name))) {
            report(path, "FAQ structured question or answer is missing");
            continue;
        }
        if (path !== "/") {
            if (!content.includes(clean(answer))) report(path, "FAQ answer missing from page: " + question.name);
            continue;
        }
        const id = URL.parse(question.url)?.hash.slice(1);
        const item = id && faq.querySelector("#" + id);
        const body = item?.querySelector(".faq-answer");
        if (!body || !item.querySelector("#" + id + "-answer") || question.acceptedAnswer["@id"] !== question.url + "-answer") {
            report(path, "Broken FAQ permalink: " + question.name);
            continue;
        }
        const steps = item.querySelectorAll("li").map((li, i) => (i + 1) + ". " + li.text);
        if (clean([body.text, ...steps].join(" ")) !== clean(answer)) {
            report(path, "FAQ answer differs from structured text: " + question.name);
        }
    }
    if (path === "/" && questions.length !== faq.querySelectorAll("details").length) {
        report(path, "Homepage question count differs from the structured answers");
    }
}

function structuredData(path, document) {
    const scripts = document.querySelectorAll('script[type="application/ld+json"]');
    if (!scripts.length) report(path, "Missing JSON-LD", true);
    for (const script of scripts) {
        blocks++;
        let data;
        try {
            data = JSON.parse(script.rawText);
        } catch (error) {
            report(path, `Invalid JSON-LD (${error.message})`);
            continue;
        }
        if (Array.isArray(data) && !data.length) report(path, "Empty JSON-LD array");
        for (const root of [data].flat()) {
            if (!root?.["@context"]) report(path, "Missing JSON-LD @context", true);
            const nodes = root?.["@graph"] ?? [root];
            if (!Array.isArray(nodes) || !nodes.some(node => node?.["@type"])) {
                report(path, "JSON-LD needs a typed entity or @graph");
                continue;
            }
            for (const node of nodes) {
                const types = [node?.["@type"]].flat();
                if (types.includes("FAQPage")) checkAnswers(path, document, node.mainEntity);
                if (!types.some(type => ["BlogPosting", "Article", "WebPage", "ProfilePage", "AboutPage", "ContactPage"].includes(type))) continue;
                const url = node.url ?? node.mainEntityOfPage?.["@id"];
                if (typeof url === "string" && URL.parse(url)?.href !== published + path) {
                    report(path, `JSON-LD ${types.join("/")} points to ${url}`, true);
                }
            }
        }
    }
}

async function builtPages() {
    try {
        const manifest = JSON.parse(await readFile(new URL("../.next/prerender-manifest.json", import.meta.url), "utf8"));
        return Object.keys(manifest.routes).filter(path => {
            const route = manifest.routes[path];
            return route.routeType === "page" && !privatePath.test(path) && (route.initialStatus ?? 200) === 200;
        });
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
        report(".next", "No production manifest. Run next build to check for omitted pages.", true);
        return [];
    }
}

async function inspect(path, listed) {
    const response = await request(path, "text/html", !listed);
    if (!response) return;
    const document = html.parse(await response.text());
    const directives = [response.headers.get("x-robots-tag"),
        ...document.querySelectorAll('meta[name="robots"],meta[name="googlebot"]').map(m => m.getAttribute("content"))];
    if (directives.some(rule => /\b(noindex|none)\b/i.test(rule))) {
        if (listed) report(path, "Sitemap lists a noindex page");
        else excluded++;
        return;
    }
    const links = document.querySelectorAll('link[rel="canonical"]');
    const canonical = links[0]?.getAttribute("href");
    const expected = published + path;
    const actual = URL.parse(canonical);
    if (!listed && links.length === 1 && actual && actual.href === published + actual.pathname && urls.has(actual.pathname)) {
        excluded++;
        return; // An alternate URL pointing at a listed canonical page.
    }
    pages++;
    checkPageRules(path);
    if (!listed) report(path, "Public build route omitted from sitemap. Check its slug, canonical or indexing policy.");
    if (links.length !== 1 || actual?.href !== expected) {
        report(path, `Expected one canonical ${expected}, found ${links.length} (${canonical || "missing"})`);
    }
    metadata(path, "title", document.querySelectorAll("title").map(t => t.text), titles, 10);
    metadata(path, "description", document.querySelectorAll('meta[name="description"]').map(m => m.getAttribute("content")), descriptions, 40);
    if (document.querySelectorAll("h1").length !== 1) report(path, "Expected one primary heading", true);
    const preview = document.querySelector('meta[property="og:url"]')?.getAttribute("content");
    if (URL.parse(preview)?.href !== expected) report(path, "Open Graph URL does not match canonical", true);
    for (const field of ["title", "description", "image"]) {
        for (const attribute of [`property="og:${field}"`, `name="twitter:${field}"`]) {
            if (!document.querySelector(`meta[${attribute}]`)?.getAttribute("content")) report(path, "Missing " + attribute, true);
        }
    }
    structuredData(path, document);
    // Check outgoing page slugs without following arbitrary links or assets.
    const destinations = new Set();
    for (const link of document.querySelectorAll("a[href]")) {
        const target = URL.parse(link.getAttribute("href"), expected);
        if (target?.origin !== published || privatePath.test(target.pathname) || /\.[^/]+$/.test(target.pathname)) continue;
        if (target.pathname !== path && !urls.has(target.pathname)) destinations.add(target.pathname);
    }
    for (const slug of destinations) report(path, `Link to ${slug} is outside the sitemap. Check spelling or use the canonical URL.`, true);
}

console.log(`Crawling ${local} only. Expected published origin ${published}`);
const robots = await request("/robots.txt", "text/plain");
const rules = await robots?.text() || "";
const checks = ["googlebot", "bingbot", "oai-searchbot", "perplexitybot", "claude-searchbot"]
    .map(bot => crawlerRules(rules, bot));
const checkPageRules = path => checks.forEach(check => check(path));
const checkImageRules = crawlerRules(rules, "googlebot-image");
const declared = [...rules.matchAll(/^sitemap:\s*(\S+)/gim)].map(m => m[1]);
for (const file of ["/sitemap.xml", "/image-sitemap.xml"]) {
    if (!declared.includes(published + file)) report("/robots.txt", `Missing Sitemap: ${published + file}`);
}
const urls = await sitemap("/sitemap.xml");
const imagePages = await sitemap("/image-sitemap.xml", true);
for (const path of imagePages) if (!urls.has(path)) report(path, "Image sitemap references a page absent from the main sitemap");
if (urls.size) {
    for (const path of new Set([...urls, ...await builtPages()])) await inspect(path, urls.has(path));
    for (const path of images) {
        checkImageRules(path);
        await request(path, "image");
    }
}

for (const [name, values] of [["title", titles], ["description", descriptions]]) {
    for (const [text, paths] of values) {
        if (paths.length < 2) continue;
        for (const path of paths) report(path, `Duplicate ${name} "${text.slice(0, 85)}"`, true);
    }
}
for (const [message, paths] of issues) {
    const extra = paths.length > 12 ? ` (+${paths.length - 12} more)` : "";
    console.log(`${message}\n    ${paths.slice(0, 12).join(", ")}${extra}`);
}
console.log(`${urls.size} sitemap URLs, ${pages} public pages, ${excluded} alternates/redirects/noindex, ${blocks} JSON-LD blocks, ${imagePages.size} image pages, ${images.size} images. ${errors} errors, ${warnings} warnings.`);
if (errors || (warnings && process.argv.includes("--strict"))) process.exitCode = 1;
