import { createHash } from "node:crypto";
import { neon } from "@neondatabase/serverless";

export function visitorStore() {
    if (!process.env.DATABASE_URL) throw new Error("Visitor database unavailable");
    return neon(process.env.DATABASE_URL);
}

export function digest(value: string) {
    return createHash("sha256").update(value).digest("hex");
}
