import { useEffect, useRef, useState } from "react";
import type { FestivalId } from "../../../lib/festivals";
import { scenes } from "../themes";
import styles from "../Visit.module.css";
import type { mountMini } from "./mini";

type Props = {
    festival: FestivalId;
    pose: "walk" | "give" | "idle" | "drag" | "wave";
    active: boolean;
    still: boolean;
};

export function MiniActor({ festival, pose, active, still }: Props) {
    const host = useRef<HTMLSpanElement>(null);
    const [group, setGroup] = useState<Awaited<ReturnType<typeof mountMini>>>();
    const elapsed = useRef(0);
    const [started, setStarted] = useState(active);
    if (active && !started) setStarted(true);

    // The parent keys each visit by festival. Changes of gesture, visibility
    // and motion preference must not restart the model downloads.
    useEffect(() => {
        if (!started) return;
        const node = host.current!;
        const controller = new AbortController();
        let mounted: Awaited<ReturnType<typeof mountMini>>;
        const fallback = () => {
            node.dataset.fallback = "";
            node.style.backgroundImage = `url("/cast/${scenes[festival].visitor}.webp")`;
        };
        const lose = (event: Event) => {
            event.preventDefault();
            controller.abort();
            mounted?.dispose(true);
            setGroup(undefined);
            fallback();
        };
        node.addEventListener("webglcontextlost", lose, true);
        const timeout = window.setTimeout(() => {
            controller.abort();
            fallback();
        }, 12000);
        void import("./mini")
            .then(({ mountMini }) => {
                controller.signal.throwIfAborted();
                return mountMini(node, festival, controller.signal);
            })
            .then((visit) => {
                if (controller.signal.aborted) return visit?.dispose();
                mounted = visit;
                if (visit) setGroup(visit);
                else fallback();
            })
            .catch(() => {
                if (!controller.signal.aborted) fallback();
            })
            .finally(() => clearTimeout(timeout));
        return () => {
            clearTimeout(timeout);
            node.removeEventListener("webglcontextlost", lose, true);
            controller.abort();
            mounted?.dispose();
        };
    }, [festival, started]);

    useEffect(() => {
        if (!active || !group) return;
        const node = host.current!;
        let cancelled = false,
            frame = 0,
            last = 0;
        const draw = (now: number) => {
            if (cancelled || document.hidden) return;
            if (!last || now - last >= 1000 / 60 - 1) {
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
                group.draw(still ? Math.max(12.8, elapsed.current) : elapsed.current, still);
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
            group.resize();
            refresh();
        });
        resize.observe(node);
        document.addEventListener("visibilitychange", refresh);
        group.resize();
        refresh();
        return () => {
            cancelled = true;
            cancelAnimationFrame(frame);
            resize.disconnect();
            document.removeEventListener("visibilitychange", refresh);
        };
    }, [group, active, pose, still]);

    return <span ref={host} aria-hidden="true" className={styles.mini} />;
}
