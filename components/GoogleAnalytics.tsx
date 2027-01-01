"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { enquirySignal, landingSource, type EnquiryKind } from "@/lib/visit";
import { CONTACT } from "@/lib/site";
import styles from "./GoogleAnalytics.module.css";

type Choice = "site" | "allow" | "decline";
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
    return "site";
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
            Analytics settings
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
function report(action: "visit" | "forget", path: string, view?: Record<string, string>) {
    lastReport = lastReport.then(() => {
        const current = preference();
        if (action === "visit" && (current === "decline" || current === "blocked")) return;
        return fetch("/api/presence", {
            method: "POST", credentials: "same-origin", referrerPolicy: "origin",
            headers: { "X-Visitor-Action": action, "X-Visitor-Page": path, ...view },
            keepalive: true,
        });
    }).catch(() => undefined);
    return lastReport;
}

function ConsentPanel({ gaId, path }: { gaId: string; path: string }) {
    const consent = useSyncExternalStore(subscribe, preference, () => null);
    const [editing, setEditing] = useState(false);
    const panel = useRef<HTMLElement>(null);
    const trigger = useRef<HTMLElement | null>(null);
    const previous = useRef<string | null>(null);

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
        if (consent) clearAnalyticsCookies(gaId);
    }, [consent, gaId]);

    const measuring = consent === "site" || consent === "allow";
    useEffect(() => {
        if (!measuring || !navigator.cookieEnabled || !crypto.randomUUID || window.self !== window.top) {
            previous.current = null;
            return;
        }
        const source = landingSource(document.referrer, new URL(location.href));
        const referrer = document.referrer ? new URL(document.referrer) : null;
        const from = previous.current ?? (referrer?.origin === location.origin ? referrer.pathname : "");
        previous.current = path;
        let id = crypto.randomUUID();
        let visible = 0;
        let since: number | null = null;
        let lastUpdate = Date.now();
        let timer: number;

        function send(kind?: EnquiryKind) {
            const current = preference();
            if (since === null || current === "decline" || current === "blocked") return;
            const now = performance.now();
            if (Date.now() - lastUpdate >= 1800000) {
                id = crypto.randomUUID();
                visible = 0;
            } else {
                visible += Math.min(now - since, 30000);
            }
            since = now;
            lastUpdate = Date.now();
            void report("visit", path, {
                "X-View-Id": id,
                "X-Visible-Ms": String(Math.round(visible)),
                "X-Visit-Source": source,
                ...(kind && {
                    "X-Enquiry-Id": crypto.randomUUID(),
                    "X-Enquiry-Kind": kind,
                    "X-Enquiry-From": path === "/contact" && /^\/[a-z0-9/-]*$/i.test(from) ? from : "",
                }),
            });
        }
        function onLink(event: MouseEvent) {
            const link = event.target instanceof Element ? event.target.closest("a") : null;
            if (link && link.origin + link.pathname === CONTACT.whatsapp) send("whatsapp");
        }
        function onEnquiry(event: Event) {
            const kind = (event as CustomEvent).detail;
            if (kind === "form" || kind === "whatsapp") send(kind);
        }
        function pause() {
            window.clearInterval(timer);
            send();
            since = null;
        }
        function resume() {
            if (document.hidden || since !== null) return;
            since = performance.now();
            send();
            timer = window.setInterval(send, 25000);
        }
        function visibility() {
            if (document.hidden) pause();
            else resume();
        }
        resume();
        document.addEventListener("click", onLink, true);
        window.addEventListener(enquirySignal, onEnquiry);
        document.addEventListener("visibilitychange", visibility);
        window.addEventListener("pagehide", pause);
        window.addEventListener("pageshow", resume);
        return () => {
            pause();
            document.removeEventListener("click", onLink, true);
            window.removeEventListener(enquirySignal, onEnquiry);
            document.removeEventListener("visibilitychange", visibility);
            window.removeEventListener("pagehide", pause);
            window.removeEventListener("pageshow", resume);
        };
    }, [measuring, path]);

    function close(value?: Choice) {
        if (value === "decline" && consent !== "decline") void report("forget", path);
        if (value) save(value);
        setEditing(false);
        trigger.current?.focus();
        trigger.current = null;
    }

    if (!editing) return null;
    const blocked = consent === "blocked";
    return (
        <aside ref={panel} tabIndex={-1} aria-label="Analytics cookies" className={styles.panel}
            onKeyDown={event => { if (editing && event.key === "Escape") close(); }}>
            <div className={styles.heading}>
                <strong>Analytics settings</strong>
                <button type="button" onClick={() => close()}>Close</button>
            </div>
            <p>
                {blocked ? "Your browser’s privacy setting keeps analytics off." :
                    "Site analytics uses a cookie to measure visits, approximate location, traffic sources, page time, WhatsApp clicks and form submissions for 30 days. Google Analytics is optional."}{" "}
                <Link href="/privacy" prefetch={false} onClick={() => close()}>Privacy</Link>
            </p>
            <div className={styles.actions}>
                <button type="button" aria-pressed={consent === "decline"} onClick={() => close("decline")}>Turn off &amp; delete</button>
                {!blocked && <>
                    <button type="button" aria-pressed={consent === "site"} onClick={() => close("site")}>Site only</button>
                    <button type="button" aria-pressed={consent === "allow"} onClick={() => close("allow")}>Include Google</button>
                </>}
            </div>
        </aside>
    );
}
