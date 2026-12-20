"use client";

import { useMemo, useState } from "react";
import { deleteMessage, loadMessages } from "./actions";

type ContactMessage = Exclude<Awaited<ReturnType<typeof loadMessages>>, null | "setup-required">[number];

function formatDateTime(createdAt: number | null) {
    if (createdAt === null) return "—";
    const d = new Date(createdAt);

    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();

    let hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";

    hours = hours % 12;
    if (hours === 0) hours = 12; // 0 -> 12 AM/PM

    return `${day}/${month}/${year} ${hours}:${minutes} ${ampm}`;
}

export default function MessagesPage() {
    const [isAuthed, setIsAuthed] = useState(false);
    const [passwordInput, setPasswordInput] = useState("");

    const [messages, setMessages] = useState<ContactMessage[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState("");
    const [fromDate, setFromDate] = useState<string>("");
    const [toDate, setToDate] = useState<string>("");

    // track which message is being deleted (for button state)
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const filteredMessages = useMemo(() => {
        let result = [...messages];

        if (search.trim()) {
            const term = search.toLowerCase();
            result = result.filter(
                (m) =>
                    m.name.toLowerCase().includes(term) ||
                    m.email.toLowerCase().includes(term) ||
                    m.message.toLowerCase().includes(term)
            );
        }

        if (fromDate || toDate) {
            // Date inputs represent local calendar days, just like the displayed timestamps.
            const start = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : -Infinity;
            const end = toDate ? new Date(`${toDate}T23:59:59.999`).getTime() : Infinity;
            result = result.filter(({ createdAt }) =>
                createdAt !== null && createdAt >= start && createdAt <= end
            );
        }

        return result;
    }, [messages, search, fromDate, toDate]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return;
        setLoading(true);
        setError(null);
        try {
            const data = await loadMessages(passwordInput);
            if (data === "setup-required") {
                setError("Dashboard setup required. Check the server configuration in the README.");
                return;
            }
            if (!data) {
                setError("Dashboard sign-in failed.");
                return;
            }
            setMessages(data);
            setIsAuthed(true);
        } catch {
            setError("Could not load messages. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this message?"
        );
        if (!confirmed) return;

        try {
            setDeletingId(id);
            setError(null);
            if (!(await deleteMessage(passwordInput, id))) {
                setError("Delete failed. Sign in again and retry.");
                return;
            }
            setMessages((prev) => prev.filter((m) => m.id !== id));
        } catch (err) {
            console.error("Error deleting message:", err);
            setError("Failed to delete message.");
        } finally {
            setDeletingId(null);
        }
    };

    if (!isAuthed) {
        return (
            <main id="main-content" tabIndex={-1} className="min-h-screen flex items-center justify-center">
                <div className="w-full max-w-sm rounded-2xl border border-line bg-surface-card p-6 space-y-4 shadow-card">
                    <h1 className="font-display text-lg font-bold text-ink">
                        Messages Dashboard
                    </h1>
                    <p className="text-xs text-ink-muted">
                        Enter the admin password to view contact form
                        submissions.
                    </p>
                    <form onSubmit={handleLogin} className="space-y-3">
                        <div className="space-y-1.5">
                            <label htmlFor="dashboard-password" className="block text-xs font-medium text-ink-muted">
                                Password
                            </label>
                            <input
                                id="dashboard-password"
                                type="password"
                                autoComplete="current-password"
                                required
                                disabled={loading}
                                className="mt-1 w-full rounded-lg border border-line bg-background px-3 py-2 text-sm text-ink outline-none ring-0 transition focus:border-accent focus:ring-2 focus:ring-accent/20"
                                value={passwordInput}
                                onChange={(e) =>
                                    setPasswordInput(e.target.value)
                                }
                            />
                        </div>
                        {error && (
                            <p role="alert" className="text-xs text-rose-600">{error}</p>
                        )}
                        <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex w-full items-center justify-center rounded-full bg-accent px-4 py-2 text-sm font-semibold text-background shadow-card transition hover:bg-accent-ocean"
                        >
                            {loading ? "Loading…" : "Sign in"}
                        </button>
                    </form>
                </div>
            </main>
        );
    }

    return (
        <main id="main-content" tabIndex={-1} className="min-h-screen py-10">
            <div className="container-width space-y-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="font-display text-2xl font-bold text-ink">
                            Contact Messages
                        </h1>
                        <p className="text-xs text-ink-muted">
                            Search and filter all messages sent from your
                            portfolio contact form.
                        </p>
                    </div>
                    <button
                        type="button"
                        disabled={deletingId !== null}
                        onClick={() => {
                            setPasswordInput("");
                            setMessages([]);
                            setError(null);
                            setSearch("");
                            setFromDate("");
                            setToDate("");
                            setIsAuthed(false);
                        }}
                        className="inline-flex items-center justify-center rounded-full border border-line px-4 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                        Log out
                    </button>
                </header>

                <section className="rounded-xl border border-line bg-surface-card p-4 sm:p-5 space-y-4 shadow-card">
                    <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
                        <div className="space-y-1.5">
                            <label htmlFor="search" className="text-[11px] font-medium text-ink-muted">
                                Search
                            </label>
                            <input
                                type="text"
                                placeholder="Search name, email, or message…"
                                id="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full rounded-lg border border-line bg-background px-3 py-1.5 text-xs text-ink outline-none ring-0 transition focus:border-accent focus:ring-2 focus:ring-accent/20"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label htmlFor="fromDate" className="text-[11px] font-medium text-ink-muted">
                                From date
                            </label>
                            <input
                                type="date"
                                id="fromDate"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                                className="w-full rounded-lg border border-line bg-background px-3 py-1.5 text-xs text-ink outline-none ring-0 transition focus:border-accent focus:ring-2 focus:ring-accent/20"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label htmlFor="toDate" className="text-[11px] font-medium text-ink-muted">
                                To date
                            </label>
                            <input
                                type="date"
                                id="toDate"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                className="w-full rounded-lg border border-line bg-background px-3 py-1.5 text-xs text-ink outline-none ring-0 transition focus:border-accent focus:ring-2 focus:ring-accent/20"
                            />
                        </div>
                    </div>

                    {error && <p role="alert" className="text-xs text-rose-600">{error}</p>}

                    <div className="overflow-x-auto rounded-lg border border-line">
                        <table className="min-w-full text-left text-xs">
                            <thead className="bg-surface2 text-[11px] uppercase tracking-wide text-ink-muted">
                                <tr>
                                    <th className="px-3 py-2.5 font-medium">
                                        Name
                                    </th>
                                    <th className="px-3 py-2.5 font-medium">
                                        Email
                                    </th>
                                    <th className="px-3 py-2.5 font-medium">
                                        Message
                                    </th>
                                    <th className="px-3 py-2.5 font-medium">
                                        Date
                                    </th>
                                    <th className="px-3 py-2.5 font-medium text-right">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredMessages.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-3 py-4 text-center text-xs text-ink-muted"
                                        >
                                            No messages found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredMessages.map((m) => (
                                        <tr
                                            key={m.id}
                                            className="border-t border-line odd:bg-surface2/70"
                                        >
                                            <td className="px-3 py-2 align-top text-ink">
                                                <div className="font-medium">
                                                    {m.name}
                                                </div>
                                            </td>
                                            <td className="px-3 py-2 align-top text-ink-muted">
                                                <a
                                                    href={`mailto:${m.email}`}
                                                    className="hover:text-accent"
                                                >
                                                    {m.email}
                                                </a>
                                            </td>
                                            <td className="px-3 py-2 align-top text-ink-muted max-w-xs">
                                                <p className="line-clamp-3 whitespace-pre-wrap">
                                                    {m.message}
                                                </p>
                                            </td>
                                            <td className="px-3 py-2 align-top whitespace-nowrap text-ink-muted">
                                                {formatDateTime(m.createdAt)}
                                            </td>
                                            <td className="px-3 py-2 align-top text-right">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(m.id)
                                                    }
                                                    disabled={deletingId !== null}
                                                    className="inline-flex items-center rounded-full border border-rose-300 px-3 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {deletingId === m.id
                                                        ? "Deleting…"
                                                        : "Delete"}
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </main>
    );
}
