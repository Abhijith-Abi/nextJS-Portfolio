"use client";

import { useEffect, useState } from "react";
import { Activity, ArrowRight, LockKeyhole, LogOut, Monitor, Smartphone, Tablet } from "lucide-react";
import { signIn, signOut, visitorReport } from "./actions";

type Report = NonNullable<Awaited<ReturnType<typeof visitorReport>>>;

export function VisitorDashboard() {
    const [report, setReport] = useState<Report | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updated, setUpdated] = useState("");
    const [revision, refresh] = useState(0);

    useEffect(() => {
        let active = true;
        let timer: number;
        let pending = false;
        async function sync() {
            if (document.hidden || pending) return;
            pending = true;
            window.clearTimeout(timer);
            let repeat = false;
            try {
                const data = await visitorReport();
                if (!active) return;
                setReport(data);
                setError("");
                setUpdated(new Date().toLocaleTimeString());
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
        void sync();
        document.addEventListener("visibilitychange", sync);
        return () => {
            active = false;
            window.clearTimeout(timer);
            document.removeEventListener("visibilitychange", sync);
        };
    }, [revision]);

    if (!report) return (
        <section className="mx-auto mt-[10vh] max-w-sm space-y-5 rounded-3xl border border-line bg-surface p-6 sm:p-8">
            <LockKeyhole className="text-accent" size={26} aria-hidden />
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Visitor dashboard</h1>
                <p className="mt-2 text-sm text-ink-muted">Private access for Abi Solutions.</p>
            </div>
            <form method="post" className="space-y-4" onSubmit={async event => {
                event.preventDefault();
                const form = event.currentTarget;
                const password = String(new FormData(form).get("password") ?? "");
                setLoading(true);
                try {
                    if (await signIn(password.trim())) {
                        form.reset();
                        refresh(v => v + 1);
                        return;
                    }
                    setError("Incorrect dashboard password.");
                } catch { setError("Could not sign in. Please try again."); }
                setLoading(false);
            }}>
                <label className="block text-sm font-semibold">Dashboard password
                    <input required type="password" name="password" autoComplete="current-password" maxLength={128}
                        className="mt-2 block w-full rounded-xl border border-line2 bg-background p-3" />
                </label>
                <button className="btn-primary w-full justify-center gap-2 px-4" disabled={loading}>
                    {loading ? "Checking…" : "Sign in"} <ArrowRight size={16} aria-hidden />
                </button>
                {error && <p role="alert" className="text-sm text-ink-muted">{error}</p>}
            </form>
        </section>
    );

    return (
        <div className="mx-auto max-w-5xl space-y-7">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="flex items-center gap-2 text-sm font-semibold text-accent"><Activity size={18} /> Abi Solutions</p>
                    <h1 className="mt-2 text-4xl font-bold tracking-tight">Visitors</h1>
                </div>
                <button type="button" className="btn-ghost gap-2 px-4" disabled={loading} onClick={async () => {
                    setLoading(true);
                    try {
                        await signOut();
                        setReport(null);
                        refresh(v => v + 1);
                    } catch { setError("Sign out failed. Please try again."); }
                    setLoading(false);
                }}><LogOut size={16} /> Sign out</button>
            </header>
            <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {([["Online now", report.online], ["Today (IST)", report.today], ["Last 7 days", report.week],
                    ["Last 30 days", report.month]] as const).map(([label, value], index) => (
                    <div key={label} className={`rounded-2xl border border-line p-4 sm:p-6 ${index === 0 ? "bg-ink text-background" : "bg-surface"}`}>
                        <dt className="text-sm font-medium">{label}</dt>
                        <dd className="mt-2 text-4xl font-bold tabular-nums">{value.toLocaleString()}</dd>
                    </div>
                ))}
            </dl>
            <section className="rounded-2xl border border-line">
                <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-5">
                    <h2 className="font-bold">Active in the last minute</h2>
                    <span className="text-xs text-ink-muted">Updated {updated} · Every 15s</span>
                </header>
                {error && <p role="alert" className="p-5">{error}</p>}
                {report.active.length === 0 && <p className="p-10 text-center text-sm text-ink-muted">No active visitors right now.</p>}
                <ul>
                    {report.active.map(({ page, device, location, seconds }, i) => {
                        const Icon = device === "Mobile" ? Smartphone : device === "Tablet" ? Tablet : Monitor;
                        return <li key={i} className="grid items-center gap-2 border-b border-line p-5 text-sm last:border-0 sm:grid-cols-[1.4fr_1fr_7rem_5rem]">
                            <span className="break-all font-semibold">{page === "/" ? "Home" : page}</span>
                            <span className="break-words text-ink-muted">{location}</span>
                            <span className="flex items-center gap-2"><Icon size={16} aria-hidden />{device}</span>
                            <span className="text-xs text-ink-muted sm:text-right">{seconds}s ago</span>
                        </li>;
                    })}
                </ul>
            </section>
            <p className="max-w-3xl text-sm leading-relaxed text-ink-muted">
                Counts represent browsers that allowed analytics. One browser can have several tabs.
                Location is approximate. The list shows up to 100 recently active browsers.
            </p>
        </div>
    );
}
