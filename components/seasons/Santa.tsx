import { useId } from "react";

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
        <svg viewBox="0 0 36 36" width="100%" height="100%" aria-hidden>
            <Parcel />
        </svg>
    );
}
