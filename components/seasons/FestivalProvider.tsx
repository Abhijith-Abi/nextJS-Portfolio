"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { countdownTarget } from "../../lib/festival-intros";
import { type FestivalId, getFestival, nextFestivalCheck } from "../../lib/festivals";
import { scenes } from "./themes";
import { FestivalIntro } from "./FestivalIntro";
import { usePathname } from "next/navigation";
import { useMotionPreference } from "../fx/motion";


export type Choice = "auto" | "off" | FestivalId;
type Settings = {
    festival: FestivalId | null;
    today: FestivalId | null;
    choice: Choice;
    ready: boolean;
    choose: (choice: Choice, preview?: boolean) => void;
    paused: boolean;
    setPaused: (value: boolean) => void;
};

const Context = createContext<Settings | null>(null);

export function useFestival() {
    const settings = useContext(Context);
    if (!settings) throw new Error("FestivalProvider missing");
    return settings;
}

function save(key: string, enabled: boolean) {
    try {
        if (enabled) localStorage.setItem(key, "1");
        else localStorage.removeItem(key);
    } catch {
        // Storage is optional. Keep in-memory controls usable.
    }
}

function currentOccasion() {
    const now = Date.now();
    return countdownTarget(now) ?? getFestival(new Date(now));
}

// Static pages can be cached for months. Read the local clock on hydration,
// at the next IST calendar boundary and when returning to a sleeping tab.
function subscribeToDay(onChange: () => void) {
    let timer: number;
    function schedule() {
        window.clearTimeout(timer);
        timer = window.setTimeout(refresh, nextFestivalCheck(Date.now()));
    }
    function refresh() {
        onChange();
        schedule();
    }
    schedule();
    document.addEventListener("visibilitychange", refresh);
    return () => {
        window.clearTimeout(timer);
        document.removeEventListener("visibilitychange", refresh);
    };
}

function saved(key: string) {
    try {
        return typeof window !== "undefined" && localStorage.getItem(key) === "1";
    } catch {
        return false;
    }
}

export function FestivalProvider({ children }: { children: ReactNode }) {
    const day = useSyncExternalStore(subscribeToDay, currentOccasion, () => undefined);
    const path = usePathname();
    const reduced = useMotionPreference();
    const [preview, setPreview] = useState<FestivalId | null>(null);
    const [pauseIntros, pause] = useState(() => saved("festivals-paused"));
    const ready = day !== undefined;
    const today = typeof day === "number" ? null : day ?? null;
    const [preference, setChoice] = useState<Choice>(() => saved("festivals-off") ? "off" : "auto");
    const paused = ready && pauseIntros;
    const choice = ready ? preference : "auto";
    const midnight = choice === "auto" && typeof day === "number" ? day : null;
    const opening = choice === "auto" && !paused && !reduced && path === "/"
        ? (midnight ? "new-year" : today) : null;
    const festival = choice === "auto" ? today : choice === "off" ? null : choice;
    useEffect(() => {
        if (!ready) return;
        const root = document.documentElement;
        root.style.removeProperty("--first-landscape");
        root.style.removeProperty("--first-portrait");
        if (festival) {
            root.dataset.festival = festival;
            root.dataset.art = scenes[festival].art;
        }
        else delete root.dataset.festival;
        return () => {
            delete root.dataset.festival;
            delete root.dataset.art;
        };
    }, [festival, ready]);

    function setPaused(value: boolean) {
        pause(value);
        save("festivals-paused", value);
    }

    function choose(value: Choice, play = false) {
        if (play && value !== "off" && value !== "auto") setPreview(value);
        // A preview lasts until reload. Only an explicit opt-out persists.
        setChoice(value);
        if (value === "off" || value === "auto") save("festivals-off", value === "off");
    }

    return (
        <Context.Provider value={{ festival, today, choice, ready, choose, paused, setPaused }}>
            {ready && <FestivalIntro id={opening}
                preview={preview} onPreviewEnd={() => setPreview(null)} />}
            {children}
        </Context.Provider>
    );
}
