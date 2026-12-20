import assert from "node:assert/strict";
import test from "node:test";
import { deleteMessage, loadMessages } from "../app/msg/actions";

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
