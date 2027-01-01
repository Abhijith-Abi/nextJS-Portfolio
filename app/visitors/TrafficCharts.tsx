"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Copy, Link2 } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { sourceName } from "@/lib/source-names";
import type { trafficSeries } from "@/lib/traffic";
import styles from "./TrafficCharts.module.css";

type Traffic = ReturnType<typeof trafficSeries>;
const number = new Intl.NumberFormat("en-IN");
const day = new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", day: "numeric", month: "short" });
const hour = new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", hour: "numeric", hour12: true });

// Labels are already in IST. Render their calendar fields unchanged in all time zones.
function VisitorTrend({ trend, hourly }: { trend: Traffic["trend"]; hourly: boolean }) {
    const [selected, select] = useState<string | null>(null);
    const labels = trend.map(point => (hourly ? hour : day).format(new Date(point.label + "Z")));
    const position = trend.findIndex(point => point.label === selected);
    const current = position === -1 ? trend.length - 1 : position;
    const peak = Math.max(1, ...trend.map(point => point.count));
    const step = Math.pow(10, Math.floor(Math.log10(peak)));
    const top = Math.ceil(peak / step) * step;
    const divisions = top % 4 === 0 ? 4 : top % 3 === 0 ? 3 : top % 2 === 0 ? 2 : 1;
    const format = (index: number) => number.format(trend[index].count) +
        (trend[index].count === 1 ? " visitor" : " visitors");
    const interval = Math.max(1, Math.ceil((trend.length - 1) / 6));

    return (
        <figure className={styles.figure}>
            <figcaption>
                <span>{hourly ? "First recorded activity per browser" : "Unique visitors per day"} · IST</span>
                <div className={styles.inspect}>
                    <button type="button" aria-label="Previous interval" disabled={!current}
                        onClick={() => select(trend[current - 1].label)}><ChevronLeft size={16} /></button>
                    <output aria-live="polite">{labels[current]} <strong>{format(current)}</strong></output>
                    <button type="button" aria-label="Next interval" disabled={current === trend.length - 1}
                        onClick={() => select(trend[current + 1].label)}><ChevronRight size={16} /></button>
                </div>
            </figcaption>
            <div className={styles.plot} data-dense={trend.length > 10}>
                {Array.from({ length: divisions + 1 }, (_, i) => (
                    <div key={i} aria-hidden className={styles.rule} style={{ bottom: i / divisions * 100 + "%" }}>
                        <span>{number.format(i * top / divisions)}</span>
                    </div>
                ))}
                {trend.map(({ label, count }, index) => {
                    const distance = trend.length - 1 - index;
                    const tick = !index || !distance || (distance % interval === 0 && index >= interval * .6);
                    const narrowTick = !index || !distance || (distance % (interval * 2) === 0 && index >= interval * 1.2);
                    return <button key={label} type="button" className={styles.column}
                        aria-label={labels[index] + ", " + format(index)}
                        aria-pressed={index === current} tabIndex={index === current ? 0 : -1}
                        onClick={() => select(label)} onMouseEnter={() => select(label)}
                        onKeyDown={event => {
                            const next = event.key === "ArrowRight" ? index + 1 : event.key === "ArrowLeft" ? index - 1 :
                                event.key === "Home" ? 0 : event.key === "End" ? trend.length - 1 : -1;
                            if (!trend[next]) return;
                            event.preventDefault();
                            select(trend[next].label);
                            event.currentTarget.parentElement?.querySelectorAll("button")[next].focus();
                        }}>
                        {count > 0 ? <span className={styles.bar} style={{ height: count / top * 100 + "%" }} /> :
                            <span className={styles.zero} />}
                        {tick && <span className={styles.tick} data-narrow={narrowTick}>{labels[index]}</span>}
                    </button>;
                })}
            </div>
        </figure>
    );
}

function SourceLinks() {
    const [channel, setChannel] = useState("whatsapp");
    const [path, setPath] = useState("/");
    const [status, setStatus] = useState("");
    const url = SITE_URL + path + "?utm_source=" + channel;
    return <details className={styles.sourceLinks}>
        <summary><Link2 size={15} aria-hidden />Create a source link</summary>
        <p>Share this link on the selected channel. Its label stays with the link even if someone forwards it.</p>
        <label>Source
            <select value={channel} onChange={event => { setChannel(event.target.value); setStatus(""); }}>
                {["whatsapp", "instagram", "facebook", "linkedin", "youtube", "github", "x", "telegram", "email", "newsletter", "resume"].map(key =>
                    <option key={key} value={key}>{sourceName(key)}</option>)}
            </select>
        </label>
        <label>Landing page
            <select value={path} onChange={event => { setPath(event.target.value); setStatus(""); }}>
                {["/", "/services", "/projects", "/contact", "/about", "/blog"].map(page =>
                    <option key={page} value={page}>{page === "/" ? "Home" : page}</option>)}
            </select>
        </label>
        <textarea rows={2} aria-label="Tagged link" readOnly value={url} onFocus={event => event.target.select()} />
        <button type="button" onClick={async () => {
            try {
                await navigator.clipboard.writeText(url);
                setStatus("Copied");
            } catch {
                setStatus("Select the link above to copy it manually.");
            }
        }}><Copy size={14} aria-hidden />Copy link</button>
        <span role="status">{status}</span>
    </details>;
}

function Rankings({ title, rows, pages = false, sources = false }: {
    title: string; rows: Traffic["pages"]; pages?: boolean; sources?: boolean;
}) {
    return <section className={styles.ranking}>
        <header><h3>{title}</h3><span>{pages ? "Views" : "Visitors"}</span></header>
        {!rows.length && <p>No data for this period.</p>}
        <ol>
            {rows.map(({ label, count }) => (
                <li key={label}>
                    <span>{pages && label === "/" ? "Home" : label}</span>
                    <b>{number.format(count)}</b>
                    <div aria-hidden><span style={{ width: count / rows[0].count * 100 + "%" }} /></div>
                </li>
            ))}
        </ol>
        {sources && <SourceLinks />}
    </section>;
}

export function TrafficCharts({ traffic, days }: { traffic: Traffic; days: number }) {
    return <>
        <VisitorTrend trend={traffic.trend} hourly={days === 1} />
        <div className={styles.rankings}>
            <Rankings title="Traffic sources" rows={traffic.sources} sources />
            <Rankings title="Top locations" rows={traffic.places} />
            <Rankings title="Most viewed pages" rows={traffic.pages} pages />
        </div>
    </>;
}
