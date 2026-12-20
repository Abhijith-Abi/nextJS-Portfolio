"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useMotionPreference } from "../fx/gsap";
import { useFestival } from "./FestivalProvider";
import { greeting, scenes } from "./themes";
import type { FestivalId } from "../../lib/festivals";
import { Santa, Present } from "./Santa";
import { Visitor } from "./Visitor";
import { MiniActor } from "./characters/MiniActor";
import styles from "./Visit.module.css";

type Point = { x: number; y: number };
type Pose = "walk" | "give" | "idle" | "drag" | "wave";
const shifts: Record<string, Point> = {
    ArrowLeft: { x: -20, y: 0 }, ArrowRight: { x: 20, y: 0 },
    ArrowUp: { x: 0, y: -20 }, ArrowDown: { x: 0, y: 20 },
};

export function Visit({ festival }: { festival: FestivalId }) {
    const { paused } = useFestival();
    const reduced = useMotionPreference();
    const still = paused || reduced;
    const [pose, setPose] = useState<Pose>("walk");
    const [delivered, deliver] = useState(false);
    const [opened, open] = useState(false);
    const [position, setPosition] = useState<Point | null>(null);
    const [visible, setVisible] = useState(false);
    const stage = useRef<HTMLDivElement>(null);
    const dragged = useRef(false);
    const drag = useRef<{ start: Point; offset: Point; moved: boolean } | null>(null);
    const actor = useRef<HTMLButtonElement>(null);
    const { visitor, icon: Icon } = scenes[festival];
    const santa = festival === "christmas";
    const action = still && pose !== "drag" ? "idle" : pose;
    const name = santa ? "Santa" : visitor === "maveli" ? "Mahabali" : visitor === "krishna" ? "Krishna" : visitor;

    function move(x: number, y: number) {
        const { offsetWidth: width, offsetHeight: height } = actor.current!;
        setPosition({
            x: Math.max(0, Math.min(window.innerWidth - width, x)),
            y: Math.max(0, Math.min(window.innerHeight - height, Math.max(72, y))),
        });
        deliver(true);
    }

    useEffect(() => {
        function keepInView() {
            const { offsetWidth: width, offsetHeight: height } = actor.current!;
            setPosition(point => point && ({
                x: Math.max(0, Math.min(window.innerWidth - width, point.x)),
                y: Math.max(0, Math.min(window.innerHeight - height, point.y)),
            }));
        }
        const observer = new IntersectionObserver(([entry]) => {
            setVisible(entry.intersectionRatio >= .65);
        }, { threshold: .65 });
        observer.observe(stage.current!);
        window.addEventListener("resize", keepInView);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", keepInView);
        };
    }, []);

    function start(e: PointerEvent<HTMLButtonElement>) {
        if (!e.isPrimary || e.button !== 0) return;
        const rect = e.currentTarget.getBoundingClientRect();
        dragged.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = {
            start: { x: e.clientX, y: e.clientY },
            offset: { x: e.clientX - rect.left, y: e.clientY - rect.top },
            moved: false,
        };
    }

    function follow(e: PointerEvent<HTMLButtonElement>) {
        const d = drag.current;
        if (!d || !e.isPrimary) return;
        if (!d.moved && Math.hypot(d.start.x - e.clientX, d.start.y - e.clientY) < 4) return;
        d.moved = true;
        dragged.current = true;
        setPose("drag");
        move(e.clientX - d.offset.x, e.clientY - d.offset.y);
    }

    function wave() {
        deliver(true);
        setPose("wave");
    }

    function toggleGift() {
        if (opened && !still) {
            setPosition(null);
            deliver(false);
            setPose("walk");
        }
        open(!opened);
    }

    return (
        <div className={styles.stage} data-visit={visitor} ref={stage}
            style={position ? { position: "fixed", left: position.x, top: position.y } : undefined}
            data-moved={position ? "" : undefined}
            data-waiting={!visible && !position ? "" : undefined}>
            <button type="button" ref={actor} data-pose={action}
                className={styles.actor}
                title={`Move ${name} · Double-click to reset`}
                aria-label={`Move ${name}. Drag or use arrow keys. Home resets.`}
                onPointerDown={start} onPointerMove={follow}
                onLostPointerCapture={() => { if (drag.current?.moved) wave(); drag.current = null; }}
                onDoubleClick={() => setPosition(null)}
                onClick={e => {
                    if (e.detail !== 0 && (dragged.current || e.detail > 1)) return;
                    if (action === "walk") {
                        for (const animation of e.currentTarget.getAnimations()) animation.updatePlaybackRate(2);
                    } else if (action === "idle") {
                        if (e.currentTarget.querySelector("[data-drawn]")) toggleGift();
                        else wave();
                    }
                }}
                onKeyDown={e => {
                    if (e.key === "Home" || e.key === "Escape") {
                        e.preventDefault();
                        setPosition(null);
                        return;
                    }
                    const shift = shifts[e.key];
                    if (!shift) return;
                    e.preventDefault();
                    const rect = e.currentTarget.getBoundingClientRect();
                    move(rect.left + shift.x, rect.top + shift.y);
                    wave();
                }}
                onAnimationEnd={e => {
                    if (e.target !== e.currentTarget) return;
                    if (action === "walk") setPose("give");
                    else if (action === "give" || action === "wave") setPose("idle");
                }}>
                <MiniActor festival={festival} pose={action} active={visible || !!position} still={still}>
                    {santa ? <Santa pose={action} /> : <Visitor pose={action} festival={festival} />}
                </MiniActor>
                {action === "give" && (
                    <span className={styles.release} onAnimationEnd={() => deliver(true)} />
                )}
            </button>
            {(delivered || still) && (
                <button type="button" aria-label={opened ? (still ? "Close festival gift" : "Replay festival visit") : "Open festival gift"}
                    className={styles.gift}
                    onClick={toggleGift}>
                    {santa ? <Present /> : <Icon className={styles.offering} strokeWidth={2} />}
                </button>
            )}
            {opened && <span role="status" className={styles.note}>{greeting(festival)}</span>}
        </div>
    );
}
