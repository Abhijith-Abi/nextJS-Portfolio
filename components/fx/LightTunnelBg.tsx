"use client";

import { useEffect, useRef } from "react";

interface LightTunnelBgProps {
    accentHex?: string;
    speed?: number;
    fibres?: number;
}

const VERT_SRC = `
attribute vec2 a_position;
void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

// Swirling fiber-optic light tunnel shader inspired by React Bits Light Tunnel:
// Converging optical fibres in 3D perspective with racing light pulses/comets,
// subtle waviness/sway, and interactive cursor steering.
const FRAG_SRC = `
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_mouseActive;
uniform vec3 u_bgColor;
uniform vec3 u_cableColor;
uniform vec3 u_pulseColor;
uniform float u_lightMode;
uniform float u_speed;
uniform float u_fibres;

#define PI 3.14159265359
#define TAU 6.28318530718

float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
}

float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);

    // Cursor steering shifts the tunnel vanishing point & bends depth
    vec2 steer = (u_mouse - 0.5) * vec2(0.55, 0.42) * mix(0.35, 1.0, u_mouseActive);
    vec2 center = vec2(0.0, 0.02) + steer * 0.65;

    vec2 p = uv - center;
    float r = length(p);
    float angle = atan(p.y, p.x);

    // Perspective depth coordinate: 0 at infinity (center), increasing outward
    float safeR = max(r, 0.008);
    float depth = 1.0 / (safeR + 0.045);

    // Gentle organic tunnel sway & swirl with depth
    float t = u_time * u_speed;
    float swirl = angle + sin(depth * 0.22 - t * 2.2) * 0.18 + steer.x * 0.12 * safeR;
    // Slight elliptical bend from cursor
    float bend = cos(angle * 2.0 + t * 0.8) * 0.03 * (0.4 + u_mouseActive);

    // Map angle into discrete optical fibre lanes
    float fibrePos = (swirl / TAU + 0.5) * u_fibres;
    float fibreId = floor(fibrePos);
    float fibreFract = fract(fibrePos) - 0.5;

    // Subtle per-fibre angular wobble
    float h1 = hash11(fibreId * 13.37);
    float h2 = hash11(fibreId * 47.91 + 5.2);
    float h3 = hash11(fibreId * 91.13 + 11.7);

    float wave = sin(depth * (0.4 + h1 * 0.35) - t * (3.0 + h2 * 2.0) + h3 * TAU) * 0.12;
    float laneDist = abs(fibreFract + wave + bend);

    // Sharpness tightens near the center, softens slightly outward
    float lineWidth = mix(0.035, 0.095, smoothstep(0.0, 1.2, safeR));
    float cableMask = smoothstep(lineWidth, lineWidth * 0.12, laneDist);

    // Racing light pulses (comets) along each fibre
    float pulseSpeed = 4.2 + h2 * 5.8;
    float pulsePhase = depth * (0.55 + h1 * 0.45) - t * pulseSpeed + h3 * 25.0;
    float pulseCell = fract(pulsePhase * 0.18);

    // Comet head + trailing tail
    float cometHead = exp(-pow(pulseCell * 9.0, 2.0));
    float cometTail = smoothstep(0.85, 0.0, pulseCell) * exp(-pulseCell * 4.5);
    float pulse = (cometHead * 1.35 + cometTail * 0.55) * step(0.28, fract(h1 * 7.13 + floor(pulsePhase * 0.18) * 0.37));

    // Secondary faster micro-pulses for fiber-optic richness
    float pulse2Phase = depth * (0.8 + h3 * 0.5) - t * (pulseSpeed * 1.45) + h1 * 17.0;
    float pulse2Cell = fract(pulse2Phase * 0.22);
    float pulse2 = exp(-pow(pulse2Cell * 11.0, 2.0)) * 0.7;

    float totalPulse = clamp(pulse + pulse2, 0.0, 1.6);

    // Fade out at the very core singularity & outer vignette
    float coreFade = smoothstep(0.025, 0.22, r);
    float outerFade = 1.0 - smoothstep(0.65, 1.45, r);
    float tunnelMask = coreFade * (0.35 + 0.65 * outerFade);

    // Soft ambient tunnel glow
    float ambientGlow = exp(-r * 2.4) * 0.22 + exp(-abs(r - 0.38) * 4.5) * 0.08;

    // Subtle film grain to prevent banding
    float grain = (hash21(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.015;

    vec3 col = u_bgColor;
    if (u_lightMode < 0.5) {
        // Dark mode: luminous white/silver cables + glowing accent comets
        vec3 fibreGlow = u_cableColor * cableMask * (0.14 + 0.24 * h2) * tunnelMask;
        vec3 cometGlow = mix(u_pulseColor, vec3(1.0), 0.45) * cableMask * totalPulse * tunnelMask;
        vec3 bloom = u_pulseColor * ambientGlow;
        col += fibreGlow + cometGlow + bloom + grain;
    } else {
        // Light mode: crisp editorial ink cables + vivid accent light streaks
        vec3 fibreInk = mix(u_bgColor, u_cableColor, cableMask * (0.14 + 0.16 * h2) * tunnelMask);
        col = mix(fibreInk, u_pulseColor, clamp(cableMask * totalPulse * tunnelMask * 0.72, 0.0, 0.85));
        col += (u_pulseColor - u_bgColor) * ambientGlow * 0.18 + grain * 0.6;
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

export function LightTunnelBg({
    accentHex = "#E45438",
    speed = 0.22,
    fibres = 56,
}: LightTunnelBgProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const accentRef = useRef<[number, number, number]>(hexToRgbNorm(accentHex));

    useEffect(() => {
        // Ensure dark/neutral swatches still produce luminous pulses in the tunnel
        const [r, g, b] = hexToRgbNorm(accentHex);
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        if (lum < 0.25) {
            accentRef.current = [0.92, 0.92, 0.96];
        } else {
            accentRef.current = [r, g, b];
        }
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
        const uBgColor = gl.getUniformLocation(program, "u_bgColor");
        const uCableColor = gl.getUniformLocation(program, "u_cableColor");
        const uPulseColor = gl.getUniformLocation(program, "u_pulseColor");
        const uLightMode = gl.getUniformLocation(program, "u_lightMode");
        const uSpeed = gl.getUniformLocation(program, "u_speed");
        const uFibres = gl.getUniformLocation(program, "u_fibres");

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

        const onPointerMove = (e: PointerEvent) => {
            const rect = canvas.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            targetMouseX = (e.clientX - rect.left) / rect.width;
            targetMouseY = 1.0 - (e.clientY - rect.top) / rect.height;
            targetActive = 1.0;
        };

        const onPointerLeave = () => {
            targetActive = 0.0;
        };

        window.addEventListener("pointermove", onPointerMove, { passive: true });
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

                curMouseX += (targetMouseX - curMouseX) * 0.07;
                curMouseY += (targetMouseY - curMouseY) * 0.07;
                curActive += (targetActive - curActive) * 0.05;

                gl.uniform2f(uRes, canvas.width, canvas.height);
                gl.uniform1f(uTime, elapsed);
                gl.uniform2f(uMouse, curMouseX, curMouseY);
                gl.uniform1f(uMouseActive, curActive);
                gl.uniform1f(uSpeed, speed);
                gl.uniform1f(uFibres, fibres);

                const [ar, ag, ab] = accentRef.current;
                if (isLight) {
                    gl.uniform3f(uBgColor, 0.98, 0.976, 0.965);
                    gl.uniform3f(uCableColor, 0.16, 0.16, 0.2);
                    gl.uniform3f(uPulseColor, ar * 0.85, ag * 0.85, ab * 0.85);
                    gl.uniform1f(uLightMode, 1.0);
                } else {
                    gl.uniform3f(uBgColor, 0.043, 0.043, 0.055);
                    gl.uniform3f(uCableColor, 0.78, 0.8, 0.86);
                    gl.uniform3f(uPulseColor, ar, ag, ab);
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
            document.removeEventListener("pointerleave", onPointerLeave);
            ro.disconnect();
            io.disconnect();
            themeObserver.disconnect();
            gl.deleteBuffer(buf);
            gl.deleteProgram(program);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
        };
    }, [speed, fibres]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
        />
    );
}
