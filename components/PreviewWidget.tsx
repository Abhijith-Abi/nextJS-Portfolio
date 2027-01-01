"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// The production Web Preview app embeds this site. Its v1 location protocol
// works independently of the hosted loader's unfinished project config API.
const previewOrigin = "https://web-preview-cyan.vercel.app";

function PreviewLocation() {
    const pathname = usePathname();
    const search = useSearchParams();
    const connected = useRef(false);

    useEffect(() => {
        if (window.parent === window) return;

        const parent = window.parent;
        const origin = location.ancestorOrigins?.[0] ||
            (document.referrer && new URL(document.referrer).origin);
        if (origin && origin !== previewOrigin) return;
        if (origin === previewOrigin) connected.current = true;
        let previous = "";

        function publish(force = false) {
            if (!connected.current) return;
            const href = location.origin + location.pathname + location.search;
            const title = document.title.slice(0, 200);
            if (!force && previous === title) return;
            previous = title;
            parent.postMessage({
                source: "web-preview", v: 1, type: "location", href,
                title,
            }, previewOrigin);
        }
        function onMessage(event: MessageEvent) {
            if (event.source !== parent || event.origin !== previewOrigin) return;
            const data = event.data;
            if (data?.source !== "web-preview" || data.v !== 1 || data.type !== "ping") return;
            connected.current = true;
            publish(true);
        }
        // A referrer-free embed can still establish its identity with a ping.
        window.addEventListener("message", onMessage);
        const titles = new MutationObserver(() => publish());
        titles.observe(document.head, { childList: true, subtree: true, characterData: true });
        publish(true);
        return () => {
            titles.disconnect();
            window.removeEventListener("message", onMessage);
        };
    }, [pathname, search]);
    return null;
}

export function PreviewWidget() {
    return <Suspense fallback={null}><PreviewLocation /></Suspense>;
}
