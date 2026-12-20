"use client";

import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
    function toggle() {
        const light = document.documentElement.classList.toggle("light");
        try {
            localStorage.setItem("theme", light ? "light" : "dark");
        } catch {
            // Theme changes still work when storage is disabled.
        }
    }

    return (
        <button type="button" onClick={toggle} className="nav-icon">
            <span className="in-light" title="Switch to dark mode">
                <Moon size={19} aria-hidden />
                <span className="sr-only">Switch to dark mode</span>
            </span>
            <span className="in-dark" title="Switch to light mode">
                <Sun size={19} aria-hidden />
                <span className="sr-only">Switch to light mode</span>
            </span>
        </button>
    );
}
