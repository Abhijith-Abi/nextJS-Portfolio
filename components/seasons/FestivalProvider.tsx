"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { countdownTarget } from "../../lib/festival-intros";
import { type FestivalId, getFestival, nextFestivalCheck } from "../../lib/festivals";
import { scenes } from "./themes";
import { usePathname } from "next/navigation";
import { useMotionPreference } from "../fx/gsap";
import { FestivalIntro } from "./FestivalIntro";
import { Atmosphere } from "./Atmosphere";

export type Choice = "auto" | "off" | FestivalId;
type Settings = {
    festival: FestivalId | null;
    today: FestivalId | null;
    choice: Choice;
    ready: boolean;
    introActive: boolean;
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

function currentOccasion() {
    const now = Date.now();
    return countdownTarget(now) ? "new-year-eve" : getFestival(new Date(now));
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
    const ready = day !== undefined;
    const [introActive, setActive] = useState(false);
    const reduced = useMotionPreference();
    const path = usePathname();
    const today = day === "new-year-eve" ? null : day ?? null;
    const [preference, setChoice] = useState<Choice>(() => saved("festivals-off") ? "off" : "auto");
    const [pauseEffects, pause] = useState(() => saved("festivals-paused"));
    const choice = ready ? preference : "auto";
    const paused = ready && pauseEffects;
    const opening = day === "new-year-eve" ? "new-year" : today;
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
        <Context.Provider value={{ festival, today, choice, paused, ready, introActive, choose, setPaused }}>
            {ready && <FestivalIntro setActive={setActive}
                id={choice === "auto" && !paused && !reduced && !path.startsWith("/msg") ? opening : null} />}
            {children}
            {festival && !introActive && <Atmosphere festival={festival} />}
        </Context.Provider>
    );
}
