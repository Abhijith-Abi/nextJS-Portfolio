import assert from "node:assert/strict";
import test from "node:test";
import { deleteMessage, loadMessages } from "../app/msg/actions";
import { signIn } from "../app/visitors/actions";
import { visitorDetails } from "../lib/visitor-details";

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
