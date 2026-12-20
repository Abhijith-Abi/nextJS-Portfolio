"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useModalDialog } from "./useModalDialog";
import { portfolioPhotos } from "@/lib/photos";
import { Camera, MapPin, Calendar, X, ChevronLeft, ChevronRight, Maximize2, Sparkles } from "lucide-react";
import { FadeIn } from "./motion/RevealText";

type CategoryFilter = "All" | "Portraits" | "Workspace" | "Engineering" | "Founder";

const categories: CategoryFilter[] = ["All", "Portraits", "Workspace", "Engineering", "Founder"];

export function PhotoGallery() {
    const [activeCategory, setActiveCategory] = useState<CategoryFilter>("All");
    const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

    const filteredPhotos = activeCategory === "All"
        ? portfolioPhotos
        : portfolioPhotos.filter((p) => p.category === activeCategory);

    const selectedPhoto = selectedPhotoIndex !== null ? filteredPhotos[selectedPhotoIndex] : null;

    const dialogRef = useModalDialog(Boolean(selectedPhoto));
    const reduced = useReducedMotion();

    const handlePrev = () => {
        if (selectedPhotoIndex === null) return;
        setSelectedPhotoIndex((selectedPhotoIndex - 1 + filteredPhotos.length) % filteredPhotos.length);
    };

    const handleNext = () => {
        if (selectedPhotoIndex === null) return;
        setSelectedPhotoIndex((selectedPhotoIndex + 1) % filteredPhotos.length);
    };

    return (
        <section id="gallery" className="relative">
            {/* Header */}
            <div className="mb-12 sm:mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-3 py-1 text-xs font-mono uppercase tracking-[0.2em] text-accent mb-4">
                        <Camera className="h-3 w-3" />
                        Visual Portfolio & Media
                    </div>
                    <h2 className="font-display text-[clamp(2rem,5.5vw,3.8rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.02em] text-ink">
                        <span className="block">EXPLORE THE</span>
                        <span className="block text-accent">
                            MEDIA GALLERY.
                        </span>
                    </h2>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/75 sm:text-base">
                        Portraits, workspace captures, and engineering journey of Abhijith P A — Founder & Full Stack Engineer at Abi Solutions.
                    </p>
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap gap-1.5 p-1 rounded-2xl bg-surface/80 border border-line backdrop-blur-md">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            type="button"
                            aria-pressed={activeCategory === cat}
                            onClick={() => {
                                setActiveCategory(cat);
                                setSelectedPhotoIndex(null);
                            }}
                            className={`rounded-xl px-3.5 py-1.5 font-mono text-xs transition-all duration-200 cursor-pointer ${
                                activeCategory === cat
                                    ? "bg-accent text-white font-semibold shadow-glow-sm"
                                    : "text-ink/60 hover:text-ink hover:bg-ink/[0.05]"
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Photo Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredPhotos.map((photo, idx) => (
                    <FadeIn key={photo.id} delay={idx * 0.04}>
                        <article
                            itemScope
                            itemType="https://schema.org/ImageObject"
                            className="group relative cursor-pointer overflow-hidden rounded-3xl border border-line bg-surface transition-all duration-300 hover:border-accent/50 hover:shadow-card"
                        >
                            <meta itemProp="contentUrl" content={photo.src} />
                            <meta itemProp="name" content={photo.title} />
                            <meta itemProp="description" content={photo.alt} />
                            <meta itemProp="caption" content={photo.caption} />

                            <div className="relative aspect-[3/4] w-full overflow-hidden bg-background">
                                <Image
                                    src={photo.src}
                                    alt={photo.alt}
                                    fill
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                    className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                                    loading="lazy"
                                    quality={90}
                                />

                                {/* Gradient Vignette */}
                                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                                {/* Category Tag */}
                                <div className="absolute top-3.5 left-3.5 z-10">
                                    <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-background/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-ink/90 backdrop-blur-md">
                                        <Sparkles className="h-2.5 w-2.5 text-accent" />
                                        {photo.category}
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    aria-label={`View ${photo.title}`}
                                    aria-haspopup="dialog"
                                    onClick={() => setSelectedPhotoIndex(idx)}
                                    className="absolute inset-0 z-20 cursor-zoom-in rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent"
                                />

                                {/* Zoom Icon */}
                                <div className="absolute top-3.5 right-3.5 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent text-white shadow-glow-sm">
                                        <Maximize2 className="h-4 w-4" />
                                    </span>
                                </div>

                                {/* Bottom Info Overlay */}
                                <div className="absolute inset-x-0 bottom-0 z-10 p-5">
                                    <div className="flex items-center gap-3 font-mono text-[10px] text-accent mb-1.5">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3" />
                                            {photo.year}
                                        </span>
                                        <span>·</span>
                                        <span className="flex items-center gap-1 text-ink/60">
                                            <MapPin className="h-3 w-3 text-accent" />
                                            {photo.location}
                                        </span>
                                    </div>
                                    <h3 className="font-display text-base font-bold text-ink group-hover:text-accent transition-colors line-clamp-1">
                                        {photo.title}
                                    </h3>
                                    <p className="mt-1 text-xs text-ink/70 line-clamp-2">
                                        {photo.caption}
                                    </p>
                                </div>
                            </div>
                        </article>
                    </FadeIn>
                ))}
            </div>

            <dialog
                ref={dialogRef}
                aria-label="Photo preview"
                onCancel={() => setSelectedPhotoIndex(null)}
                onKeyDown={(event) => {
                    if (event.key === "ArrowLeft") handlePrev();
                    if (event.key === "ArrowRight") handleNext();
                }}
                className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-white backdrop:bg-black/75 backdrop:backdrop-blur-xl"
            >
                {selectedPhoto && (
                    <div
                        className="relative flex h-full w-full items-center justify-center p-4 sm:p-6"
                        onClick={() => setSelectedPhotoIndex(null)}
                    >
                        {/* Close button */}
                        <button
                            type="button"
                            onClick={() => setSelectedPhotoIndex(null)}
                            className="absolute top-4 sm:top-6 right-4 sm:right-6 z-30 flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-2xl border border-white/15 bg-[#0e121d]/90 text-white shadow-lg backdrop-blur-xl transition hover:border-accent hover:bg-accent hover:text-white hover:scale-105"
                            aria-label="Close image preview"
                        >
                            <X className="h-4 w-4 sm:h-5 sm:w-5" />
                        </button>

                        {/* Navigation Buttons */}
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                handlePrev();
                            }}
                            className="absolute left-2 sm:left-6 md:left-8 top-1/2 -translate-y-1/2 z-30 flex h-9 w-9 sm:h-12 sm:w-12 items-center justify-center rounded-2xl border border-white/15 bg-[#0e121d]/90 text-white shadow-lg backdrop-blur-xl transition hover:border-accent hover:bg-accent hover:text-white hover:scale-105"
                            aria-label="Previous photo"
                        >
                            <ChevronLeft className="h-4 w-4 sm:h-6 sm:w-6" />
                        </button>

                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleNext();
                            }}
                            className="absolute right-2 sm:right-6 md:right-8 top-1/2 -translate-y-1/2 z-30 flex h-9 w-9 sm:h-12 sm:w-12 items-center justify-center rounded-2xl border border-white/15 bg-[#0e121d]/90 text-white shadow-lg backdrop-blur-xl transition hover:border-accent hover:bg-accent hover:text-white hover:scale-105"
                            aria-label="Next photo"
                        >
                            <ChevronRight className="h-4 w-4 sm:h-6 sm:w-6" />
                        </button>

                        {/* Modal Container */}
                        <motion.div
                            initial={reduced ? false : { scale: 0.98, opacity: 0, y: 10 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                            onClick={(e) => e.stopPropagation()}
                            className="relative max-h-[88dvh] w-full max-w-3xl overflow-y-auto rounded-[1.6rem] sm:rounded-[2rem] border border-white/15 bg-[#0a0d16]/90 shadow-[0_24px_80px_-12px_rgba(0,0,0,0.9),0_0_0_1px_rgba(47,107,255,0.2)] backdrop-blur-3xl mx-6 sm:mx-auto"
                        >
                            <div className="relative h-[48dvh] sm:h-[65dvh] w-full bg-black/40">
                                <Image
                                    src={selectedPhoto.src}
                                    alt={selectedPhoto.alt}
                                    sizes="(max-width: 832px) 90vw, 768px"
                                    fill
                                    className="object-contain"
                                    quality={95}
                                    loading="eager" fetchPriority="high"
                                />
                            </div>

                            {/* Caption Footer */}
                            <div aria-live="polite" className="border-t border-white/[0.08] bg-black/60 p-3.5 sm:p-6 backdrop-blur-2xl">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                                    <div>
                                        <span className="inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/15 px-2.5 py-0.5 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-accent font-semibold">
                                            {selectedPhoto.category} · {selectedPhoto.year}
                                        </span>
                                        <h3 className="mt-1 font-display text-base sm:text-lg font-bold text-white">
                                            {selectedPhoto.title}
                                        </h3>
                                        <p className="mt-0.5 text-xs text-white/75 sm:text-sm max-w-xl">
                                            {selectedPhoto.caption}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[10px] sm:text-xs text-white/70 self-start sm:self-auto shrink-0">
                                        <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-accent" />
                                        <span>{selectedPhoto.location}</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </dialog>
        </section>
    );
}
