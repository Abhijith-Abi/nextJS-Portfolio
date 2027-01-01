"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Check, CircleOff, X } from "lucide-react";
import { festivalIds, festivalTitles } from "../../lib/festivals";
import { type Choice, useFestival } from "./FestivalProvider";
import { scrollToId } from "../fx/scroll";
import { useModalDialog } from "../useModalDialog";
import { scenes } from "./themes";

export function FestivalPicker() {
    const [open, setOpen] = useState(false);
    const [preview, setPreview] = useState(false);
    const [filter, setFilter] = useState("");
    const dialog = useModalDialog(open);
    const { choice, choose, today, paused, setPaused } = useFestival();
    useEffect(() => {
        const show = () => {
            setFilter("");
            setPreview(false);
            setOpen(true);
        };
        window.addEventListener("festival-settings", show);
        return () => window.removeEventListener("festival-settings", show);
    }, []);
    if (!open) return null;
    const query = filter.trim().toLowerCase();
    const results = festivalIds.filter(id => festivalTitles[id].toLowerCase().includes(query));
    const options: Choice[] = ["auto", "off", ...results];

    return (
        <dialog ref={dialog} aria-labelledby="season-title" data-lenis-prevent
                onCancel={() => setOpen(false)}
                className="theme-dialog rounded-3xl border border-line bg-background text-ink shadow-2xl backdrop:bg-black/35 backdrop:backdrop-blur-sm"
                onClick={(e) => { if (e.target === dialog.current) setOpen(false); }}>
                <div className="p-5 sm:p-7">
                    <div className="flex items-center justify-between">
                        <h2 id="season-title" className="text-xl font-bold tracking-tight">Festival themes</h2>
                        <button aria-label="Close themes" className="nav-icon" onClick={() => setOpen(false)}><X size={19} /></button>
                    </div>
                    <p className="mb-3 mt-1 text-sm leading-relaxed text-ink-muted">
                        Auto follows the Kerala calendar. Preview any festival until you reload.
                    </p>
                    <label className="mb-4 flex items-center gap-2 text-sm font-medium">
                        <input type="checkbox" className="h-4 w-4 accent-accent" checked={preview}
                            onChange={event => setPreview(event.target.checked)} />
                        Play the intro when I select a festival
                    </label>
                    <input type="search" value={filter} onChange={e => setFilter(e.target.value)}
                        aria-label="Find a festival" placeholder="Find a festival"
                        className="mb-2 w-full rounded-xl border border-line bg-surface px-3 py-2" />
                    {!results.length && <p role="status" className="mb-2 text-sm">No matching festivals</p>}
                    <div className="grid max-h-[42dvh] grid-cols-1 gap-2 overflow-y-auto overscroll-contain p-1 min-[480px]:grid-cols-2">
                        {options.map((id) => {
                            const Mark = id === "auto" ? CalendarDays : id === "off" ? CircleOff : scenes[id].icon;
                            const selected = id === choice;
                            return (
                                <button key={id} type="button" aria-pressed={selected}
                                    onClick={() => {
                                        choose(id, preview);
                                        setOpen(false);
                                        if (document.getElementById("home")) {
                                            requestAnimationFrame(() => scrollToId("home"));
                                        }
                                    }}
                                    className={`flex items-center gap-2 rounded-xl border px-2 py-3 text-left text-xs font-semibold transition-colors sm:gap-3 sm:px-3 sm:text-sm ${selected ? "border-accent/60 bg-accent/10 text-accent" : "border-line hover:bg-surface2"}`}>
                                    <Mark size={17} className="shrink-0" aria-hidden />
                                    <span className="min-w-0 [overflow-wrap:anywhere]">{id === "auto" ? "Auto" : id === "off" ? "Off" : festivalTitles[id]}</span>
                                    {selected && <Check size={15} className="ml-auto shrink-0" aria-hidden />}
                                </button>
                            );
                        })}
                    </div>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-xs font-medium text-ink-muted">
                        <span>Today in Kerala · {today ? festivalTitles[today] : "Regular theme"}</span>
                        <label className="flex items-center gap-2">
                            <input className="h-4 w-4 accent-accent" type="checkbox" checked={paused}
                                onChange={event => setPaused(event.target.checked)} />
                            Skip automatic intros
                        </label>
                    </div>
                </div>
        </dialog>
    );
}
