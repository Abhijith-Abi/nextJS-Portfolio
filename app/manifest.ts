import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Abi Solutions — Abhijith P A",
        short_name: "Abi Solutions",
        description:
            "Full Stack Developer & AI Engineer specializing in React, Next.js, TypeScript, macOS apps, and AI-driven products.",
        start_url: "/",
        display: "standalone",
        background_color: "#0A0A0B",
        theme_color: "#0A0A0B",
        icons: [
            {
                src: "/icon1.png",
                sizes: "192x192",
                type: "image/png",
            },
            {
                src: "/icon-512.png",
                sizes: "512x512",
                type: "image/png",
            },
            {
                src: "/apple-icon.png",
                sizes: "180x180",
                type: "image/png",
            },
        ],
    };
}
