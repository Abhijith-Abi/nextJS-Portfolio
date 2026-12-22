import { ServiceView } from "../../../components/ServiceView";
import { serviceLanding } from "../../[slug]/landing";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getServiceSEOData, servicesSEOData, serviceAliases } from "../../../lib/services-seo";

type PageProps = {
    params: Promise<{ service: string }>;
};

// Generate static routes for pre-rendering at build time under /services/[service]
export async function generateStaticParams() {
    const primarySlugs = Object.keys(servicesSEOData).map((slug) => ({
        service: slug,
    }));
    const aliasSlugs = Object.keys(serviceAliases).map((alias) => ({
        service: alias,
    }));
    return [...primarySlugs, ...aliasSlugs];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const item = getServiceSEOData((await params).service);
    if (!item) notFound();
    return serviceLanding(item).metadata;
}

export default async function ServicePage({ params }: PageProps) {
    const item = getServiceSEOData((await params).service);
    if (!item) notFound();
    return <ServiceView service={item} />;
}
