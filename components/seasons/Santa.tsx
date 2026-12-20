import { useId } from "react";
import styles from "./Santa.module.css";

export type SantaPose = "walk" | "give" | "idle" | "drag" | "wave";

// Both the hand-held and the free-standing present use the same 36-unit drawing.
function Parcel() {
    const id = useId();
    const paint = (name: string) => `url(#${id}-${name})`;
    return (
        <g>
            <defs>
                <linearGradient id={id + "-wrap"} x1=".2" y1="0" x2=".8" y2="1">
                    <stop stopColor="#29d8aa" />
                    <stop offset=".52" stopColor="#08a77f" />
                    <stop offset="1" stopColor="#006050" />
                </linearGradient>
                <linearGradient id={id + "-bow"} x1="0" y1="0" x2=".15" y2="1">
                    <stop stopColor="#fff4ad" />
                    <stop offset=".45" stopColor="#ffc12c" />
                    <stop offset=".8" stopColor="#ed7911" />
                    <stop offset="1" stopColor="#b54210" />
                </linearGradient>
                <linearGradient id={id + "-satin"}>
                    <stop stopColor="#ed8411" />
                    <stop offset=".3" stopColor="#ffdb52" />
                    <stop offset=".57" stopColor="#fff393" />
                    <stop offset="1" stopColor="#ffaf0d" />
                </linearGradient>
            </defs>
            <rect x="2" y="11" width="32" height="25" rx="2.4" fill={paint("wrap")} />
            <path d="M25 11h9v22.5Q34 36 31.5 36H25Z" fill="#004a4c" opacity=".5" />
            <path d="M3 32q0 3 3 3h18" stroke="#43c5a2" opacity=".6" fill="none" />
            <path d="M13 13h6.5v23H13Z" fill={paint("satin")} />
            <path d="M2 14h32v4.5L2 17Z" fill="#002b31" opacity=".35" />
            <rect x=".5" y="9" width="35" height="7" rx="1.8" fill={paint("wrap")} />
            <path d="M25 9h8.5q2 0 2 2v3q0 2-2 2H25Z" fill="#005450" opacity=".52" />
            <path d="M12 9h8.5v7H12Z" fill={paint("satin")} />
            <path d="M2 10H25" stroke="#fffde4" strokeLinecap="round" opacity=".6" />
            <path d="M16.6 9C11-2 3-1 4 5Q5 11 16.6 9M17 9C22-2 32-2 30 5Q29 11 17 9" fill={paint("bow")} />
            <path d="M14 8Q6 2 6 5Q6 8 14 8M20 8Q28 2 27 5Q27 8 20 8" fill="#ab4512" />
            <path d="M5 3q3-5 10 4m5-2q6-6 9-2" fill="none" stroke="#fff4b3" strokeLinecap="round" />
            <rect x="13.2" y="4.2" width="7.1" height="6" rx="2.7" fill={paint("bow")} />
            <path d="M7 21q.5 4 4 4-3.5 0-4 4-.5-4-4-4 3.5 0 4-4M28 27q0 3 3 3-3 0-3 3 0-3-3-3 3 0 3-3" fill="#ffeb94" />
            <circle cx="10" cy="31" r="1" fill="#faffc2" />
            <circle cx="22" cy="22" r="1" fill="#faffc2" />
        </g>
    );
}

export function Present() {
    return (
        <svg className={styles.art} viewBox="0 0 36 36" width="100%" height="100%" aria-hidden>
            <Parcel />
        </svg>
    );
}

const colors = {
    velvet: ["#ff8061", "#ff3b35", "#d9172c", "#950b2a"],
    sleeve: ["#ff5c4f", "#f93933", "#dc1428", "#b30d27"],
    wool: ["#fffef8", "#fff9ee", "#e0e9f0", "#a7bcd2"],
    peach: ["#ffe8b3", "#ffc288", "#ff9669", "#ce5550"],
    blush: ["#ff4c55", "#ff7057", "#ff9669", "#ff966900"],
    cherry: ["#ffa57d", "#ff7260", "#fa4140", "#c82c37"],
    leather: ["#62576a", "#3f3549", "#282339", "#171629"],
    spruce: ["#5ad9b1", "#119f85", "#036e64", "#004346"],
    gilt: ["#fff4af", "#ffd459", "#ffab12", "#a94a0e"],
};

type Pigment = keyof typeof colors;
type Paint = (name: Pigment) => string;

function Fabric({ id }: { id: string }) {
    return (
        <defs>
            {Object.entries(colors).map(([name, stops]) => (
                <radialGradient key={name} id={id + "-" + name} cx={name === "blush" ? ".5" : ".36"}
                    cy={name === "blush" ? ".5" : ".24"} r={name === "blush" ? ".5" : ".8"}>
                    {stops.map((color, i) => (
                        <stop key={color} offset={[0, 0.33, 0.72, 1][i]} stopColor={color} />
                    ))}
                </radialGradient>
            ))}
        </defs>
    );
}

// Local joint origins run from hip to knee to ankle, then shoulder to elbow to cuff.
function Leg({ front, paint }: { front: boolean; paint: Paint }) {
    return (
        <g transform={front ? "translate(43 90)" : "translate(64 90)"}>
            <g className={`${styles.thigh} ${front ? styles.front : styles.back}`}>
                <rect x="-8" y="-5" width="16" height="20" rx="7" fill={paint("velvet")} />
                <g transform="translate(0 10)">
                    <g className={styles.shin}>
                        <rect x="-7" y="-6" width="14" height="15" rx="6" fill={paint("velvet")} />
                        <g transform="translate(0 9)">
                            <g className={styles.boot}>
                                <path d="M-8-7H6L7-4Q16-4 16 3Q16 7 12 7H-5Q-9 7-9 4Z" fill={paint("leather")} />
                                <path d="M-8 4Q2 6 15 4" stroke="#130f23" strokeWidth="2" />
                                <path d="M6-2q5-1 7 2" fill="none" stroke="#948397" strokeWidth="1.7" strokeLinecap="round" />
                                <rect x="-9" y="-9" width="17" height="5.5" rx="2.7" fill={paint("wool")} />
                            </g>
                        </g>
                    </g>
                </g>
            </g>
        </g>
    );
}

function Arm({ front, paint }: { front: boolean; paint: Paint }) {
    return (
        <g transform={front ? "translate(38 69)" : "translate(72 67)"}>
            <g className={`${styles.arm} ${front ? styles.front : styles.back}`}>
                <rect x="-9" y="-8" width="18" height={front ? 37 : 34} rx="9" fill={paint("sleeve")} />
                <g transform={front ? "translate(0 20)" : "translate(0 17)"}>
                    <g className={styles.forearm}>
                        <path d="M-9 1C-9-10 9-10 9 1L8 16H-8Z" fill={paint("sleeve")} />
                        <g transform={front ? "translate(0 25)" : "translate(0 22)"}>
                            <path d="M-7-7C-13-5-10 2-7 2C-6 12 8 12 8 2L7-8Z" fill={paint("spruce")} />
                            <path d="M-4 4q2 3 6 2" fill="none" stroke="#54caae" strokeWidth="1.3" strokeLinecap="round" />
                            <rect x="-10" y="-14" width="20" height="8.5" rx="4" fill={paint("wool")} />
                        </g>
                    </g>
                </g>
            </g>
        </g>
    );
}

function Head({ paint }: { paint: Paint }) {
    return (
        <g className={styles.head}>
            <path d="M25 32Q21 18 32 11C48-4 76 7 81 36Z" fill={paint("velvet")} />
            <g className={styles.tassel}>
                <path d="M49 6Q20 1 14 31L12 39L28 42Q28 14 49 6Z" fill={paint("velvet")} />
                <path d="M17 28Q21 14 31 10" fill="none" stroke="#ff8780" strokeWidth="2" strokeLinecap="round" />
                <path d="M4 37q-1-6 5-6 4-5 9 0 7-1 7 6 4 6-2 9-2 7-9 4-8 2-9-5-6-3-1-8Z" fill={paint("wool")} />
            </g>
            <path d="M39 13Q55 4 70 18" stroke="#ff9682" strokeWidth="2.5" opacity=".7" fill="none" strokeLinecap="round" />
            <path d="M25 36Q16 41 22 52Q15 62 27 67Q27 75 38 75L68 71Q85 69 84 52L81 35Z" fill={paint("wool")} />
            <ellipse cx="58" cy="44" rx="25" ry="22" fill={paint("peach")} />
            <ellipse cx="30.5" cy="47.5" rx="6.5" ry="7" fill={paint("peach")} />
            <path d="M28 48q2-5 5-1" stroke="#da6757" strokeWidth="2" fill="none" strokeLinecap="round" />
            <ellipse cx="47" cy="52" rx="9" ry="6" fill={paint("blush")} />
            <ellipse cx="77" cy="50" rx="6" ry="5" fill={paint("blush")} />
            <g className={styles.eyes}>
                {[53, 73].map((x) => (
                    <g key={x} transform={`translate(${x} 44)`}>
                        <ellipse rx={x === 53 ? 3.7 : 3.1} ry="4.8" fill="#392032" />
                        <circle cx="1" cy="-1.7" r="1.35" fill="white" />
                        <circle cx="-1" cy="2.5" r=".75" fill="#b57560" />
                    </g>
                ))}
            </g>
            <path d="M47 38q4-5 9-2M69 35q5-3 8 1" stroke="#fffdf5" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M33 40C43 42 31 55 48 58Q63 50 77 56Q82 55 82 47Q87 51 85 58Q89 68 79 70Q77 78 68 76Q63 85 54 80Q45 84 40 76Q30 76 29 67Q20 65 26 56Q33 55 33 40Z" fill={paint("wool")} />
            <path d="M54 58C56 69 70 69 72 57Z" fill="#742036" />
            <path d="M58 64Q63 60 68 64Q63 68.5 58 64" fill="#ff6d76" />
            <path d="M64 52Q52 49 48 57Q44 62 38 56C38 68 57 69 64 57Q76 67 83 54Q78 58 75 54Q70 49 64 52" fill="#a3b2c6" opacity=".55" />
            <path d="M64 51Q53 47 48 55Q44 60 38 54C38 65 56 67 64 56Q77 65 83 52Q78 56 75 52Q70 47 64 51" fill="#fffefa" />
            <ellipse cx="64" cy="50.5" rx="7.8" ry="5.7" fill={paint("cherry")} />
            <ellipse cx="62.5" cy="48.5" rx="2.2" ry="1.1" fill="#fff3de" opacity=".85" />
            <path d="M24 39Q18 37 22 30Q22 25 30 26Q34 20 42 23Q48 18 55 21Q62 17 67 21Q75 19 78 24Q88 24 84 32Q82 35 76 32Q47 29 32 39Q27 42 24 39Z" fill={paint("wool")} />
            <path d="M32 33Q34 25 26 23Q25 30 32 33M34 32Q35 23 44 25Q41 32 34 32" fill={paint("spruce")} />
            <circle cx="33" cy="33" r="3.3" fill={paint("velvet")} />
        </g>
    );
}

export function Santa({ pose }: { pose: SantaPose }) {
    const id = useId();
    const paint: Paint = (name) => `url(#${id}-${name})`;
    const carrying = pose === "walk" || pose === "give";

    return (
        <svg className={`${styles.art} ${styles[pose]}`} viewBox="0 0 120 120" width="100%" height="100%" aria-hidden>
            <Fabric id={id} />
            {pose !== "drag" && <ellipse cx="55" cy="116" rx="37" ry="3.6" fill="#17213e" opacity=".16" />}
            <g className={styles.figure}>
                <Leg front={false} paint={paint} />
                <Leg front paint={paint} />
                <g className={styles.body}>
                    <Arm front={false} paint={paint} />
                    <g className={styles.sack}>
                        <path d="M17 64Q6 60 6 53Q14 51 18 55Q23 47 29 53L25 65C43 72 45 96 21 97C-2 98-1 77 17 64Z" fill={paint("velvet")} />
                        <path d="M15 63l11 1" stroke="#ffc947" strokeWidth="3.5" strokeLinecap="round" />
                        <path d="M7 81Q8 74 15 70" stroke="#ff9890" strokeLinecap="round" strokeWidth="2" fill="none" />
                    </g>
                    <g className={styles.coat}>
                        <path d="M27 91C27 63 36 58 51 58C72 56 82 67 84 91Q83 102 57 101Q27 101 27 91" fill={paint("velvet")} />
                        <path d="M62 72Q66 83 65 96" stroke="#fff5e4" strokeWidth="7" fill="none" />
                        <path d="M27 78Q52 88 82 78L84 87Q58 97 26 87Z" fill={paint("leather")} />
                        <rect x="57" y="81" width="16" height="12" rx="2.5" fill={paint("gilt")} />
                        <rect x="60" y="84" width="10" height="6" rx="1" fill="#32263b" />
                        <path d="M67 87h4" stroke="#ffdd70" strokeWidth="2" strokeLinecap="round" />
                        <path d="M29 90Q53 98 82 90Q89 92 84 98Q57 107 27 98Q20 92 29 90Z" fill={paint("wool")} />
                    </g>
                    <Head paint={paint} />
                </g>
                {carrying && (
                    <g className={styles.delivery}>
                        <g transform="translate(73 57)">
                            <Parcel />
                        </g>
                    </g>
                )}
                <g className={styles.body}>
                    <Arm front paint={paint} />
                </g>
            </g>
        </svg>
    );
}
