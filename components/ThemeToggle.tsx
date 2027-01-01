"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";

function syncToolbar() {
    const dark = document.documentElement.classList.contains("dark");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0C121E" : "#FFFFFF");
}

export function ThemeToggle() {
    useEffect(syncToolbar, []);

    function toggle() {
        const light = document.documentElement.classList.toggle("light");
        document.documentElement.classList.toggle("dark", !light);
        syncToolbar();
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
