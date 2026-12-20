"use server";

import { timingSafeEqual } from "node:crypto";
import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";

// The form uses the web SDK with create-only rules. The inbox uses an IAM
// identity that stays on the server. Never fall back to the old public secret.
function contacts() {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!projectId) throw new Error("Missing Firebase project");
    const account = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    const app = getApps().find((a) => a.name === "inbox") ?? initializeApp({
        projectId,
        credential: account ? cert(JSON.parse(account)) : applicationDefault(),
    }, "inbox");
    return getFirestore(app).collection("contacts");
}

function authorized(password: string) {
    const expected = process.env.MSG_DASH_PASSWORD;
    if (!expected || typeof password !== "string") return false;
    const supplied = Buffer.from(password);
    const secret = Buffer.from(expected);
    return supplied.length === secret.length && timingSafeEqual(supplied, secret);
}

export async function loadMessages(password: string) {
    if (!process.env.MSG_DASH_PASSWORD || !process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) {
        return "setup-required" as const;
    }
    if (!authorized(password)) return null;
    const snapshot = await contacts().orderBy("createdAt", "desc").get();
    return snapshot.docs.map((item) => {
        const { name, email, message, createdAt } = item.data();
        return {
            id: item.id,
            name: typeof name === "string" ? name : "",
            email: typeof email === "string" ? email : "",
            message: typeof message === "string" ? message : "",
            createdAt: createdAt instanceof Timestamp ? createdAt.toMillis() : null,
        };
    });
}

export async function deleteMessage(password: string, id: string) {
    if (!authorized(password) || typeof id !== "string" || !id || id.includes("/")) return false;
    await contacts().doc(id).delete();
    return true;
}
