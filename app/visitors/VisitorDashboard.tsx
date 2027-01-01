"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock3, Eye, EyeOff,
    Globe2, Layers, Link2, LockKeyhole, LogOut, Monitor, Moon, Smartphone, Sun, Tablet, Trash2, Users } from "lucide-react";
import { ClearHistoryDialog, type Selection } from "./ClearHistoryDialog";
import { signIn, signOut, visitorReport } from "./actions";
import { TrafficCharts } from "./TrafficCharts";
import { EnquiryReport } from "./EnquiryReport";
import styles from "./Visitors.module.css";

type Report = NonNullable<Awaited<ReturnType<typeof visitorReport>>>;
type Visit = Report["visits"][number];

const time = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", second: "2-digit" });
const date = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });

function duration(ms: number | null) {
    if (ms === null) return "Unknown";
    if (ms < 1000) return "<1s";
    if (ms < 10000) return (ms / 1000).toFixed(1) + "s";
    const seconds = Math.floor(ms / 1000);
    return [seconds >= 3600 && Math.floor(seconds / 3600) + "h",
        seconds >= 60 && Math.floor(seconds / 60) % 60 + "m", seconds % 60 + "s"].filter(Boolean).join(" ");
}

function Device({ name }: { name: string }) {
    const Icon = name === "Mobile" ? Smartphone : name === "Tablet" ? Tablet : Monitor;
    return <span className={styles.device}><Icon size={15} aria-hidden /> {name}</span>;
}

function VisitRow({ visit, onClear }: { visit: Visit; onClear: (selection: Selection) => void }) {
    const { views } = visit;
    const first = views[0];
    const legacy = first.ms === null;
    const SourceIcon = visit.hasSource && !visit.referrer ? Link2 : Globe2;
    const entry = first.page === "/" ? "Home" : first.page;
    const total = views.reduce((sum, item) => sum + (item.ms ?? 0), 0);
    return (
        <details className={styles.visit}>
            <summary>
                <span className={styles.identity}>
                    <b>{date.format(first.started)}</b>
                    <span>{time.format(first.started)}</span>
                </span>
                <span className={styles.place}><b>{visit.location}</b><Device name={visit.device} /></span>
                <span className={styles.source}>
                    <SourceIcon size={15} aria-hidden />
                    <span>
                        <b>{visit.source}</b>
                        <span>{legacy ? "Last page" : "Entry"} · {entry}</span>
                    </span>
                </span>
                <span className={styles.pages}>{legacy ? "Last page" : views.length + (views.length === 1 ? " page" : " pages")}</span>
                <span className={styles.duration}><Clock3 size={15} aria-hidden />{duration(legacy ? null : total)}</span>
                <ChevronDown size={17} aria-hidden className={styles.arrow} />
            </summary>
            <div className={styles.detail}>
                <div className={styles.detailHead}>
                    <strong>{legacy ? "Last recorded page" : "Pages viewed"}</strong>
                    <span>Browser #{visit.visitor}</span>
                </div>
                {legacy && <p>Only the last page and last seen time were saved before visit history began.</p>}
                {!legacy && <p className={styles.referral}>
                    {!visit.hasSource ? "No referral information was shared. This can happen with typed links, bookmarks or apps that hide the source." :
                        visit.referrer ? "First known referring site · " + visit.referrer : "First known link source · " + visit.source}
                </p>}
                <ol>
                    {views.map((view, index) => (
                        <li key={index}>
                            <time dateTime={new Date(view.started).toISOString()}>{time.format(view.started)}</time>
                            <a href={view.page} target="_blank" rel="noreferrer">{view.page === "/" ? "Home" : view.page}</a>
                            <span>{duration(view.ms)}</span>
                        </li>
                    ))}
                </ol>
                <button type="button" className={styles.clearButton} onClick={() => onClear({
                    id: visit.id, label: date.format(first.started) + " · " + time.format(first.started) + " IST · Browser #" + visit.visitor,
                })}><Trash2 size={15} aria-hidden /> Delete visit</button>
            </div>
        </details>
    );
}

function Brand() {
    return <Link prefetch={false} className={styles.brand} href="/" aria-label="Abi Solutions home">
        <span aria-hidden />Abi Solutions
    </Link>;
}

export function VisitorDashboard({ initialReport }: { initialReport: Report | null | undefined }) {
    const [report, setReport] = useState(initialReport);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const initial = useRef(true);
    const [revision, refresh] = useState(0);
    const [days, setDays] = useState(7);
    const [page, setPage] = useState(0);
    const [light, setLight] = useState(false);
    const [reveal, setReveal] = useState(false);
    const [selection, setSelection] = useState<Selection | null>(null);
    const [notice, setNotice] = useState("");
    const clearButton = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (selection) return;
        let active = true;
        let timer: number;
        let pending = false;
        async function sync() {
            if (document.hidden || pending) return;
            pending = true;
            window.clearTimeout(timer);
            let repeat = false;
            try {
                const data = await visitorReport(page, days);
                if (!active) return;
                setReport(data);
                setError("");
                repeat = !!data;
            } catch {
                if (active) setError("Could not refresh visitor counts. Retrying…");
                repeat = true;
            } finally {
                pending = false;
                if (active) setLoading(false);
                if (repeat && active) timer = window.setTimeout(sync, 15000);
            }
        }
        if (initial.current && initialReport !== undefined) {
            if (initialReport) timer = window.setTimeout(sync, 15000);
        } else {
            void sync();
        }
        initial.current = false;
        document.addEventListener("visibilitychange", sync);
        return () => {
            active = false;
            window.clearTimeout(timer);
            document.removeEventListener("visibilitychange", sync);
        };
    }, [revision, page, days, initialReport, selection]);

    useEffect(() => {
        if (!notice) return;
        const timer = window.setTimeout(() => setNotice(""), 6000);
        return () => window.clearTimeout(timer);
    }, [notice]);

    if (report === undefined) return (
        <main id="main-content" className={styles.dashboard}>
            <div className={styles.wrap}>
                <p className={styles.note} role="status">{error || "Checking your session…"}</p>
                {error && <button type="button" onClick={() => refresh(v => v + 1)}>Retry now</button>}
            </div>
        </main>
    );

    if (!report) return (
        <main id="main-content" className={styles.login}>
            <div className={styles.loginArt}>
                <Brand />
                <div><p>abisolutions.in</p><h1>Visitor analytics</h1></div>
            </div>
            <section>
                <div className={styles.form}>
                    <LockKeyhole size={25} aria-hidden />
                    <h2>Private dashboard</h2>
                    <p>Sign in to view live traffic and visit history.</p>
                    <form method="post" onSubmit={async event => {
                        event.preventDefault();
                        const form = event.currentTarget;
                        const password = String(new FormData(form).get("password") ?? "");
                        setLoading(true);
                        try {
                            if (await signIn(password.trim())) {
                                form.reset();
                                setReveal(false);
                                refresh(v => v + 1);
                                return;
                            }
                            setError("Incorrect dashboard password.");
                        } catch { setError("Could not sign in. Please try again."); }
                        setLoading(false);
                    }}>
                        <label htmlFor="dashboard-password">Dashboard password</label>
                        <div className={styles.password}>
                            <input id="dashboard-password" required type={reveal ? "text" : "password"} name="password"
                                autoComplete="current-password" maxLength={128} />
                            <button type="button" aria-label={reveal ? "Hide password" : "Show password"} onClick={() => setReveal(!reveal)}>
                                {reveal ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        <button type="submit" disabled={loading}>
                            {loading ? "Checking…" : "Sign in"} <ArrowRight size={18} aria-hidden />
                        </button>
                        {error && <p role="alert">{error}</p>}
                    </form>
                </div>
            </section>
        </main>
    );

    const switching = page !== report.page || days !== report.days;
    return (
        <main id="main-content" className={styles.dashboard} data-light={light}>
            <div className={styles.landscape} />
            <div className={styles.wrap}>
                <header className={styles.header}>
                    <Brand />
                    <button type="button" aria-label={light ? "Dark mode" : "Light mode"} onClick={() => setLight(!light)}>
                        {light ? <Moon size={17} /> : <Sun size={17} />}
                    </button>
                    <button type="button" disabled={loading} onClick={async () => {
                        setLoading(true);
                        try {
                            await signOut();
                            setReport(null);
                            setPage(0);
                            setDays(7);
                            refresh(v => v + 1);
                        } catch { setError("Sign out failed. Please try again."); }
                        setLoading(false);
                    }}><LogOut size={15} /> Sign out</button>
                </header>
                <div className={styles.title}>
                    <h1>Visitor overview</h1>
                    <p>abisolutions.in <span>·</span> Updated {time.format(report.updatedAt)} IST</p>
                </div>
                <dl className={styles.numbers}>
                    <div><dt><i />Online now</dt><dd>{report.online.toLocaleString()}</dd></div>
                    <div><dt><Users size={16} />Today</dt><dd>{report.today.toLocaleString()}</dd></div>
                    <div><dt><CalendarDays size={16} />Last 7 days</dt><dd>{report.week.toLocaleString()}</dd></div>
                    <div><dt><Layers size={16} />Last 30 days</dt><dd>{report.month.toLocaleString()}</dd></div>
                </dl>
                {error && <p role="alert">{error}</p>}
                <section className={styles.live}>
                    <h2><i />Live now</h2>
                    {!report.online && <p>No visitors active in the last minute.</p>}
                    {!!report.online && <ul>
                        {report.active.map(({visitor, page, device, location, seconds}) => (
                            <li key={visitor}>
                                <span>#{visitor}</span><b>{page === "/" ? "Home" : page}</b>
                                <span>{location}</span><Device name={device} /><span>{seconds}s ago</span>
                            </li>
                        ))}
                    </ul>}
                </section>
                <section className={styles.history} aria-busy={days !== report.days} aria-label="Traffic charts">
                    <header>
                        <h2>{days === 1 ? "Hourly arrivals" : "Daily visitors"}</h2>
                        <div className={styles.filters}>
                            {[1, 7, 30].map(n => <button type="button" key={n} aria-pressed={days === n}
                                onClick={() => { setDays(n); setPage(0); }}>{n === 1 ? "Today" : n + " days"}</button>)}
                        </div>
                    </header>
                    {days !== report.days ? <p>Loading traffic…</p> :
                        <TrafficCharts key={days} traffic={report.traffic} days={days} />}
                </section>
                {days === report.days && <EnquiryReport data={report.enquiries} days={days} />}
                <section className={styles.history} aria-busy={switching}>
                    <header>
                        <div>
                            <h2>Visit history</h2>
                            <span className={styles.range}>{days === 1 ? "Today" : "Last " + days + " days"} · IST</span>
                        </div>
                        <button type="button" ref={clearButton} className={styles.clearButton} disabled={switching}
                            onClick={() => setSelection("bulk")}><Trash2 size={15} aria-hidden /> Clear history</button>
                    </header>
                    {notice && <div role="status" className={styles.notice}>{notice}</div>}
                    {switching ? <p>Loading visits…</p> : !report.visits.length ? <p>No visits in this period.</p> : <>
                        <div className={styles.columns}>
                            <span>Visit time (IST)</span><span>Location &amp; device</span><span>Source &amp; entry</span><span>Pages</span><span>Visible time</span>
                        </div>
                        {report.visits.map(visit => <VisitRow key={visit.id} visit={visit} onClear={setSelection} />)}
                    </>}
                    {(report.hasOlder || page > 0) && <nav aria-label="Visit history">
                        <button disabled={!page || switching} onClick={() => setPage(page - 1)}><ChevronLeft size={16} /> Newer</button>
                        Page {page + 1}
                        <button disabled={!report.hasOlder || switching} onClick={() => setPage(page + 1)}>Older <ChevronRight size={16} /></button>
                    </nav>}
                </section>
                <p className={styles.note}>Counts are per browser. Each ranking shows up to five results.
                    Page views exclude older records with only a last seen time. Visits restart after 30 minutes of inactivity.
                    Time counts visible tabs and can overlap across windows. Locations are approximate.
                    Live activity refreshes every 15 seconds and shows up to 100 browsers.</p>
            </div>
            {selection && <ClearHistoryDialog selection={selection}
                onExpired={() => {
                    setSelection(null);
                    setReport(null);
                    setError("Session expired. Please sign in again.");
                }}
                onClose={count => {
                    setSelection(null);
                    if (count) {
                        setNotice(count + (count === 1 ? " visit deleted." : " visits deleted."));
                        setPage(0);
                        clearButton.current?.focus();
                    }
                }} />}
        </main>
    );
}
