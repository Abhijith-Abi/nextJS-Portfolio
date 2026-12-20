"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { type FestivalId, getFestival } from "../../lib/festivals";
import { scenes } from "./themes";
import { Atmosphere } from "./Atmosphere";

export type Choice = "auto" | "off" | FestivalId;
type Settings = {
    festival: FestivalId | null;
    today: FestivalId | null;
    choice: Choice;
    ready: boolean;
    paused: boolean;
    choose: (choice: Choice) => void;
    setPaused: (paused: boolean) => void;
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

// Static pages can be cached for months. Read the local clock on hydration,
// at midnight or noon IST and when returning to a sleeping tab.
function subscribeToDay(onChange: () => void) {
    let timer: number;
    function schedule() {
        window.clearTimeout(timer);
        const interval = 12 * 60 * 60_000;
        const elapsed = (Date.now() + 330 * 60_000) % interval;
        timer = window.setTimeout(refresh, interval - elapsed);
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
    const day = useSyncExternalStore(subscribeToDay, getFestival, () => undefined);
    const ready = day !== undefined;
    const today = day ?? null;
    const [preference, setChoice] = useState<Choice>(() => saved("festivals-off") ? "off" : "auto");
    const [pauseEffects, pause] = useState(() => saved("festivals-paused"));
    const choice = ready ? preference : "auto";
    const paused = ready && pauseEffects;
    const festival = choice === "auto" ? today : choice === "off" ? null : choice;
    useEffect(() => {
        const root = document.documentElement;
        if (festival) {
            root.dataset.festival = festival;
            root.dataset.art = scenes[festival].art;
        }
        else delete root.dataset.festival;
        root.toggleAttribute("data-pause-festival", paused);
        return () => {
            delete root.dataset.festival;
            delete root.dataset.art;
            root.removeAttribute("data-pause-festival");
        };
    }, [festival, paused]);

    function choose(value: Choice) {
        // A preview lasts until reload. Only an explicit opt-out persists.
        setChoice(value);
        if (value === "off" || value === "auto") save("festivals-off", value === "off");
    }

    function setPaused(value: boolean) {
        pause(value);
        save("festivals-paused", value);
    }

    return (
        <Context.Provider value={{ festival, today, choice, paused, ready, choose, setPaused }}>
            {children}
            {festival && <Atmosphere festival={festival} />}
        </Context.Provider>
    );
}
