/** Small, static technology marks. The complete list lives in Skills & tools. */
export function MarqueeBand() {
    return (
        <div aria-hidden className="border-t border-line bg-background">
            <div className="container-width tech-band">
                <span>
                    <svg viewBox="0 0 32 32" fill="currentColor">
                        <circle cx="16" cy="16" r="16" />
                        <path fill="none" stroke="rgb(var(--bg))" strokeWidth="2.4" d="M10 23V9l16 20M22 9v11" />
                    </svg>
                    Next.js
                </span>
                <span>
                    <svg viewBox="0 0 32 32" stroke="currentColor" strokeWidth="1.6" fill="none">
                        <circle cx="16" cy="16" r="2.3" fill="currentColor" />
                        {[0,60,120].map(angle => <ellipse key={angle} cx="16" cy="16" rx="15" ry="5.7" transform={`rotate(${angle} 16 16)`} />)}
                    </svg>
                    React
                </span>
                <span>
                    <b className="rounded bg-ink-muted p-1 pt-2 text-[.75em] leading-none text-background">TS</b>
                    TypeScript
                </span>
                <span>
                    <svg viewBox="0 0 32 32" fill="currentColor">
                        {[0,180].map(angle => (
                            <path key={angle} transform={`rotate(${angle} 16 16)`} fillRule="evenodd"
                                d="M8 5Q8 1 16 1T24 5V11Q24 15 20 15H13Q7 15 7 21V23H5Q1 23 1 16T5 9H16V7.5H8ZM11 4.7a1.4 1.4 0 1 0 2.8 0 1.4 1.4 0 1 0-2.8 0Z" />
                        ))}
                    </svg>
                    Python
                </span>
                <span className="!text-[1.35em] !font-extrabold">django</span>
                <span>
                    <svg viewBox="0 0 32 32" fill="currentColor" className="!w-[1.85em]">
                        <path d="M1 16h23q3 0 3-2-2-2-1-6 3 1 4 5l2 .3Q31 17 26 17 21 30 8 27 1 25 1 16Z"/>
                        {[3,8,13,18,23].map((x,i) => (
                            <g key={x}>
                                <rect x={x-1} y={11} width="4" height="4"/>
                                {i > 0 && i < 4 && <rect x={x-1} y={6} width="4" height="4"/>}
                                {i === 3 && <rect x={x-1} y={1} width="4" height="4"/>}
                            </g>
                        ))}
                    </svg>
                    Docker
                </span>
                <span className="relative !text-[1.45em] !font-medium">
                    aws
                    <svg viewBox="0 0 58 13" className="absolute -inset-x-1 top-[88%] !h-auto !w-[125%]" fill="currentColor">
                        <path d="M0 0Q24 13 51 3Q29 22 0 0M44 2Q51-1 56 1Q56 7 51 11L53 3Z" />
                    </svg>
                </span>
            </div>
        </div>
    );
}
