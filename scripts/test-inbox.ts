import assert from "node:assert/strict";
import test from "node:test";
import { deleteMessage, loadMessages } from "../app/msg/actions";
import { signIn } from "../app/visitors/actions";
import { visitorDetails } from "../lib/visitor-details";
import { enquiryDetails, landingSource, viewDetails } from "../lib/visit";
import { sourceName } from "../lib/source-names";

test("enquiries accept only public pages, form routes and supported actions", () => {
    const id = "dcedb875-1747-4a87-bb2d-e6253aa508bb";
    const pages = new Set(["/", "/services", "/contact"]);
    const h = new Headers({ "x-enquiry-id": id, "x-enquiry-kind": "form", "x-enquiry-from": "/services" });
    assert.deepEqual(enquiryDetails(h, "/contact", pages), { id, kind: "form", source: "/services" });
    assert.equal(enquiryDetails(h, "/services", pages), null);
    h.set("x-enquiry-kind", "whatsapp");
    assert.equal(enquiryDetails(h, "/visitors", pages), null);
    h.set("x-enquiry-from", "/services?query=private");
    assert.equal(enquiryDetails(h, "/contact", pages)?.source, "/contact");
    h.set("x-enquiry-kind", "unknown");
    assert.equal(enquiryDetails(h, "/", pages), null);
});

test("only a referring domain or recognised campaign label is collected", () => {
    const url = new URL("https://abisolutions.in/services?utm_source=person%40example.org");
    assert.equal(landingSource("https://www.google.com/search?q=personal", url), "google.com");
    assert.equal(landingSource("https://abisolutions.in/blog", url), "");
    assert.equal(landingSource("http://192.0.2.1/example", url), "");
    assert.equal(landingSource("", url), "");
    url.searchParams.set("utm_source", "Instagram");
    assert.equal(landingSource("", url), "instagram");
});

test("source labels distinguish missing information from recognised links without retaining click IDs", () => {
    const from = (query: string, ref = "") => sourceName(landingSource(ref, new URL("https://abisolutions.in/?" + query)));
    assert.equal(from(""), "No referrer");
    assert.equal(sourceName("Unknown"), "Not recorded");
    assert.equal(from("utm_source=IG&fbclid=secret"), "Instagram");
    assert.equal(from("utm_source=whatsapp"), "WhatsApp");
    assert.equal(from("fbclid=secret"), "Meta");
    assert.equal(from("fbclid=secret", "https://l.instagram.com/"), "Instagram");
    assert.equal(from("gclid=secret"), "Google Ads");
    assert.equal(from("msclkid=secret"), "Microsoft Ads");
    assert.equal(from("utm_source=not-approved", "https://example.org/path?private"), "example.org");
});

test("history requires a page ID, numeric elapsed time and a safe source", () => {
    const id = "dcedb875-1747-4a87-bb2d-e6253aa508bb";
    const headers = new Headers({
        "x-view-id": id, "x-visible-ms": "5500", "x-visit-source": "example.org/path?name=private",
    });
    assert.deepEqual(viewDetails(headers), { id, visible: 5500, source: "" });
    headers.set("x-visible-ms", "-200");
    assert.equal(viewDetails(headers), null);
    headers.set("x-visible-ms", "0");
    headers.set("x-view-id", "invalid");
    assert.equal(viewDetails(headers), null);
});

test("visitor login rejects missing or incorrect credentials before accessing storage", async () => {
    const original = process.env;
    process.env = { ...original };
    try {
        delete process.env.VISITOR_ADMIN_HASH;
        delete process.env.DATABASE_URL;
        assert.equal(await signIn(""), false);
        process.env.VISITOR_ADMIN_HASH = "0".repeat(64);
        assert.equal(await signIn("wrong"), false);
    } finally {
        process.env = original;
    }
});

test("visitor details retain only approximate location and device type", () => {
    const headers = new Headers({
        "x-vercel-ip-city": "S%C3%A3o+Paulo",
        "x-vercel-ip-country-region": "SP",
        "x-vercel-ip-country": "BR",
        "x-forwarded-for": "192.0.2.23",
        "user-agent": "Android Mobile",
    });
    assert.deepEqual(visitorDetails(headers), {
        city: "São Paulo", region: "SP", country: "BR", device: "Mobile",
    });
    headers.set("x-vercel-ip-city", "%xy");
    assert.equal(visitorDetails(headers).city, "");
});

// Test the server-side guards without touching the configured Firebase project.
test("inbox rejects a missing secret, legacy public credentials and invalid paths", async () => {
    const original = process.env;
    process.env = {
        ...original,
        NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-local",
        NEXT_PUBLIC_MSG_DASH_PASSWORD: "legacy",
        FIREBASE_SERVICE_ACCOUNT_JSON: "invalid-test-credential",
    };
    try {
        delete process.env.MSG_DASH_PASSWORD;
        assert.equal(await loadMessages("legacy"), "setup-required");
        assert.equal(await deleteMessage("legacy", "test"), false);
        process.env.MSG_DASH_PASSWORD = "private-test";
        assert.equal(await loadMessages("legacy"), null);
        assert.equal(await deleteMessage("legacy", "test"), false);
        assert.equal(await deleteMessage("private-test", "parent/nested/other"), false);
        assert.equal(await deleteMessage("private-test", ""), false);
    } finally {
        process.env = original;
    }
});
