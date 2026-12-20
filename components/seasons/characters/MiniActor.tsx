import { useEffect, useRef, type ReactNode } from "react";
import type { FestivalId } from "../../../lib/festivals";
import type { SantaPose } from "../Santa";
import styles from "../Visit.module.css";
import type { mountMini } from "./mini";

type Props = {
    festival: FestivalId;
    pose: SantaPose;
    active: boolean;
    still: boolean;
    children: ReactNode;
};

export function MiniActor({ festival, pose, active, still, children }: Props) {
    const host = useRef<HTMLSpanElement>(null);
    const group = useRef<ReturnType<typeof mountMini>>(undefined);
    const elapsed = useRef(0);

    useEffect(() => {
        if (!active) return;
        const node = host.current!;
        let cancelled = false,
            frame = 0,
            last = 0;
        const draw = (now: number) => {
            if (cancelled || !group.current || document.hidden) return;
            if (!last || now - last >= 1000 / 24) {
                // Coordinate the handoff with the gift button, including when
                // visitors tap to speed up the entrance or scroll away.
                if (pose === "walk" || pose === "give") {
                    const animation = node.parentElement?.getAnimations()[0];
                    const progress = animation?.effect?.getComputedTiming().progress ?? 0;
                    elapsed.current = pose === "walk" ? progress * 5.1 : 5.1 + progress * 2.47;
                } else if (!still && (pose === "idle" || pose === "wave")) {
                    // Only advance while visible. Keep the opening's tempo, then
                    // let the cast carry on at real speed for as long as needed.
                    const delta = last ? Math.min(0.2, (now - last) / 1000) : 0;
                    elapsed.current = Math.max(7.57, elapsed.current) + delta * (elapsed.current < 15 ? 1.25 : 1);
                }
                group.current.draw(still ? Math.max(12.8, elapsed.current) : elapsed.current);
                last = now;
            }
            if (!still && pose !== "drag") frame = requestAnimationFrame(draw);
        };
        const refresh = () => {
            cancelAnimationFrame(frame);
            last = 0;
            draw(performance.now());
        };
        const resize = new ResizeObserver(() => {
            group.current?.resize();
            refresh();
        });
        const lose = (e: Event) => {
            e.preventDefault();
            cancelAnimationFrame(frame);
            group.current?.dispose(true);
            group.current = undefined;
        };
        node.addEventListener("webglcontextlost", lose, true);
        resize.observe(node);
        document.addEventListener("visibilitychange", refresh);
        if (group.current) refresh();
        else
            void import("./mini")
                .then(({ mountMini }) => {
                    if (cancelled) return;
                    group.current = mountMini(node, festival);
                    group.current?.resize();
                    refresh();
                })
                .catch(() => {
                    /* Keep the original SVG when WebGL is unavailable. */
                });
        return () => {
            cancelled = true;
            cancelAnimationFrame(frame);
            node.removeEventListener("webglcontextlost", lose, true);
            resize.disconnect();
            document.removeEventListener("visibilitychange", refresh);
        };
    }, [festival, active, pose, still]);

    useEffect(
        () => () => {
            group.current?.dispose();
            group.current = undefined;
        },
        [festival],
    );

    return (
        <>
            <span ref={host} aria-hidden="true" className={styles.mini} />
            {children}
        </>
    );
}
