"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, Mail, MapPin } from "lucide-react";
import { SAME_AS, CONTACT } from "../lib/site";
import { useFestival } from "./seasons/FestivalProvider";
import { SeasonalPortrait, FestivalLandscape } from "./seasons/SeasonalPortrait";
import { scrollToId } from "./fx/scroll";

function SocialLinks() {
    return (
        <div className="hero-social flex items-center">
            <a href={SAME_AS[0]} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <svg aria-hidden viewBox="0 0 24 24" width="21" height="21" fill="currentColor">
                    <path d="M12 .3a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.23c-3.34.72-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.21.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.31.76-1.61-2.66-.3-5.47-1.34-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.31-.54-1.54.12-3.19 0 0 1.01-.32 3.3 1.23a11.48 11.48 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.25 2.88.12 3.19.77.84 1.23 1.91 1.23 3.22 0 4.6-2.81 5.62-5.49 5.92.43.37.82 1.1.82 2.22v3.3c0 .32.22.69.83.57A12 12 0 0 0 12 .3Z" />
                </svg>
            </a>
            <a href={SAME_AS[1]} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <svg aria-hidden viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                    <path fillRule="evenodd" d="M2 0h20a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2Zm3.3 3.1a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3.6 9h3.5v11H3.6V9Zm5.6 0h3.3v1.5c.5-.9 1.7-1.8 3.4-1.8 3.5 0 4.3 2.3 4.3 5.3v6h-3.5v-5.4c0-1.3 0-2.9-1.9-2.9s-2.1 1.4-2.1 2.8V20H9.2V9Z"/>
                </svg>
            </a>
            <a href={`mailto:${CONTACT.email}`} aria-label="Email Abhijith"><Mail size={22} /></a>
            <span className="hero-location"><MapPin size={16} aria-hidden /> Wayanad, Kerala</span>
        </div>
    );
}

export function Hero() {
    const { festival, ready } = useFestival();
    return (
        <section id="home" className="hero relative isolate overflow-hidden">
            {!ready && <div className="festival-landscape first-landscape" aria-hidden><span /></div>}
            {festival && <FestivalLandscape festival={festival} />}
            <div className="container-width hero-layout">
                <div className="hero-copy">
                    <a href="#contact" className="availability" onClick={(e) => { e.preventDefault(); scrollToId("contact"); }}>
                        <span aria-hidden /> Available for freelance projects
                    </a>
                    <h1 id="hero-title">
                        Abhijith P A<span className="text-accent">.</span>{" "}
                        <span className="hero-role">Freelance Web Developer &amp; AI Engineer in Wayanad, Kerala</span>
                    </h1>
                    <p id="hero-summary">
                        I build <Link prefetch={false} href="/services/web-development">business websites</Link>,{" "}
                        <Link prefetch={false} href="/services/ecommerce-development">online stores</Link> and custom apps.
                        Work directly with me from the first call to launch, in Kerala or remotely.
                    </p>
                    <div className="hero-actions flex items-center gap-3 sm:gap-4">
                        <a href="#contact" className="group btn-primary" onClick={(e) => { e.preventDefault(); scrollToId("contact"); }}>
                            Get a quote <ArrowUpRight size={17} aria-hidden />
                        </a>
                        <a href="#projects" className="group btn-ghost" onClick={(e) => { e.preventDefault(); scrollToId("projects"); }}>
                            View my work <ArrowDown size={17} className="transition-transform group-hover:translate-y-0.5" />
                        </a>
                    </div>
                    <SocialLinks />
                </div>
                <div className={ready ? "hero-scene" : "hero-scene first-portrait"}>
                    <SeasonalPortrait key={festival ?? "studio"} />
                    <noscript><Image unoptimized src="/seasons/studio.webp" width={1080} height={1080} alt="Abhijith at his laptop" /></noscript>
                </div>
            </div>
        </section>
    );
}
