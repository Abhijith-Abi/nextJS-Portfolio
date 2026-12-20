import type { BlogPost } from "../blog";

export const shadcnPost: BlogPost = {
    slug: "accessible-ai-progress-shadcn-ui-trace",
    title: "Accessible AI Progress Updates with shadcn/ui Trace",
    description:
        "Build a React progress panel for a CSV import assistant. Keep row counts visible, announce important changes and let keyboard users inspect a failed check.",
    date: "2026-12-20",
    readTime: "5 min read",
    coverImage: "/blog-covers/shadcn-ui.svg",
    coverAlt: "The CSV check pauses at row 17. A status message announces the missing SKU.",
    tags: ["React", "shadcn/ui", "Accessibility", "TypeScript"],
    keywords: [
        "shadcn/ui Trace",
        "React accessible progress updates",
        "ARIA live regions",
        "keyboard accessible error details",
        "CSV import validation",
    ],
    sources: [
        { title: "shadcn/ui changelog for October 2026", url: "https://ui.shadcn.com/docs/changelog" },
        { title: "shadcn/ui Trace component", url: "https://ui.shadcn.com/docs/components/base/trace" },
        {
            title: "W3C guidance on status messages in WCAG 2.2",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html",
        },
        {
            title: "MDN guide to the ARIA status role",
            url: "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role",
        },
    ],
    content: [
        {
            type: "paragraph",
            content:
                "A shop owner uploads a supplier’s spreadsheet and asks an AI assistant to prepare 240 products for import. The first 16 rows pass. Row 17 has a blank SKU. What should the owner hear if they’re using a screen reader and have already moved on to the price settings?",
        },
        {
            type: "paragraph",
            content:
                "“Import paused. Row 17 needs a SKU.” That sentence tells them what happened and where to look. Reading out 16 successful checks first would make the one message that matters harder to catch.",
        },
        {
            type: "heading",
            content: "Give the counter and the announcement separate jobs",
        },
        {
            type: "paragraph",
            content:
                "The October 2026 shadcn/ui release introduced Trace for displaying steps an agent takes. A plain TraceLine renders as text. A TraceCollapsibleTrigger turns a line into a button that exposes its expanded state. That distinction gives us a simple way to keep routine updates out of the keyboard tab order.",
        },
        {
            type: "paragraph",
            content:
                "For this example, the assistant suggests a mapping between supplier columns and store fields. A validator then checks the mapped rows before anyone can publish them. The panel takes its counts and results directly from that validator. A generated sentence like “Everything looks good” has no authority to mark the file ready.",
        },
        {
            type: "paragraph",
            content:
                "Start in a React project with shadcn/ui configured. The example uses the Base UI variant and the default component alias.",
        },
        {
            type: "code",
            language: "bash",
            content: "pnpm dlx shadcn@latest add trace",
        },
        {
            type: "heading",
            content: "Represent each possible result in TypeScript",
        },
        {
            type: "paragraph",
            content:
                "Keep the row number on the failure state and the running count on the checking state. TypeScript can then catch a renderer that tries to show a missing row number. Here a blocked check always means a missing SKU. Add another case if the validator later learns to detect duplicate codes.",
        },
        {
            type: "code",
            language: "tsx",
            content: `"use client"

import {
  Trace, TraceLine, TraceTitle, TraceDescription,
  TraceCollapsible, TraceCollapsibleTrigger,
  TraceCollapsibleContent,
} from "@/components/ui/trace"

type Scan =
  | { phase: "idle" }
  | { phase: "checking", checked: number, total: number }
  | { phase: "blocked", row: number }
  | { phase: "ready", total: number }

function summary(scan: Scan) {
  switch (scan.phase) {
    case "idle": return ""
    case "checking": return "Checking the product file."
    case "blocked": return \`Import paused. Row \${scan.row} needs a SKU.\`
    case "ready": return \`All \${scan.total} products are ready for review.\`
  }
}`,
        },
        {
            type: "heading",
            content: "Mount the status message before the upload",
        },
        {
            type: "paragraph",
            content:
                "Put this component below the helper in the same file. Render it with the idle state when the page opens. The empty paragraph gives assistive technology a live region to observe before the first update. Keep it mounted as the file moves through the checks.",
        },
        {
            type: "code",
            language: "tsx",
            content: `export function ImportProgress({ scan }: { scan: Scan }) {
  return (
    <section aria-label="Product import">
      <p role="status">{summary(scan)}</p>
      <Trace>
        {scan.phase === "checking" && (
          <TraceLine status="running">
            <TraceTitle>Checking product rows</TraceTitle>
            <TraceDescription>
              {scan.checked} of {scan.total} checked
            </TraceDescription>
          </TraceLine>
        )}
        {scan.phase === "blocked" && (
          <TraceCollapsible>
            <TraceCollapsibleTrigger>
              <TraceLine status="error">
                <TraceTitle>How to fix the missing SKU</TraceTitle>
              </TraceLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
              Enter the supplier’s product code in the SKU
              column of row {scan.row}. Upload the corrected CSV.
            </TraceCollapsibleContent>
          </TraceCollapsible>
        )}
      </Trace>
    </section>
  )
}`,
        },
        {
            type: "paragraph",
            content:
                "The status role requests a polite announcement of the whole message. During a scan, React can update TraceDescription hundreds of times while the paragraph keeps the same text. Anyone can still read the count on demand. Keep this panel outside other live regions, including a chat transcript that already announces new content.",
        },
        {
            type: "paragraph",
            content:
                "When a row fails, leave focus where the user put it. The visible status names the row even if the details stay closed. The button explains what opening it will reveal. A narrow screen might truncate the TraceTitle, so the longer repair instructions belong in the expandable content.",
        },
        {
            type: "heading",
            content: "Test a failed upload and a retry",
        },
        {
            type: "list",
            content: "Try these transitions with a keyboard and a screen reader before connecting a real upload.",
            items: [
                "Start at idle. Pass a checking state with 0 of 240 rows checked. Move focus to another control and advance the count to 16. Listen for repeated announcements.",
                "Pass a blocked state with row 17. Check that the message identifies the missing SKU while focus stays on the other control.",
                "Tab to the repair button. Use Enter or Space to expand it and verify that the expanded state and instructions are available.",
                "Start a fresh scan from the upload control. Confirm the old error disappears and the new count starts at zero. Pass a ready state with 240 products and check that the result says they still need review.",
            ],
        },
        {
            type: "paragraph",
            content:
                "One last test catches a subtle data bug. Upload a second file while the first scan is still running, then deliver a late error from the first file. Store the active upload ID alongside the scan and ignore events for other IDs. Otherwise a perfectly accessible announcement could tell someone to fix row 17 in the wrong spreadsheet.",
        },
    ],
};
