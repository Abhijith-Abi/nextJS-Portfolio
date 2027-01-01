/** @type {import('next').NextConfig} */
// District pages with no real local work were retired; their URLs move to the Kerala page.
const retiredDistrictPaths = [
    "/best-developer-in-malappuram",
    "/developer-alappuzha",
    "/developer-idukki",
    "/developer-in-alappuzha",
    "/developer-in-idukki",
    "/developer-in-kannur",
    "/developer-in-kasaragod",
    "/developer-in-kollam",
    "/developer-in-kottayam",
    "/developer-in-malappuram",
    "/developer-in-palakkad",
    "/developer-in-pathanamthitta",
    "/developer-in-thiruvananthapuram",
    "/developer-in-thrissur",
    "/developer-in-trivandrum",
    "/developer-kannur",
    "/developer-kasaragod",
    "/developer-kollam",
    "/developer-kottayam",
    "/developer-malappuram",
    "/developer-palakkad",
    "/developer-pathanamthitta",
    "/developer-thiruvananthapuram",
    "/developer-thrissur",
    "/developer-trivandrum",
    "/devops-engineer-malappuram",
    "/devops-engineer-thiruvananthapuram",
    "/django-developer-malappuram",
    "/django-developer-thiruvananthapuram",
    "/django-developer-thrissur",
    "/full-stack-developer-kannur",
    "/full-stack-developer-kasaragod",
    "/full-stack-developer-kottayam",
    "/full-stack-developer-malappuram",
    "/full-stack-developer-palakkad",
    "/full-stack-developer-thiruvananthapuram",
    "/full-stack-developer-thrissur",
    "/locations/alappuzha",
    "/locations/idukki",
    "/locations/kannur",
    "/locations/kasaragod",
    "/locations/kollam",
    "/locations/kottayam",
    "/locations/malappuram",
    "/locations/palakkad",
    "/locations/pathanamthitta",
    "/locations/thiruvananthapuram",
    "/locations/thrissur",
    "/locations/trivandrum",
    "/python-developer-malappuram",
    "/python-developer-thiruvananthapuram",
    "/python-developer-thrissur",
    "/react-developer-kannur",
    "/react-developer-kottayam",
    "/react-developer-malappuram",
    "/react-developer-palakkad",
    "/react-developer-thiruvananthapuram",
    "/react-developer-thrissur",
    "/web-developer-malappuram",
    "/web-developer-thiruvananthapuram",
    "/web-developer-thrissur"
];

const nextConfig = {
    reactStrictMode: true,
    // Deliver the small Tailwind styles with the page on high-latency connections.
    experimental: { inlineCss: true },
    devIndicators: false,
    trailingSlash: false,
    images: {
        qualities: [75, 90, 95],
        formats: ["image/avif", "image/webp"],
        minimumCacheTTL: 31536000,
    },
    async headers() {
        return ["/seasons/:path*", "/painted-intros/:path*"].map(source => ({
            source,
            headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
        }));
    },
    async redirects() {
        return [
            // Old domain 301 redirects for Google Search Console migration
            {
                source: "/:path*",
                has: [
                    {
                        type: "host",
                        value: "abisolutions.online",
                    },
                ],
                destination: "https://abisolutions.in/:path*",
                permanent: true,
            },
            {
                source: "/:path*",
                has: [
                    {
                        type: "host",
                        value: "www.abisolutions.online",
                    },
                ],
                destination: "https://abisolutions.in/:path*",
                permanent: true,
            },
            {
                source: "/developer-calicut",
                destination: "/developer-kozhikode",
                permanent: true,
            },
            {
                source: "/developer-ernakulam",
                destination: "/developer-kochi",
                permanent: true,
            },
            {
                source: "/locations/calicut",
                destination: "/locations/kozhikode",
                permanent: true,
            },
            {
                source: "/locations/ernakulam",
                destination: "/locations/kochi",
                permanent: true,
            },
            { source: "/algobiz", destination: "/abi-solutions", permanent: true },
            ...retiredDistrictPaths.map((source) => ({
                source,
                destination: "/services/web-development",
                permanent: true,
            })),
        ];
    },
};

export default nextConfig;
