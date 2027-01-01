import assert from "node:assert/strict";
import { readdirSync, statSync } from "node:fs";
import { join, sep } from "node:path";
import test from "node:test";
import { GET } from "../app/image-sitemap.xml/route";
import { GET as rssFeed } from "../app/feed.xml/route";
import { postSchema } from "../app/blog/postSeo";
import sitemap from "../app/sitemap";
import { articles } from "../lib/articles";
import { blogPosts, getBlogPost } from "../lib/blog";
import { postExtras } from "../lib/blog-extras";
import { locationsData } from "../lib/locations";
import { serviceAliases } from "../lib/services-seo";
import { SITE_UPDATED, SITE_URL } from "../lib/site";

test("sitemap covers each public page once and excludes aliases, demos and the inbox", () => {
    const staticPaths = readdirSync("app", { recursive: true, encoding: "utf8" })
        .map((file) => "/" + file.split(sep).join("/"))
        .filter((file) => file.endsWith("/page.tsx") && !file.includes("["))
        .map((file) => file.slice(0, -"/page.tsx".length))
        .filter((path) => path !== "/animated-beam" && path !== "/msg" && path !== "/visitors");

    const expected = [
        ...staticPaths,
        ...Object.keys(serviceAliases).map((slug) => `/services/${slug}`),
        ...Object.values(locationsData).map(({ slug }) => `/locations/${slug}`),
        ...blogPosts.map(({ slug }) => `/blog/${slug}`),
    ].map((path) => SITE_URL + path);

    const entries = sitemap();
    const urls = entries.map(({ url }) => url);
    assert.equal(new Set(urls).size, urls.length);
    assert.deepEqual(urls.sort(), expected.sort());
    assert.equal(entries.find(({ url }) => url === SITE_URL)?.lastModified, SITE_UPDATED);
    assert.equal(entries.find(({ url }) => url === SITE_URL + "/about")?.lastModified, "2026-12-20");
});

test("published guides have stable URLs, citations and matching feed and sitemap entries", async () => {
    const feed = await (await rssFeed()).text();
    const entries = new Map(sitemap().map(({ url, lastModified }) => [url, lastModified]));
    const items = [...feed.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(match => match[1]);
    assert.equal(items.length, blogPosts.length);
    assert.equal(entries.get(SITE_URL + "/blog"), blogPosts[0].date);
    for (const [i, post] of blogPosts.entries()) {
        assert.match(post.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
        assert.ok(i === 0 || blogPosts[i - 1].date >= post.date);
        const schema = postSchema(post);
        // The December revision added citations and answers to older articles.
        // The feed retains the original publication date.
        const revised = Object.hasOwn(postExtras, post.slug) ? "2026-12-22" : post.date;
        assert.ok(revised >= post.date, post.slug);
        assert.equal(entries.get(schema.url), revised);
        assert.ok(items[i].includes(`<link>${schema.url}</link>`), post.slug);
        assert.ok(items[i].includes(`<pubDate>${new Date(schema.datePublished).toUTCString()}</pubDate>`));
    }
    for (const article of articles) {
        assert.equal(getBlogPost(article.slug), article);
        const sources = article.sources ?? [];
        assert.ok(sources.length && sources.every(s => s.title && new URL(s.url).protocol === "https:"));
        assert.deepEqual(postSchema(article).citation?.map(s => s.url), sources.map(s => s.url));
    }
});

test("image sitemap associates existing public files with canonical pages", async () => {
    const pages = new Set(sitemap().map(({ url }) => url));
    const response = GET();
    assert.match(response.headers.get("content-type") ?? "", /^application\/xml/);
    const xml = await response.text();
    const images = new Map<string, string[]>();

    for (const [, block] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
        const page = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
        assert.ok(page && pages.has(page) && !images.has(page), page);
        const sources = Array.from(block.matchAll(/<image:loc>([^<]+)<\/image:loc>/g), (match) => match[1]);
        assert.ok(sources.length > 0);
        assert.equal(new Set(sources).size, sources.length);
        for (const source of sources) {
            const url = new URL(source);
            assert.equal(source, SITE_URL + url.pathname);
            assert.ok(statSync(join("public", url.pathname)).isFile(), source);
        }
        images.set(page, sources);
    }

    assert.ok(images.get(SITE_URL)?.includes(SITE_URL + "/seasons/landscapes/onam.webp"));
    assert.ok(images.get(SITE_URL + "/projects")?.includes(SITE_URL + "/projects/drift.webp"));
    assert.ok(images.get(SITE_URL + "/abhijith-pa")?.includes(SITE_URL + "/photos/abhijith-pa-workspace.jpg"));
    for (const { slug, coverImage } of articles) {
        if (coverImage) assert.ok(images.get(SITE_URL + "/blog/" + slug)?.includes(SITE_URL + coverImage));
    }
    assert.deepEqual(images.get(SITE_URL + "/about"), [SITE_URL + "/photos/abhijith-pa-hero-hoodie.webp"]);
});
