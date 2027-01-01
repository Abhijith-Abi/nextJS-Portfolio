"use client";

import { useState } from "react";
import { Trash2, X } from "lucide-react";
import { useModalDialog } from "@/components/useModalDialog";
import type { HistoryScope } from "@/lib/visit-history";
import { deleteHistory, previewHistory } from "./actions";
import styles from "./Visitors.module.css";

type Preview = NonNullable<Awaited<ReturnType<typeof previewHistory>>>;
export type Selection = "bulk" | { id: string; label: string };

function today(): HistoryScope {
    const through = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 16);
    return { kind: "range", from: through.slice(0, 10) + "T00:00", through };
}

export function ClearHistoryDialog({ selection, onClose, onExpired }: {
    selection: Selection;
    onClose: (deleted?: number) => void;
    onExpired: () => void;
}) {
    const dialog = useModalDialog(true);
    const [scope, setScope] = useState<HistoryScope>(() =>
        selection === "bulk" ? today() : { kind: "visit", id: selection.id });
    const [preview, setPreview] = useState<Preview>();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [confirmed, setConfirmed] = useState(false);
    const invalid = scope.kind === "range" && (!scope.from || !scope.through || scope.from > scope.through);

    function reset() {
        setPreview(undefined);
        setConfirmed(false);
        setError("");
    }

    async function review() {
        if (busy || invalid) return;
        setBusy(true);
        reset();
        try {
            const data = await previewHistory(scope);
            if (!data) return onExpired();
            if (!data.visits) setError("No visits match this selection.");
            else setPreview(data);
        } catch {
            setError("Could not load the preview. Try again.");
        } finally {
            setBusy(false);
        }
    }

    async function remove() {
        if (busy || !preview || (scope.kind === "all" && !confirmed)) return;
        setBusy(true);
        try {
            const count = await deleteHistory(scope, preview.version);
            if (count === null) return onExpired();
            if (count) return onClose(count);
            reset();
            setError("Activity changed. Nothing was deleted. Preview again to review the latest counts.");
        } catch {
            reset();
            setError("Could not confirm the result. Check visit history before trying again.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <dialog ref={dialog} className={styles.clearDialog} aria-labelledby="clear-title" data-lenis-prevent
            onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}>
            <header>
                <h2 id="clear-title">{selection === "bulk" ? "Clear visit history" : "Delete this visit?"}</h2>
                <button type="button" disabled={busy} aria-label="Close" onClick={() => onClose()}><X size={18} /></button>
            </header>
            {selection !== "bulk" ? <p>{selection.label}</p> : preview ? (
                <p>{scope.kind === "range" ?
                    "Visits starting from " + scope.from.replace("T", " ") + " through " + scope.through.replace("T", " ") + " IST" :
                    "All stored visits across every date and page"}</p>
            ) : <>
                <label>Visits to remove
                    <select disabled={busy} value={scope.kind} onChange={e => {
                        reset();
                        setScope(e.target.value === "all" ? { kind: "all" } : today());
                    }}>
                        <option value="range">Custom date and time</option>
                        <option value="all">All stored visits</option>
                    </select>
                </label>
                {scope.kind === "range" && <>
                    <label>From (IST)
                        <input type="datetime-local" required disabled={busy} value={scope.from}
                            onChange={e => { reset(); setScope({ ...scope, from: e.target.value }); }} />
                    </label>
                    <label>Through (IST)
                        <input type="datetime-local" required disabled={busy} value={scope.through}
                            onChange={e => { reset(); setScope({ ...scope, through: e.target.value }); }} />
                    </label>
                    <p>{invalid ? "Choose a valid start and end time." :
                        "Includes complete visits that started in this range, including the final minute."}</p>
                </>}
                {scope.kind === "all" && <p>Includes every saved visit across all dates and pages, even outside the current filter.</p>}
            </>}
            {preview && <div role="status" className={styles.preview}>
                <dl>
                    <div><dt>Visits</dt><dd>{preview.visits}</dd></div>
                    <div><dt>Page views</dt><dd>{preview.views}</dd></div>
                    <div><dt>Enquiry events</dt><dd>{preview.enquiries}</dd></div>
                </dl>
                <p>This permanently removes the selected analytics. Contact messages stay in your inbox. Open tabs can register new activity.</p>
                {scope.kind === "all" && <label>
                    <input type="checkbox" disabled={busy} checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />
                    Delete all stored visit history
                </label>}
            </div>}
            {error && <p role="alert">{error}</p>}
            <footer>
                <button type="button" disabled={busy} onClick={() => preview && selection === "bulk" ? reset() : onClose()}>
                    {preview && selection === "bulk" ? "Back" : "Cancel"}
                </button>
                {preview ? <button key="remove" type="button" disabled={busy || (scope.kind === "all" && !confirmed)}
                    onClick={remove}><Trash2 size={15} aria-hidden />
                    {busy ? "Deleting…" : "Delete " + preview.visits + (preview.visits === 1 ? " visit" : " visits")}
                </button> : <button key="preview" type="button" disabled={busy || invalid} onClick={review}>
                    {busy ? "Checking…" : "Preview deletion"}
                </button>}
            </footer>
        </dialog>
    );
}
