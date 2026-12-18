"use client";

import { useEffect, useRef } from "react";

interface LightfallBgProps {
    accentHex?: string;
    speed?: number;
    streakCount?: number;
    twinkle?: number;
    cursorStrength?: number;
    cursorRadius?: number;
}

const VERT_SRC = `
attribute vec2 a_position;
void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

// React Bits-inspired Lightfall WebGL shader:
// Streaks of light cascading down a curved tunnel, bending around the cursor,
// with Hold-to-Warp trail stretching on pointer down.
const FRAG_SRC = `
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_mouseActive;
uniform float u_warp;
uniform vec3 u_bgColor;
uniform vec3 u_originGlow;
uniform vec3 u_c0;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform vec3 u_c3;
uniform float u_lightMode;
uniform float u_speed;
uniform float u_twinkle;
uniform float u_cursorStrength;
uniform float u_cursorRadius;

#define PI 3.14159265359
#define NUM_LAYERS 12

float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

vec3 pickColor(float idx) {
    float m = mod(idx, 4.0);
    if (m < 1.0) return u_c0;
    if (m < 2.0) return u_c1;
    if (m < 3.0) return u_c2;
    return u_c3;
}

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
    vec2 mouseUv = (u_mouse * u_resolution.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);

    // Bend coordinates around the cursor
    vec2 toCursor = uv - mouseUv;
    float distCursor = length(toCursor);
    float bendFalloff = exp(-(distCursor * distCursor) / max(u_cursorRadius * u_cursorRadius, 0.01));
    vec2 bentUv = uv + normalize(toCursor + vec2(0.0001)) * bendFalloff * u_cursorStrength * 0.22 * u_mouseActive;

    // Curved tunnel origin near upper-center so streaks cascade downward
    vec2 origin = vec2(0.0, 0.42);
    vec2 p = bentUv - origin;

    // Curvature: slight arc as light falls down the tunnel
    p.x += sin(p.y * 1.45) * 0.14 * (1.0 - 0.45 * u_warp);

    float r = length(p);
    float angle = atan(p.y, p.x);

    // Perspective radial coordinate
    float depth = log(max(r, 0.004)) * 1.65;
    float t = u_time * u_speed * (1.0 + u_warp * 2.4);

    vec3 accum = vec3(0.0);

    for (int i = 0; i < NUM_LAYERS; i++) {
        float fi = float(i);
        float layerScale = 14.0 + fi * 3.5;

        // Angular lanes
        float laneCoord = (angle / PI) * layerScale + sin(fi * 2.1 + t * 0.2) * 0.35;
        float laneId = floor(laneCoord);
        float laneFract = fract(laneCoord) - 0.5;

        float rnd = hash12(vec2(laneId, fi * 7.13));
        float rnd2 = hash12(vec2(fi * 11.7, laneId));

        // Cascade speed & streak length (stretches during Hold-to-Warp)
        float flowSpeed = (0.85 + rnd * 1.15) * (1.0 + u_warp * 1.8);
        float fallCoord = depth - t * flowSpeed + rnd2 * 12.0;
        float cellId = floor(fallCoord * 0.65);
        float cellFract = fract(fallCoord * 0.65);

        float cellSeed = hash12(vec2(laneId + fi * 19.0, cellId));

        // Keep ~45% of cells active so streaks feel airy and layered
        float active = step(0.55, cellSeed);

        // Streak width & tail
        float width = mix(0.065, 0.032, fi / float(NUM_LAYERS)) * (1.0 - 0.25 * u_warp);
        float across = exp(-pow(laneFract / width, 2.0));

        float tailLen = mix(0.32, 0.85, u_warp);
        float head = exp(-pow((cellFract - 0.12) * (10.0 - 5.5 * u_warp), 2.0));
        float tail = smoothstep(tailLen, 0.05, cellFract) * exp(-cellFract * mix(4.2, 1.4, u_warp));

        // Twinkle modulation
        float flicker = 1.0 - u_twinkle * 0.45 * (0.5 + 0.5 * sin(u_time * (5.0 + rnd * 8.0) + cellSeed * 31.0));

        float intensity = active * across * (head * 1.15 + tail * 0.65) * flicker;
        intensity *= smoothstep(0.03, 0.28, r); // fade out right at origin singularity

        vec3 streakCol = pickColor(fi + floor(rnd * 4.0));
        accum += streakCol * intensity * (0.28 + 0.45 * (1.0 - fi / float(NUM_LAYERS)));
    }

    // Soft ambient glow at the tunnel origin
    float originAura = exp(-r * 2.2) * (0.35 + 0.25 * u_warp);
    // Subtle cursor halo
    float cursorAura = bendFalloff * 0.12 * u_mouseActive;

    vec3 col = u_bgColor;
    if (u_lightMode < 0.5) {
        col += u_originGlow * originAura;
        col += accum;
        col += u_c0 * cursorAura;
    } else {
        // Light mode: crisp pure-white canvas with soft, tasteful lightfall streaks
        vec3 streakDarkened = accum * 0.68;
        col = mix(col, u_originGlow, originAura * 0.18);
        col = mix(col, streakDarkened, clamp(length(accum) * 0.42, 0.0, 0.62));
        col += u_originGlow * cursorAura * 0.2;
    }

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function hexToRgbNorm(hex: string): [number, number, number] {
    const clean = hex.replace("#", "");
    const num = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
    if (Number.isNaN(num)) return [0.89, 0.33, 0.22];
    return [(num >> 16 & 255) / 255, (num >> 8 & 255) / 255, (num & 255) / 255];
}

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
    }
    return shader;
}

export function LightfallBg({
    accentHex = "#52525B",
    speed = 0.3,
    twinkle = 0.45,
    cursorStrength = 0.85,
    cursorRadius = 0.38,
}: LightfallBgProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const accentRef = useRef<[number, number, number]>(hexToRgbNorm(accentHex));

    useEffect(() => {
        const [r, g, b] = hexToRgbNorm(accentHex);
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        // Neutral/dark mono swatch maps to crisp silver-white + subtle coral-orange highlight
        accentRef.current = lum < 0.22 ? [0.9, 0.9, 0.95] : [r, g, b];
    }, [accentHex]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const gl = canvas.getContext("webgl", {
            alpha: false,
            antialias: false,
            powerPreference: "high-performance",
        });
        if (!gl) return;

        const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
        const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
        if (!vs || !fs) return;

        const program = gl.createProgram();
        if (!program) return;
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

        gl.useProgram(program);

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
        );

        const posLoc = gl.getAttribLocation(program, "a_position");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

        const uRes = gl.getUniformLocation(program, "u_resolution");
        const uTime = gl.getUniformLocation(program, "u_time");
        const uMouse = gl.getUniformLocation(program, "u_mouse");
        const uMouseActive = gl.getUniformLocation(program, "u_mouseActive");
        const uWarp = gl.getUniformLocation(program, "u_warp");
        const uBgColor = gl.getUniformLocation(program, "u_bgColor");
        const uOriginGlow = gl.getUniformLocation(program, "u_originGlow");
        const uC0 = gl.getUniformLocation(program, "u_c0");
        const uC1 = gl.getUniformLocation(program, "u_c1");
        const uC2 = gl.getUniformLocation(program, "u_c2");
        const uC3 = gl.getUniformLocation(program, "u_c3");
        const uLightMode = gl.getUniformLocation(program, "u_lightMode");
        const uSpeed = gl.getUniformLocation(program, "u_speed");
        const uTwinkle = gl.getUniformLocation(program, "u_twinkle");
        const uCursorStrength = gl.getUniformLocation(program, "u_cursorStrength");
        const uCursorRadius = gl.getUniformLocation(program, "u_cursorRadius");

        let isLight = document.documentElement.classList.contains("light");
        const themeObserver = new MutationObserver(() => {
            isLight = document.documentElement.classList.contains("light");
        });
        themeObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["class"],
        });

        let isVisible = true;
        const io = new IntersectionObserver(
            ([entry]) => {
                isVisible = entry.isIntersecting;
            },
            { threshold: 0.01 }
        );
        io.observe(canvas);

        let targetMouseX = 0.5;
        let targetMouseY = 0.5;
        let curMouseX = 0.5;
        let curMouseY = 0.5;
        let targetActive = 0;
        let curActive = 0;
        let targetWarp = 0;
        let curWarp = 0;

        const onPointerMove = (e: PointerEvent) => {
            const rect = canvas.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            targetMouseX = (e.clientX - rect.left) / rect.width;
            targetMouseY = 1.0 - (e.clientY - rect.top) / rect.height;
            targetActive = 1.0;
        };

        const onPointerDown = () => {
            targetWarp = 1.0;
        };

        const onPointerUp = () => {
            targetWarp = 0.0;
        };

        const onPointerLeave = () => {
            targetActive = 0.0;
            targetWarp = 0.0;
        };

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("pointerdown", onPointerDown, { passive: true });
        window.addEventListener("pointerup", onPointerUp, { passive: true });
        document.addEventListener("pointerleave", onPointerLeave);

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            const w = canvas.clientWidth || window.innerWidth;
            const h = canvas.clientHeight || window.innerHeight;
            const targetW = Math.floor(w * dpr);
            const targetH = Math.floor(h * dpr);
            if (canvas.width !== targetW || canvas.height !== targetH) {
                canvas.width = targetW;
                canvas.height = targetH;
                gl.viewport(0, 0, targetW, targetH);
            }
        };

        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(canvas);

        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let rafId = 0;
        const startTime = performance.now();

        const render = (now: number) => {
            if (isVisible) {
                const elapsed = prefersReduced ? 0.0 : (now - startTime) * 0.001;

                curMouseX += (targetMouseX - curMouseX) * 0.08;
                curMouseY += (targetMouseY - curMouseY) * 0.08;
                curActive += (targetActive - curActive) * 0.06;
                curWarp += (targetWarp - curWarp) * 0.08;

                gl.uniform2f(uRes, canvas.width, canvas.height);
                gl.uniform1f(uTime, elapsed);
                gl.uniform2f(uMouse, curMouseX, curMouseY);
                gl.uniform1f(uMouseActive, curActive);
                gl.uniform1f(uWarp, curWarp);
                gl.uniform1f(uSpeed, speed);
                gl.uniform1f(uTwinkle, twinkle);
                gl.uniform1f(uCursorStrength, cursorStrength);
                gl.uniform1f(uCursorRadius, cursorRadius);

                const [ar, ag, ab] = accentRef.current;
                if (isLight) {
                    gl.uniform3f(uBgColor, 1.0, 1.0, 1.0);
                    gl.uniform3f(uOriginGlow, ar * 0.55, ag * 0.55, ab * 0.55);
                    gl.uniform3f(uC0, ar * 0.75, ag * 0.75, ab * 0.75);
                    gl.uniform3f(uC1, 0.79, 0.23, 0.13); // deep coral for light bg
                    gl.uniform3f(uC2, 0.18, 0.20, 0.28); // deep slate
                    gl.uniform3f(uC3, 0.32, 0.36, 0.48); // cool steel
                    gl.uniform1f(uLightMode, 1.0);
                } else {
                    gl.uniform3f(uBgColor, 0.043, 0.043, 0.055);
                    gl.uniform3f(uOriginGlow, ar * 0.45, ag * 0.45, ab * 0.5);
                    gl.uniform3f(uC0, ar, ag, ab);
                    gl.uniform3f(uC1, 1.0, 0.98, 0.96); // crisp white-warm
                    gl.uniform3f(uC2, 0.89, 0.33, 0.22); // signature coral
                    gl.uniform3f(uC3, 0.58, 0.66, 0.92); // cool ice-blue
                    gl.uniform1f(uLightMode, 0.0);
                }

                gl.drawArrays(gl.TRIANGLES, 0, 6);
            }
            if (!prefersReduced) {
                rafId = requestAnimationFrame(render);
            }
        };

        rafId = requestAnimationFrame(render);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("pointerdown", onPointerDown);
            window.removeEventListener("pointerup", onPointerUp);
            document.removeEventListener("pointerleave", onPointerLeave);
            ro.disconnect();
            io.disconnect();
            themeObserver.disconnect();
            gl.deleteBuffer(buf);
            gl.deleteProgram(program);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
        };
    }, [speed, twinkle, cursorStrength, cursorRadius]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
        />
    );
}
