"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "./GoogleAnalytics.module.css";

type Choice = "allow" | "decline";
const key = "analytics-consent-v1";
const settingsEvent = "open-analytics-settings";
const changeEvent = "analytics-consent-changed";
let temporaryChoice: Choice | undefined;

function preference() {
    if (navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) {
        return "blocked";
    }
    if (temporaryChoice) return temporaryChoice;
    try {
        const value = localStorage.getItem(key);
        if (value === "allow" || value === "decline") return value;
    } catch { /* Keep the choice in memory if storage is unavailable. */ }
    return "ask";
}

function subscribe(update: () => void) {
    window.addEventListener("storage", update);
    window.addEventListener(changeEvent, update);
    return () => {
        window.removeEventListener("storage", update);
        window.removeEventListener(changeEvent, update);
    };
}

function save(value: Choice) {
    try {
        localStorage.setItem(key, value);
        temporaryChoice = undefined;
    } catch {
        temporaryChoice = value;
    }
    window.dispatchEvent(new Event(changeEvent));
}

declare global {
    interface Window {
        dataLayer?: IArguments[];
        gtag?: (...args: unknown[]) => void;
        [name: `ga-disable-${string}`]: boolean | undefined;
    }
}

function startAnalytics(id: string) {
    window[`ga-disable-${id}`] = false;
    if (!document.getElementById("ga-loader")) {
        window.dataLayer ??= [];
        window.gtag = function () { window.dataLayer!.push(arguments); };
        // The visitor opted in to measurement only. Never opt in to ads.
        window.gtag("consent", "default", {
            analytics_storage: "granted",
            ad_storage: "denied",
            ad_user_data: "denied",
            ad_personalization: "denied",
        });
        window.gtag("set", "ads_data_redaction", true);
        window.gtag("js", new Date());
        window.gtag("config", id, {
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
            cookie_domain: location.hostname,
        });
        const loader = document.createElement("script");
        loader.id = "ga-loader";
        loader.async = true;
        loader.fetchPriority = "low";
        loader.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
        document.head.append(loader);
    }

    function contact(event: MouseEvent) {
        const link = event.target instanceof Element ? event.target.closest("a") : null;
        if (!link) return;
        const method = link.hostname === "wa.me" ? "whatsapp" : link.protocol === "tel:" ? "phone" :
            link.protocol === "mailto:" ? "email" : link.origin === location.origin &&
            (link.pathname === "/contact" || link.hash === "#contact") ? "contact_form" : null;
        if (method) window.gtag?.("event", "contact_click", { method });
    }
    document.addEventListener("click", contact, true);
    return () => {
        window[`ga-disable-${id}`] = true;
        document.removeEventListener("click", contact, true);
    };
}

function clearAnalyticsCookies(id: string) {
    for (const name of ["_ga", "_ga_" + id.slice(2)]) {
        const expired = name + "=; Max-Age=0; Path=/";
        try {
            document.cookie = expired;
            document.cookie = expired + "; Domain=" + location.hostname;
        } catch { /* Cookie access itself can be disabled by the browser. */ }
    }
}

export function AnalyticsSettings() {
    return (
        <button type="button" className="link-underline hover:text-ink"
            onClick={() => window.dispatchEvent(new Event(settingsEvent))}>
            Cookie settings
        </button>
    );
}

// Never send dashboard routes to either analytics service.
export function GoogleAnalytics({ gaId }: { gaId: string }) {
    const path = usePathname();
    if (path === "/visitors" || path === "/msg") return null;
    return <ConsentPanel gaId={gaId} path={path} />;
}

// Serialize fast navigation and withdrawal with the first cookie response.
let lastReport: Promise<unknown> = Promise.resolve();
function report(action: "allow" | "forget", path: string) {
    lastReport = lastReport.then(() => fetch("/api/presence", {
        method: "POST", credentials: "same-origin", referrerPolicy: "origin",
        headers: { "X-Visitor-Action": action, "X-Visitor-Page": path },
        keepalive: true,
    })).catch(() => undefined);
    return lastReport;
}

function ConsentPanel({ gaId, path }: { gaId: string; path: string }) {
    const consent = useSyncExternalStore(subscribe, preference, () => null);
    const [editing, setEditing] = useState(false);
    const panel = useRef<HTMLElement>(null);
    const trigger = useRef<HTMLElement | null>(null);

    useEffect(() => {
        function open() {
            trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            setEditing(true);
        }
        window.addEventListener(settingsEvent, open);
        return () => window.removeEventListener(settingsEvent, open);
    }, []);
    useEffect(() => {
        if (editing) panel.current?.focus();
    }, [editing]);
    useEffect(() => {
        if (consent === "allow") return startAnalytics(gaId);
        if (consent === "decline" || consent === "blocked") clearAnalyticsCookies(gaId);
    }, [consent, gaId]);

    useEffect(() => {
        if (consent !== "allow") return;
        let active = true;
        let pending = false;
        let timer: number;
        async function update() {
            if (document.hidden || pending) return;
            pending = true;
            window.clearTimeout(timer);
            await report("allow", path);
            pending = false;
            if (active) timer = window.setTimeout(update, 25000);
        }
        void update();
        document.addEventListener("visibilitychange", update);
        return () => {
            active = false;
            window.clearTimeout(timer);
            document.removeEventListener("visibilitychange", update);
        };
    }, [consent, path]);

    function close(value?: Choice) {
        if (value === "decline" && consent === "allow") void report("forget", path);
        if (value) save(value);
        setEditing(false);
        trigger.current?.focus();
        trigger.current = null;
    }

    if (!editing && consent !== "ask") return null;
    const blocked = consent === "blocked";
    return (
        <aside ref={panel} tabIndex={-1} aria-label="Analytics cookies" className={styles.panel}
            onKeyDown={event => { if (editing && event.key === "Escape") close(); }}>
            <p>
                {blocked ? "Your browser’s privacy setting keeps analytics off." :
                    "Allow analytics cookies to measure visits, approximate location and contact clicks?"}{" "}
                <Link href="/privacy" prefetch={false}>Privacy</Link>
            </p>
            <div className={styles.actions}>
                {blocked ? <button type="button" onClick={() => close()}>Close</button> : <>
                    <button type="button" onClick={() => close("decline")}>No thanks</button>
                    <button type="button" onClick={() => close("allow")}>Allow</button>
                </>}
            </div>
        </aside>
    );
}
