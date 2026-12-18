"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle({ className = "" }: { className?: string }) {
    const [theme, setTheme] = useState<"dark" | "light">("light");

    useEffect(() => {
        const isLight = document.documentElement.classList.contains("light");
        setTheme(isLight ? "light" : "dark");
    }, []);

    const toggle = () => {
        const next = theme === "dark" ? "light" : "dark";
        setTheme(next);
        if (next === "light") {
            document.documentElement.classList.add("light");
            document.documentElement.style.colorScheme = "light";
            document.documentElement.style.backgroundColor = "#FFFFFF";
            document.body.style.backgroundColor = "#FFFFFF";
        } else {
            document.documentElement.classList.remove("light");
            document.documentElement.style.colorScheme = "dark";
            document.documentElement.style.backgroundColor = "#0D0E12";
            document.body.style.backgroundColor = "#0D0E12";
        }
        try {
            localStorage.setItem("theme", next);
        } catch {
            // ignore storage errors
        }
    };

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface/75 text-ink backdrop-blur-xl transition-colors hover:border-line2 hover:bg-surface2 ${className}`}
        >
            {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-300" />
            ) : (
                <Moon className="h-4 w-4 text-ink" />
            )}
        </button>
    );
}
