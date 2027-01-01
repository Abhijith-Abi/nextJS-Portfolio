import type { Metadata } from "next";
import { VisitorDashboard } from "./VisitorDashboard";

export const metadata: Metadata = {
    title: "Visitors",
    robots: { index: false, follow: false },
};

export default function VisitorsPage() {
    return <main id="main-content" className="container-width min-h-screen py-12 sm:py-20">
        <VisitorDashboard />
    </main>;
}
