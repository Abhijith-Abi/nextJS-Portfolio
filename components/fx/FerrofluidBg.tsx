"use client";

import { useEffect, useRef } from "react";

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_hover;
uniform float u_light;
uniform vec3 u_accent;

// Smooth hash & 2D noise
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Sharp magnetic ferrofluid spike field
float spikeField(vec2 p, float t) {
  // Organic domain warp
  vec2 warp = vec2(
    noise(p * 0.55 + vec2(t * 0.18, -t * 0.12)),
    noise(p * 0.55 + vec2(-t * 0.14, t * 0.21) + 7.3)
  );
  vec2 q = p + (warp - 0.5) * 1.15;

  // Multi-octave cellular-like ridges -> glossy ferrofluid peaks
  float n1 = abs(noise(q * 1.45 + t * 0.22) - 0.5) * 2.0;
  float n2 = abs(noise(q * 2.9 - t * 0.31 + 3.1) - 0.5) * 2.0;
  float n3 = abs(noise(q * 5.6 + t * 0.42 + 9.7) - 0.5) * 2.0;

  // Invert ridges to create smooth rounded domes / sharp ferrofluid spikes
  float s1 = pow(1.0 - n1, 2.4);
  float s2 = pow(1.0 - n2, 2.8) * 0.55;
  float s3 = pow(1.0 - n3, 3.0) * 0.22;
  return s1 + s2 + s3;
}

float heightAt(vec2 uv, vec2 mouseUv, float aspect, float t) {
  vec2 p = vec2(uv.x * aspect, uv.y) * 3.1;
  vec2 m = vec2(mouseUv.x * aspect, mouseUv.y) * 3.1;

  float base = spikeField(p, t);

  // Magnetic cursor crown: swells & sharpens spikes near pointer
  float dist = length(p - m);
  float magnet = exp(-dist * dist * 1.15) * u_hover;
  float crown = sin(dist * 10.5 - t * 3.6) * 0.5 + 0.5;
  float localSpikes = spikeField(p * 1.75 - m * 0.35, t * 1.35);

  return base * 0.65 + magnet * (0.55 + 0.65 * crown * localSpikes);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / max(u_res.y, 1.0);
  float t = u_time;

  // Perspective tilt so the fluid looks like a 3D sea receding softly
  vec2 tilted = vec2(uv.x, uv.y * 0.85 + 0.08);
  float eps = 0.0045;

  float hC = heightAt(tilted, u_mouse, aspect, t);
  float hX = heightAt(tilted + vec2(eps, 0.0), u_mouse, aspect, t);
  float hY = heightAt(tilted + vec2(0.0, eps), u_mouse, aspect, t);

  // Surface normal
  vec3 normal = normalize(vec3((hC - hX) / eps * 0.16, (hC - hY) / eps * 0.16, 1.0));
  vec3 viewDir = normalize(vec3((uv - 0.5) * vec2(aspect, 1.0) * 0.4, 1.0));

  // Studio lights: key, rim (accent), fill
  vec3 keyDir = normalize(vec3(-0.55, 0.65, 0.85));
  vec3 rimDir = normalize(vec3(0.85, 0.35, 0.35));
  vec3 fillDir = normalize(vec3(0.15, -0.75, 0.65));

  float diffKey = max(dot(normal, keyDir), 0.0);
  float diffFill = max(dot(normal, fillDir), 0.0);

  vec3 halfKey = normalize(keyDir + viewDir);
  vec3 halfRim = normalize(rimDir + viewDir);
  float specKey = pow(max(dot(normal, halfKey), 0.0), 48.0);
  float specRim = pow(max(dot(normal, halfRim), 0.0), 28.0);

  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.2);

  // Dark obsidian ferrofluid vs Light liquid-mercury ferrofluid
  vec3 darkBase = vec3(0.035, 0.042, 0.065);
  vec3 darkMid = vec3(0.085, 0.095, 0.13);
  vec3 lightBase = vec3(0.93, 0.935, 0.955);
  vec3 lightMid = vec3(0.80, 0.815, 0.85);

  vec3 baseCol = mix(darkBase, lightBase, u_light);
  vec3 midCol = mix(darkMid, lightMid, u_light);

  vec3 col = mix(baseCol, midCol, diffKey * 0.75 + diffFill * 0.25);

  // Glossy metallic specular + accent rim glow
  vec3 keySpecCol = mix(vec3(0.85, 0.88, 0.96), vec3(1.0, 1.0, 1.0), u_light);
  col += keySpecCol * specKey * mix(0.65, 0.45, u_light);
  col += u_accent * specRim * mix(0.65, 0.32, u_light);
  col += mix(u_accent * 0.22, vec3(0.65, 0.68, 0.76) * 0.35, u_light) * fresnel;

  // Soft edge vignette so hero text remains ultra-legible
  float vig = smoothstep(1.25, 0.25, length((uv - vec2(0.58, 0.48)) * vec2(1.1, 1.0)));
  vec3 bgEdge = mix(vec3(0.035, 0.047, 0.078), vec3(0.968, 0.968, 0.976), u_light);
  col = mix(bgEdge, col, 0.45 + 0.55 * vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

function hexToRgbNorm(hex: string): [number, number, number] {
    const clean = hex.replace("#", "");
    const num = parseInt(clean, 16);
    return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

export function FerrofluidBg({ accentHex = "#E45438" }: { accentHex?: string }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const accentRef = useRef<[number, number, number]>(hexToRgbNorm(accentHex));

    useEffect(() => {
        accentRef.current = hexToRgbNorm(accentHex);
    }, [accentHex]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
        if (!gl) return;

        const compile = (type: number, src: string) => {
            const sh = gl.createShader(type);
            if (!sh) return null;
            gl.shaderSource(sh, src);
            gl.compileShader(sh);
            if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
                gl.deleteShader(sh);
                return null;
            }
            return sh;
        };

        const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
        const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
        if (!vs || !fs) return;

        const prog = gl.createProgram();
        if (!prog) return;
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
        gl.useProgram(prog);

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const posLoc = gl.getAttribLocation(prog, "a_pos");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

        const uRes = gl.getUniformLocation(prog, "u_res");
        const uTime = gl.getUniformLocation(prog, "u_time");
        const uMouse = gl.getUniformLocation(prog, "u_mouse");
        const uHover = gl.getUniformLocation(prog, "u_hover");
        const uLight = gl.getUniformLocation(prog, "u_light");
        const uAccent = gl.getUniformLocation(prog, "u_accent");

        const host = canvas.parentElement as HTMLElement;
        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            const w = host.clientWidth || window.innerWidth;
            const h = host.clientHeight || window.innerHeight;
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            gl.viewport(0, 0, canvas.width, canvas.height);
        };
        resize();

        const ro = new ResizeObserver(resize);
        ro.observe(host);

        let targetX = 0.65;
        let targetY = 0.5;
        let curX = 0.65;
        let curY = 0.5;
        let targetHover = 0.35;
        let curHover = 0.35;

        const onPointerMove = (e: PointerEvent) => {
            const rect = host.getBoundingClientRect();
            targetX = (e.clientX - rect.left) / Math.max(rect.width, 1);
            targetY = 1.0 - (e.clientY - rect.top) / Math.max(rect.height, 1);
            targetHover = 1.0;
        };
        const onPointerLeave = () => {
            targetHover = 0.35;
        };

        host.addEventListener("pointermove", onPointerMove, { passive: true });
        host.addEventListener("pointerleave", onPointerLeave, { passive: true });

        let isLight = document.documentElement.classList.contains("light") ? 1.0 : 0.0;
        let curLight = isLight;
        const mo = new MutationObserver(() => {
            isLight = document.documentElement.classList.contains("light") ? 1.0 : 0.0;
        });
        mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let raf = 0;
        const start = performance.now();

        const render = (now: number) => {
            const elapsed = reduced ? 0 : (now - start) / 1000;
            curX += (targetX - curX) * 0.08;
            curY += (targetY - curY) * 0.08;
            curHover += (targetHover - curHover) * 0.06;
            curLight += (isLight - curLight) * 0.08;

            gl.uniform2f(uRes, canvas.width, canvas.height);
            gl.uniform1f(uTime, elapsed);
            gl.uniform2f(uMouse, curX, curY);
            gl.uniform1f(uHover, curHover);
            gl.uniform1f(uLight, curLight);
            gl.uniform3fv(uAccent, accentRef.current);

            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            if (!reduced) {
                raf = requestAnimationFrame(render);
            }
        };
        raf = requestAnimationFrame(render);

        return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
            mo.disconnect();
            host.removeEventListener("pointermove", onPointerMove);
            host.removeEventListener("pointerleave", onPointerLeave);
            gl.deleteProgram(prog);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
            gl.deleteBuffer(buf);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full"
        />
    );
}
