import { LocationView } from "../../../components/LocationView";
import { locationLanding } from "../../[slug]/landing";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocationData, locationsData, locationAliases } from "../../../lib/locations";

type PageProps = {
    params: Promise<{ location: string }>;
};

// Generate static routes for pre-rendering at build time under /locations/[location]
export async function generateStaticParams() {
    const primarySlugs = Object.keys(locationsData).map((slug) => ({
        location: slug,
    }));
    const aliasSlugs = Object.keys(locationAliases).map((alias) => ({
        location: alias,
    }));
    return [...primarySlugs, ...aliasSlugs];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const loc = getLocationData((await params).location);
    if (!loc) notFound();
    return locationLanding(loc).metadata;
}

export default async function LocationPage({ params }: PageProps) {
    const loc = getLocationData((await params).location);
    if (!loc) notFound();
    return <LocationView loc={loc} />;
}
