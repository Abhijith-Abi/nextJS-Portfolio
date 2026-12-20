"use client";

import { useEffect, useRef } from "react";

/** Keep focus in the native dialog and pause background scrolling while it is open. */
export function useModalDialog(open: boolean) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!open || !dialog) return;
        const lenis = window.__lenis;
        const resume = lenis && !lenis.isStopped;
        const previousOverflow = document.documentElement.style.overflow;
        lenis?.stop();
        document.documentElement.style.overflow = "hidden";
        dialog.showModal();
        return () => {
            dialog.close();
            document.documentElement.style.overflow = previousOverflow;
            if (resume) lenis.start();
        };
    }, [open]);

    return dialogRef;
}
