import type { Metadata } from "next";
import { VisitorDashboard } from "./VisitorDashboard";
import { visitorReport } from "./actions";

export const metadata: Metadata = {
    title: "Visitors",
    robots: { index: false, follow: false },
};

export default async function VisitorsPage() {
    // Read and validate this request's session before rendering either screen.
    // A temporary database failure should retry, not show a password prompt.
    const report = await visitorReport(0, 7).catch(() => undefined);
    return <VisitorDashboard key={report ? "signed-in" : "guest"} initialReport={report} />;
}
