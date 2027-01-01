"use client";

import { useState } from "react";
import { FileCheck2, MessageCircle } from "lucide-react";
import type { enquirySummary } from "@/lib/traffic";
import styles from "./Visitors.module.css";

const format = new Intl.NumberFormat("en-IN").format;
function count(value: number, unit: string) {
    return format(value) + " " + unit + (value === 1 ? "" : "s");
}

export function EnquiryReport({ data, days }: {
    data: ReturnType<typeof enquirySummary>;
    days: number;
}) {
    const [bySource, setBySource] = useState(true);
    const rows = bySource ? data.sources : data.actions;
    const { total } = data;
    return (
        <section className={styles.history} aria-label="Enquiry activity">
            <header>
                <h2>Enquiry activity</h2>
                <span className={styles.range}>{days === 1 ? "Today" : "Last " + days + " days"} · IST</span>
            </header>
            <div className={styles.channels}>
                <div>
                    <h3><MessageCircle size={17} aria-hidden />WhatsApp</h3>
                    <p><strong>{count(total.whatsapp, "visitor")}</strong>{count(total.clicks, "click")}</p>
                </div>
                <div>
                    <h3><FileCheck2 size={17} aria-hidden />Contact form</h3>
                    <p><strong>{count(total.forms, "visitor")}</strong>{count(total.submissions, "submission")}</p>
                </div>
            </div>
            <div className={styles.enquiryPages}>
                <div className={styles.detailHead}>
                    <h3>Top pages by visitors</h3>
                    <div className={styles.filters}>
                        <button type="button" aria-pressed={bySource} onClick={() => setBySource(true)}>Source page</button>
                        <button type="button" aria-pressed={!bySource} onClick={() => setBySource(false)}>Action page</button>
                    </div>
                </div>
                <p>{bySource ? "When a visitor goes to Contact, the previous page in that visit gets credit if available." :
                    "Shows where the visitor clicked WhatsApp or submitted the form."}</p>
                {rows.length === 0 ? <p className={styles.noEnquiries}>No WhatsApp clicks or contact submissions in this period.</p> :
                    <ol>
                        {rows.map(row => (
                            <li key={row.path}>
                                <b>{row.path === "/" ? "Home" : row.path}</b>
                                <span>{count(row.clicks, "click")} · {count(row.submissions, "submission")}</span>
                                <strong>{count(row.visitors, "visitor")}</strong>
                                <div aria-hidden><span style={{ width: (row.visitors / rows[0].visitors) * 100 + "%" }} /></div>
                            </li>
                        ))}
                    </ol>}
                <p>Across both channels, {count(total.visitors, "unique browser")} recorded.
                    A valid form submission prepares a draft. WhatsApp delivery is unconfirmed.</p>
            </div>
        </section>
    );
}
