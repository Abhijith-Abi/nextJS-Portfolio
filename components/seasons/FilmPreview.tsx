"use client";

import { Film, Play, RotateCcw } from "lucide-react";
import { festivalIds, festivalTitles, type FestivalId } from "../../lib/festivals";
import styles from "./FestivalIntro.module.css";

export type Preview = FestivalId | "countdown";

export function FilmPreview({ current, last, open }: { current?: Preview; last: Preview; open: (id: Preview) => void }) {
    return (
        <div className={styles.preview} data-film-preview="">
            <Film aria-hidden size={16} />
            <select aria-label="Preview festival video" value={current ?? ""}
                onChange={e => {
                    const id = e.target.value as Preview;
                    open(id);
                }}>
                <option disabled value="">Video previews</option>
                <option value="countdown">New Year · 10s countdown</option>
                {festivalIds.map(id => <option key={id} value={id}>{festivalTitles[id]}</option>)}
            </select>
            <button type="button" onClick={() => open(current ?? last)}
                aria-label={current ? "Replay video" : "Play " + (last === "countdown" ? "countdown" : festivalTitles[last])}>
                {current ? <RotateCcw size={16} /> : <Play size={16} />}
            </button>
        </div>
    );
}
