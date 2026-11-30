import { ImageResponse } from "next/og";
import { getBlogPost } from "../../../lib/blog";

export const alt = "Abhijith P A — Blog";
export const size = {
    width: 1200,
    height: 630,
};
export const contentType = "image/png";

const PAPER = "#ECEBE7";
const INK = "#121212";
const ACCENT = "#B3321B";
const MUTED = "#5B5A55";

export default async function Image({ params }: { params: { slug: string } }) {
    const post = getBlogPost(params.slug);
    const title = post?.title ?? "Abi Solutions Blog";
    const tags = (post?.tags ?? []).slice(0, 3);
    const date = post
        ? new Date(post.date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
          })
        : "";
    const fontSize = title.length > 70 ? 54 : title.length > 45 ? 64 : 76;

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    background: PAPER,
                    color: INK,
                    padding: "56px 64px",
                    fontFamily: "sans-serif",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 20,
                        letterSpacing: 5,
                        textTransform: "uppercase",
                        color: MUTED,
                    }}
                >
                    <div style={{ display: "flex" }}>
                        <span style={{ color: ACCENT, marginRight: 14 }}>●</span>
                        Journal
                    </div>
                    <div style={{ display: "flex" }}>{date}</div>
                </div>

                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        borderTop: `3px solid ${INK}`,
                        paddingTop: 36,
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            fontSize,
                            fontWeight: 800,
                            lineHeight: 1.04,
                            letterSpacing: -2,
                            textTransform: "uppercase",
                        }}
                    >
                        {title}
                    </div>
                    <div style={{ display: "flex", marginTop: 28 }}>
                        {tags.map((t) => (
                            <div
                                key={t}
                                style={{
                                    display: "flex",
                                    border: `2px solid ${INK}`,
                                    padding: "6px 16px",
                                    marginRight: 12,
                                    fontSize: 20,
                                    letterSpacing: 3,
                                    textTransform: "uppercase",
                                }}
                            >
                                {t}
                            </div>
                        ))}
                    </div>
                </div>

                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            fontSize: 30,
                            fontWeight: 800,
                            textTransform: "uppercase",
                            letterSpacing: -0.5,
                        }}
                    >
                        Abhijith P A
                        <span style={{ color: ACCENT }}>.</span>
                    </div>
                    <div
                        style={{
                            display: "flex",
                            fontSize: 22,
                            letterSpacing: 4,
                            color: ACCENT,
                            fontWeight: 700,
                        }}
                    >
                        abisolutions.in
                    </div>
                </div>
            </div>
        ),
        { ...size },
    );
}
