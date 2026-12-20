import { useId } from "react";
import type { FestivalId } from "../../lib/festivals";
import { scenes } from "./themes";
import s from "./Visit.module.css";
import character from "./Character.module.css";

function Eyes() {
    return (
        <g className={s.eyes}>
            {[50, 78].map(x => (
                <g key={x}>
                    <ellipse cx={x} cy="53" rx="4.3" ry="5.5" fill="#26192a" />
                    <circle cx={x - 1} cy="51" r="1.45" fill="white" />
                    <ellipse cx={x} cy="62" rx="6" ry="3" fill="#ef7561" opacity=".53" />
                </g>
            ))}
        </g>
    );
}

function Elephant() {
    return (
        <>
            <ellipse cx="49" cy="81" rx="37" ry="25" fill="#626075" />
            <path d="M17 67Q9 98 38 98T63 67Z" fill="#c63143" stroke="#ffbb29" strokeWidth="4" />
            <g fill="#67657c">
                <rect className={s.foot} x="25" y="88" width="17" height="27" rx="6" />
                <rect className={s.foot} x="59" y="89" width="17" height="27" rx="6" />
            </g>
            <g className={s.head}>
                <ellipse cx="91" cy="49" rx="19" ry="26" fill="#675d73" />
                <ellipse cx="62" cy="53" rx="35" ry="32" fill="url(#elephant)" />
                <path className={s.ear} fill="#93869c" stroke="#70677b" strokeWidth="4" d="M38 35Q-2 15 10 56Q26 94 39 67Z" />
                <path fill="white" d="M46 66Q43 81 57 95L55 65M79 67L92 91L86 62"/>
                <path className={s.trunk} d="M67 68Q66 99 88 95T103 76" fill="none" stroke="#898297" strokeWidth="14" strokeLinecap="round" />
                <path fill="url(#jewel)" d="M35 30Q60 1 91 30L72 69L61 68Z"/>
                {[31,39,47,55,63].map((y,i) => <circle key={y} cx={62+i} cy={y} r="3.4" fill={i===0?"#cf263c":"#fff2ad"} stroke="#b36006" />)}
                <Eyes />
            </g>
        </>
    );
}

function Dove() {
    return (
        <g className={s.flight} stroke="#a7bcd1">
            <path fill="#e3eefa" d="M49 67Q35 31 9 8Q7 47 33 69L3 64L14 87Z"/>
            <path fill="white" d="M12 72Q49 72 63 39Q82 13 97 38Q103 51 92 65Q87 104 47 94L19 89Z" />
            <path fill="#fa972d" stroke="none" d="M96 42L112 48L96 52"/>
            <circle cx="86" cy="43" r="4" fill="#2b2843" />
            <path className={s.wing} d="M72 74Q69 38 16 21Q18 33 29 39Q8 34 34 58Q9 47 34 72Q57 94 72 74Z" fill="#f8fbff"/>
            <path stroke="#398061" strokeWidth="2" d="M96 65L110 38"/>
            <path fill="#5b9f57" d="M101 55Q91 36 106 47M98 64Q114 65 119 52Q105 52 98 64Z"/>
        </g>
    );
}

// Pulikali dancers wear painted tiger masks, striped body paint and waist bells.
function Pulikali() {
    const id = useId();
    const saffron = `url(#${id})`;
    const ink = "#291a2b";
    const tail = "M42 91C12 109 1 83 13 70Q18 64 11 58";
    return (
        <g fill={ink}>
            <defs>
                <radialGradient id={id} cx=".4" cy=".27" r=".8">
                    <stop stopColor="#ffef7e" />
                    <stop offset=".49" stopColor="#ffb419" />
                    <stop offset=".86" stopColor="#f5720d" />
                    <stop offset="1" stopColor="#b73a12" />
                </radialGradient>
            </defs>
            <g className={character.tail} strokeLinecap="round" fill="none">
                <path d={tail} stroke={ink} strokeWidth="9" />
                <path d={tail} stroke="#ff9f12" strokeWidth="8" strokeDasharray="8 6" strokeLinecap="butt" />
            </g>
            {[43, 67].map(x => (
                <g key={x} className={s.foot}>
                    <rect x={x-7} y="88" width="15" height="26" rx="7" fill={saffron} />
                    <path d={`M${x-7} 100l11 3-11 2Z`} />
                    <rect x={x-8} y="106" width="21" height="10" rx="5" fill="#823922" />
                    <rect x={x-9} y="104" width="18" height="4" rx="2" fill="url(#jewel)" />
                </g>
            ))}
            <g className={character.paw}>
                <path d="M41 73Q25 88 19 66" stroke="#f68812" strokeWidth="13" strokeLinecap="round" fill="none" />
                <path d="M20 77l3-6 4 9Z" />
                <circle cx="18" cy="64" r="8" fill={saffron} />
                <path d="M13 70l10-5" stroke="url(#jewel)" strokeWidth="3" />
            </g>
            <ellipse cx="57" cy="81" rx="28" ry="24" fill={saffron} />
            <path d="M31 74l14 5-15 1M30 84l14 1-11 5M83 75l-10 5 12-1M84 83l-11 3 9 3" />
            <path d="M45 74l11 4q-8 5-11-4M74 74l-11 4q8 5 11-4" />
            <path d="M47 84Q59 79 71 84Q60 103 47 84" fill="#fff7dc" />
            <path d="M52 82q7-4 14 0l-7 5Z" />
            <path d="M33 92Q57 100 82 92L81 99Q57 107 33 99Z" fill="#c52a35" />
            {[36, 46, 57, 68, 78].map((x,i) => (
                <circle key={x} cx={x} cy={101-Math.abs(i-2)*1.8} r="4" fill="url(#jewel)" stroke="#9b4819" />
            ))}
            <g className={s.head}>
                {[32, 85].map(x => (
                    <g key={x}>
                        <circle cx={x} cy="20" r="13" fill={saffron} stroke={ink} strokeWidth="3" />
                        <circle cx={x} cy="20" r="7" fill="#bc3643" />
                    </g>
                ))}
                <path d="M25 40C24 3 91-5 95 41L100 48L95 49L98 54Q84 75 59 70Q30 73 19 51L24 50L18 42Z"
                    fill={saffron} stroke="#522126" strokeWidth="1.6" />
                <path d="M25 34l15 7-16-1M23 44l17 5-13 1M95 34l-10 6 10-1M96 44l-10 4h11M45 16l8 13-14-10M56 12l7 16 4-17M73 14l-3 14 11-11" />
                <path d="M38 36q8-13 21 0-10-4-21 0M68 35q10-12 18 0-9-3-18 0" fill="#fff7d7" />
                <g transform="translate(0 -13)"><Eyes /></g>
                <path d="M29 51Q38 60 52 50L75 49Q85 56 93 51Q87 72 61 70Q40 71 29 51Z" fill="#fff6da" />
                <path d="M48 52Q62 60 79 51Q78 68 64 68T48 52" fill="#55162c" />
                <path className={character.tongue} d="M57 61Q64 58 71 61C73 75 55 75 57 61" fill="#f33953" />
                <path d="M50 54l4 9 3-8M70 55l3 8 4-10" fill="white" />
                <path d="M63 48C50 41 35 57 54 57Q61 57 64 52Q69 58 76 56C91 53 74 41 63 48" fill="#fffbed" />
                <path d="M57 47Q64 43 71 47Q65 58 57 47" />
                <path d="M47 51L28 48M46 54L31 57M80 51L96 47M80 54l14 3" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
            </g>
            <g className={s.arm}>
                <path d="M81 76Q93 88 101 72" stroke="#f78e0d" strokeWidth="12" strokeLinecap="round" fill="none" />
                <path d="M83 84l6-9 1 12Z" />
                <circle cx="101" cy="71" r="8" fill={saffron} />
                <path d="M93 73l10 7" stroke="url(#jewel)" strokeWidth="3" />
            </g>
        </g>
    );
}

function Paddle() {
    return (
        <g className={character.paddle}>
            <path d="M105 58L73 111M101 56l8 5" fill="none" stroke="#7b3c1d" strokeWidth="4" strokeLinecap="round" />
            <path d="M81 94Q75 93 71 99L61 112L72 118L82 103Q84 98 81 94" fill="#9e4d1d" stroke="#512c1e" strokeWidth="1.6" />
            <path d="M78 97l-11 16" stroke="#fbb443" strokeWidth="2" />
        </g>
    );
}

// Articulated figures share the same ground plane and hand-off as Santa.
export function Visitor({ pose, festival }: { pose: string; festival: FestivalId }) {
    const { visitor: who, icon: Icon } = scenes[festival];
    const maveli = who === "maveli";
    const krishna = who === "krishna";
    const bunny = who === "bunny";
    const girl = who === "girl";
    const rower = who === "rower";
    const crowned = maveli || krishna;
    const crescent = scenes[festival].art === "eid";
    const skin = krishna ? "#73bef7" : bunny ? "#fffcf6" : "#bd6935";
    const robe = girl || who === "musician" ? "#fff6da" : krishna ? "#ffb713" : maveli ? "#ffeaca" : "currentColor";
    return (
        <svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden overflow="visible">
            <defs>
                <linearGradient id="jewel" x2="0.8" y2="1">
                    <stop stopColor="#ad5108" /><stop offset=".38" stopColor="#ffec81" /><stop offset=".7" stopColor="#f59c08" /><stop offset="1" stopColor="#bf5a00" />
                </linearGradient>
                <linearGradient id="elephant" x2=".8" y2="1">
                    <stop stopColor="#b7aec0" /><stop offset="1" stopColor="#656277"/>
                </linearGradient>
                <radialGradient id="cheek" cx=".45" cy=".25" r=".8">
                    <stop stopColor={krishna ? "#c9eeff" : bunny ? "white" : "#ffce90"} /><stop offset="1" stopColor={skin} />
                </radialGradient>
            </defs>
            <g className={s.figure}>
            {who === "tiger" ? <Pulikali /> : who === "elephant" ? <Elephant /> : who === "dove" ? <Dove /> : (
                <>
                    {[40,66].map(x => (
                        <g key={x} className={s.foot}>
                            <rect x={x} y="89" width="12" height="23" rx="6" fill={skin} />
                            <rect x={x-1} y="106" width="18" height="10" rx="5" fill={bunny ? "white" : "#552c28"} />
                        </g>
                    ))}
                    <path d="M39 71Q21 77 29 91" stroke={skin} strokeWidth="11" strokeLinecap="round" fill="none"/>
                    <path d="M40 65H77L88 101Q57 111 28 101Z" fill={robe} stroke="#815627" strokeWidth="1.5"/>
                    <path d="M30 99Q59 107 86 99M40 69Q60 98 76 69" fill="none" stroke="url(#jewel)" strokeWidth="4" />
                    {maveli && <path d="M28 88Q1 54 16 25" stroke="#713909" fill="none" strokeWidth="4" />}
                    <g className={s.head}>
                        {maveli && <path d="M-12 32Q0 -7 31 8L65 25L-10 37Z" fill="url(#jewel)" stroke="#9f570d" strokeWidth="2"/>}
                        {girl && <path d="M33 24Q11 55 31 88Q46 74 80 83Q111 47 86 21Z" fill={crescent ? "#208774" : "#281b27"}/>}
                        {bunny && [43,75].map(x => (
                            <g key={x} transform={`rotate(${x===43?-15:15} ${x} 38)`}>
                                <ellipse cx={x} cy="20" rx="10" ry="25" fill="white" stroke="#e7cfc5"/>
                                <ellipse cx={x} cy="18" rx="5" ry="18" fill="#ffb2b6"/>
                            </g>
                        ))}
                        <circle cx="29" cy="55" r="8" fill={skin} />
                        <ellipse cx="60" cy="48" rx="34" ry="31" fill="url(#cheek)" stroke={bunny ? "#ddc5bd":"#815028"} strokeWidth="1" />
                        {!bunny && <path d="M28 56Q13 25 38 16Q60 2 86 20Q100 26 94 50Q88 41 82 31Q68 40 49 34L53 28Q39 43 31 43Z" fill="#291928"/>}
                        {crowned && <>
                            <path d="M27 36L26 13L44 19L59 0L74 18L91 10L92 36Q60 30 27 36" fill="url(#jewel)" stroke="#ae560c" strokeWidth="2" />
                            <circle cx="60" cy="19" r="6" fill="#b30040" stroke="#fff59f" strokeWidth="3" />
                            <path d="M61 36v9" stroke="#c53727" strokeWidth="3"/>
                            <circle cx="26" cy="62" r="5" fill="url(#jewel)" />
                        </>}
                        {krishna && <g transform="rotate(-32 38 20)"><ellipse cx="38" cy="4" rx="10" ry="16" fill="#00976c"/><circle cx="38" cy="6" r="6" fill="#1433a2" stroke="#40ffdc" strokeWidth="2" /></g>}
                        {who === "farmer" && <path d="M9 35Q56 -24 110 33Z" fill="url(#jewel)" stroke="#915a18" strokeWidth="2"/>}
                        {(rower || who==="musician") && <path d="M24 29L95 25L95 36L27 41L13 61L14 33Z" fill="#d92b39"/>}
                        {crescent && <path d="M23 39Q24 6 56 7Q97 6 96 36Q60 24 23 39" fill={girl ? "#15846f" : "white"} stroke="#e2b356" strokeWidth="2" />}
                        {girl && !crescent && <g><circle cx="64" cy="43" r="2.2" fill="#a52a2a" />{[0,1,2].map(i=><circle key={i} cx={31-i*3} cy={28+i*6} r="5" fill="#fff9db" />)}</g>}
                        <Eyes />
                        <path d="M59 64Q65 71 72 64" stroke="#86372e" strokeLinecap="round" strokeWidth="2.5" fill="none"/>
                        {maveli && <path d="M65 61Q72 57 82 64Q88 68 89 57Q96 74 78 70L65 66Q37 79 39 58Q43 68 49 63Q58 57 65 61" fill="#281b27" />}
                        {bunny && <ellipse cx="65" cy="61" rx="4" ry="3" fill="#ec8585" />}
                        {who==="student" && <g stroke="#32271b" fill="none" strokeWidth="2"><circle cx="50" cy="54" r="10"/><circle cx="78" cy="54" r="10"/><path d="M60 53h8"/></g>}
                    </g>
                    {who==="musician" && <g transform="rotate(12 58 85)"><rect x="38" y="76" width="34" height="32" rx="7" fill="#a34d27"/><path d="M39 81l7 24 7-24 7 24 7-24" fill="none" stroke="#f4e4b3" strokeWidth="2"/><ellipse cx="55" cy="80" rx="17" ry="5" fill="#fff4d9"/></g>}
                    {krishna && <path d="M29 77L90 69" stroke="#e29908" strokeWidth="6" strokeLinecap="round"/>}
                    {rower && <path d="M2 94Q62 121 119 89Q101 126 29 115Z" fill="#53332b" stroke="#dc892d" strokeWidth="3"/>}
                    <g className={s.arm} style={rower ? { transformBox: "view-box", transformOrigin: "80px 78px" } : undefined}>
                        <path d="M80 78Q86 84 96 76" stroke={skin} strokeWidth="12" strokeLinecap="round" fill="none"/>
                        {rower && <Paddle />}
                        <circle cx="95" cy="76" r="5" fill="url(#cheek)"/>
                    </g>
                </>
            )}
            </g>
            {(pose==="walk" || pose==="give") && <g className={s.item}>
                <circle cx="100" cy="66" r="17" fill="white" stroke="#f3bf55" strokeWidth="2"/>
                <Icon x="89" y="55" width="22" height="22" />
            </g>}
        </svg>
    );
}
