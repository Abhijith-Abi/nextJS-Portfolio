// Layered snow banks and treelines, with the denser spruce at the edges so the
// landscape frames the portrait without running behind the introduction.
export function WinterLandscape() {
    return (
        <div className="winter" aria-hidden>
            <svg viewBox="0 0 1600 300" preserveAspectRatio="none" className="winter-hills">
                <defs>
                    <path id="spruce" d="M0 0v-19l-19 3 10-13-7 2 9-14-7 2 9-13-6 1 7-12-4 1L0-84l8 22-4-1 7 12-6-1 9 13-7-2 9 14-7-2 10 13-18-3V0Z" />
                </defs>
                <path fill="currentColor" opacity=".12" d="M0 48Q120 99 225 153T511 198Q640 160 769 165T1137 155T1600 22V300H0Z"/>
                <path fill="currentColor" opacity=".13" d="M0 98Q302 195 472 225Q760 218 920 168T1326 135Q1440 124 1600 93V300H0Z" />
                {[0, 1, 2].map(row => (
                    <g key={row} fill="currentColor" opacity={0.22 + row * 0.1}>
                        {Array.from({ length: 66 }, (_, i) => {
                            const x = i * 25 + row * 10 - 32;
                            const edge = Math.pow(Math.abs(x - 800) / 800, 4);
                            const y = 213 + row * 32 - edge * 68 + Math.cos(i / 4 + row) * 15;
                            const h = (0.32 + row * 0.19 + edge * 1.15) * (0.55 + ((i * 31 + row * 5) % 17) / 22);
                            return <use key={i} href="#spruce" transform={`translate(${x} ${y}) scale(${h})`} />;
                        })}
                    </g>
                ))}
                <path className="snowbank" d="M0 187 Q190 249 390 240 T740 252 Q940 286 1190 221 T1600 202V300H0Z" />
                <path fill="currentColor" opacity=".13" d="M0 209Q250 257 560 273T1210 261T1600 191V300H0Z" />
                <path className="snowbank" d="M0 248C220 316 392 218 778 265S1390 220 1600 246V300H0Z" />
            </svg>

            <svg viewBox="0 0 208 76" className="sleigh" fill="currentColor">
                <defs>
                    <g id="reindeer">
                        <path d="M10 22q-5 0-9-6 8 0 10 3 3-3 9-2c12 1 15-1 18-7l-5-3q6-1 8 1c6-3 8 3 13 2l-1 3c-6 2-8-1-10 3-3 10-11 14-22 11l-7 5-9 7-4-1 10-9Z" />
                        <path d="M18 25L8 28L1 26M31 24l5 6 13-1m-18-4 6 9 8 2M42 10L31 0l1-6m4 10L23 1m17 6-2-11m6 11-1-10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none"/>
                    </g>
                </defs>
                <g transform="translate(0 24)">
                    <path d="M5 18q3-13 13-13l-3-5 10-1-4 5q8 2 8 12c3-6 7-6 9-7q-4-6 2-9l-9-1c13-9 23-2 17 8l1 5 11 3-2 4-15-2 4 7 16-3q15-10 12-1L65 34H25L12 22 2 19Z"/>
                    <circle cx="30" cy="0" r="3"/>
                    <path stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" d="M34 33v7m20-7v7m-39 0h55q11 0 11-8" />
                </g>
                <path d="M54 39Q98 60 132 30Q165 48 189 18" stroke="currentColor" strokeWidth="1.5" fill="none" />
                <g className="gallop"><use href="#reindeer" x="90" y="18"/></g>
                <g className="gallop"><use href="#reindeer" x="150" y="8"/></g>
            </svg>
        </div>
    );
}
