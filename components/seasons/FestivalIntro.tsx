"use client";

import { ArrowRight, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { countdownTarget, dialogueCues, englishCaption } from "../../lib/festival-intros";
import { festivalTitles, istOffsetMs, type FestivalId } from "../../lib/festivals";
import { useModalDialog } from "../useModalDialog";
import { NewYearClock, NewYearCountdown } from "./NewYearCountdown";
import { FilmPreview, type Preview } from "./FilmPreview";
import malayalam from "../../scripts/intro/malayalam.json";
import styles from "./FestivalIntro.module.css";

const key = "festival-intro";
const lifetime = 7200;
const previewsEnabled = process.env.NODE_ENV === "development"
    && process.env.NEXT_PUBLIC_FESTIVAL_PREVIEWS === "1";
function seen(id: FestivalId) {
    if (document.documentElement.dataset.introSkipped === id) return true;
    try {
        if (document.cookie.split("; ").includes(key + "=" + id)) return true;
        const expiry = Number(sessionStorage.getItem(key + "-" + id));
        return expiry > Date.now();
    } catch {
        return false;
    }
}

function remember(id: FestivalId) {
    try {
        const secure = location.protocol === "https:" ? "; Secure" : "";
        document.cookie = key + "=" + id + "; Max-Age=" + lifetime + "; Path=/; SameSite=Lax" + secure;
        if (document.cookie.split("; ").includes(key + "=" + id)) {
            sessionStorage.removeItem(key + "-" + id);
            return;
        }
    } catch { /* Try tab storage if cookies aren't available. */ }
    try {
        sessionStorage.setItem(key + "-" + id, String(Date.now() + lifetime * 1000));
    } catch { /* Visitors can still skip the film when storage is disabled. */ }
}

type StageProps = {
    id: FestivalId;
    target: number | null;
    now: number;
    close: () => void;
    controls?: ReactNode;
    preview?: boolean;
};

function Caption({ id, time, year, english }: { id: FestivalId; time: number; year: number; english: boolean }) {
    const caption = englishCaption(id, time, year);
    const cue = dialogueCues(id).findLastIndex(item => time >= item.at);
    // Midnight starts with the wish, while Santa's last line spans two English cues.
    const index = id === "new-year" ? [2, 0, 1, 2][cue] : Math.min(cue, 2);
    const heading = english ? caption.heading : festivalTitles[id];
    const line = english ? caption.line : malayalam[id][index];
    return (
        <div className={styles.caption} aria-live="polite" aria-atomic="true">
            <h2>{heading}</h2>
            {line && <p key={line} lang={english ? "en" : "ml"}>{line}</p>}
            {!english && id === "new-year" && index === 2 && <span>{year}</span>}
        </div>
    );
}

function Stage({ id, target, now, close, controls, preview }: StageProps) {
    const modal = useModalDialog(true);
    const movie = useRef<HTMLVideoElement>(null);
    const [english, setEnglish] = useState(false);
    const [muted, setMuted] = useState(false);
    const [blocked, setBlocked] = useState(false);
    const [buffering, setBuffering] = useState(false);
    const [time, setTime] = useState(0);
    const [ending, setEnding] = useState(false);
    const counting = target !== null && target > now;
    const year = new Date((target ?? now) + istOffsetMs).getUTCFullYear();
    const poster = "/painted-intros/" + id + ".webp";

    useEffect(() => {
        const video = movie.current;
        if (counting || !video) return;
        // Match caption changes to the presented frame, including after a seek.
        const times = dialogueCues(id).map(cue => cue.at);
        let last = 0;
        const update = (seconds: number) => {
            const current = times.findLast(at => at <= seconds) ?? 0;
            if (current !== last) {
                last = current;
                setTime(current);
            }
        };
        const follow = () => update(video.currentTime);
        video.addEventListener("seeked", follow);
        let token: number | undefined;
        if (typeof video.requestVideoFrameCallback === "function") {
            const frame: VideoFrameRequestCallback = (_, metadata) => {
                update(metadata.mediaTime);
                token = video.requestVideoFrameCallback(frame);
            };
            token = video.requestVideoFrameCallback(frame);
        } else video.addEventListener("timeupdate", follow);
        return () => {
            if (token !== undefined) video.cancelVideoFrameCallback(token);
            video.removeEventListener("timeupdate", follow);
            video.removeEventListener("seeked", follow);
        };
    }, [counting, id]);

    useEffect(() => {
        if (!ending) return;
        const timer = window.setTimeout(close, 320);
        return () => window.clearTimeout(timer);
    }, [ending, close]);

    useEffect(() => {
        const video = movie.current;
        if (!video || counting) return;
        let active = true;
        // Keep sound enabled. If autoplay is refused, the visitor starts at
        // frame zero in a real tap handler, including on iOS Safari.
        video.muted = false;
        video.defaultMuted = false;
        void video.play().catch(error => {
            if (!active) return;
            if (error.name === "NotAllowedError") setBlocked(true);
            else close();
        });
        return () => {
            active = false;
            video.pause();
        };
    }, [counting, close]);

    useEffect(() => {
        const video = movie.current;
        if (counting || blocked || !video) return;
        // A stalled media request must release the page. Don't interrupt a
        // healthy 16-second story or the visitor's decision to start playback.
        let lastTime = video.currentTime;
        let lastFrame = performance.now();
        let lastData = lastFrame;
        const progress = () => { lastData = performance.now(); };
        video.addEventListener("progress", progress);
        const check = window.setInterval(() => {
            const now = performance.now();
            if (video.currentTime !== lastTime) {
                lastTime = video.currentTime;
                lastFrame = lastData = now;
            }
            // Slow links can take several seconds to buffer the first keyframe.
            // Keep Skip available, but never leave visitors on a frozen player.
            setBuffering(now - lastFrame > 1200);
            if (now - lastData > 6500 || now - lastFrame > 18000) close();
        }, 500);
        return () => {
            video.removeEventListener("progress", progress);
            clearInterval(check);
        };
    }, [counting, blocked, close]);

    function play(silent: boolean) {
        const video = movie.current;
        if (!video) return;
        video.muted = silent;
        setMuted(silent);
        if (video.paused) {
            setBlocked(false);
            void video.play().catch(close);
        }
    }

    return (
        <dialog ref={modal} data-festival-intro={id} data-lenis-prevent data-demo={preview}
            className={styles.stage} data-ending={ending} aria-label={counting ? "New Year Countdown" : festivalTitles[id] + " greeting"}
            onCancel={e => { e.preventDefault(); close(); }}>
            {!counting && <div className={styles.cinema}>
                <div className={styles.bleed} style={{ backgroundImage: 'url("' + poster + '")' }} />
                <video ref={movie} lang="ml" className={styles.video} playsInline preload="none" disablePictureInPicture
                    aria-hidden="true" poster={poster} src={"/painted-intros/" + id + ".mp4"}
                    onPlaying={() => { if (!preview) remember(id); }}
                    onLoadedMetadata={({ currentTarget }) => {
                        // The bilingual file also carries subtitles for standalone players.
                        // The site renders these same lines in its own caption area.
                        for (const track of currentTarget.textTracks) track.mode = "disabled";
                    }}
                    onEnded={() => setEnding(true)} onError={counting ? undefined : close} />
                {buffering && !blocked && <span role="status" className={styles.buffering}>Loading film…</span>}
                {blocked && (
                    <button type="button" data-start-intro className={styles.start} onClick={() => play(false)}>
                        <Volume2 size={20} aria-hidden /> Play with sound
                    </button>
                )}
                <Caption id={id} time={time} year={year} english={english} />
            </div>}
            {counting && <NewYearCountdown now={now} target={target} reduced={false} />}
            <div className={styles.toolbar}>
                {controls ?? <span className={styles.brand}>Abhijith P A<span>.</span></span>}
                {!counting && <button type="button" onClick={() => setEnglish(!english)}
                    aria-label={english ? "മ · Show Malayalam subtitles" : "EN · Show English subtitles"}>
                    {english ? "മ" : "EN"}
                </button>}
                {!counting &&
                    <button type="button" data-intro-audio onClick={() => play(!muted)}
                        aria-label={blocked ? "Play without sound" : muted ? "Enable greeting audio" : "Mute greeting"}>
                        {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                    </button>}
                <button type="button" data-skip-intro onClick={close}>
                    {counting && !preview ? "Minimise" : "Skip"} <ArrowRight size={17} aria-hidden />
                </button>
            </div>
        </dialog>
    );
}

// This component mounts only after the cached page has resolved the Kerala date.
// Keep the one-second clock local, so the rest of the portfolio never ticks.
function Occasion({ id, controls }: Pick<StageProps, "id" | "controls">) {
    const [now, setNow] = useState(Date.now);
    const [target] = useState(() => id === "new-year" ? countdownTarget(now) : null);
    const [dismissed, dismiss] = useState(() => seen(id));
    const [expanded, expand] = useState(false);
    const [visible, show] = useState(() => !document.hidden);
    const eve = target !== null && now < target;

    useEffect(() => {
        let timer: number;
        function sync() {
            window.clearTimeout(timer);
            show(!document.hidden);
            if (document.hidden) return;
            const time = Date.now();
            setNow(time);
            if (target && time < target) {
                timer = window.setTimeout(sync, 1000 - time % 1000);
            }
            else if (seen(id)) dismiss(true);
        }
        document.addEventListener("visibilitychange", sync);
        if (eve && !document.hidden) timer = window.setTimeout(sync, 1000 - Date.now() % 1000);
        return () => {
            clearTimeout(timer);
            document.removeEventListener("visibilitychange", sync);
        };
    }, [target, id, eve]);

    const close = useCallback(() => {
        remember(id);
        dismiss(true);
        expand(false);
    }, [id]);

    if (!visible) return null;
    if (eve && !expanded && dismissed) {
        return <>{controls}<NewYearClock target={target} now={now} reduced={false} onExpand={() => expand(true)} /></>;
    }
    if (dismissed && !expanded) return controls;
    return <Stage id={id} now={now} target={target} close={close} controls={controls} />;
}

// No test query strings, cookie changes or date overrides on production sites.
function Demo({ selected, close, controls }: Pick<StageProps, "close" | "controls"> & { selected: Preview }) {
    const [midnight] = useState(() => {
        const date = new Date(Date.now() + istOffsetMs);
        return Date.UTC(date.getUTCFullYear() + Number(date.getUTCMonth() !== 0), 0, 1) - istOffsetMs;
    });
    const target = selected === "countdown" ? midnight : null;
    const [now, setNow] = useState(() => target ? target - 10_000 : midnight);
    useEffect(() => {
        if (!target) return;
        const start = performance.now();
        const timer = window.setInterval(() => {
            const elapsed = performance.now() - start;
            setNow(target - 10_000 + elapsed);
            if (elapsed >= 10_000) clearInterval(timer);
        }, 100);
        return () => clearInterval(timer);
    }, [target]);
    return <Stage id={selected === "countdown" ? "new-year" : selected} target={target}
        now={now} close={close} controls={controls} preview />;
}

export function FestivalIntro({ id, preview, onPreviewEnd }: {
    id: FestivalId | null;
    preview: FestivalId | null;
    onPreviewEnd: () => void;
}) {
    const [initial] = useState(id);
    const [demo, setDemo] = useState<{ selection: Preview; take: number } | null>(null);
    const [last, setLast] = useState<Preview>(id ?? "christmas");
    const [previewed, setPreviewed] = useState(false);
    const exitDemo = useCallback(() => setDemo(null), []);
    useEffect(() => {
        document.documentElement.removeAttribute("data-intro-pending");
        document.documentElement.style.removeProperty("--intro-cover");
    }, []);
    const controls = previewsEnabled ? (
        <FilmPreview current={demo?.selection} last={last} open={selection => {
            setLast(selection);
            setPreviewed(true);
            setDemo(old => ({ selection, take: (old?.take ?? 0) + 1 }));
        }} />
    ) : null;
    if (preview) return <Demo key={preview} selected={preview} close={onPreviewEnd} />;
    if (previewsEnabled && demo) {
        return <Demo key={demo.take} selected={demo.selection} close={exitDemo} controls={controls} />;
    }
    if (!id || (id !== initial && id !== "new-year") || previewed) return controls;
    return <Occasion key={id} id={id} controls={controls} />;
}
