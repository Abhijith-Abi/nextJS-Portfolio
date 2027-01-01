import Script from "next/script";

/**
 * Google Analytics (gtag.js) queued after hydration and loaded when idle with an explicit
 * `async` attribute so it never blocks rendering.
 */
export function GoogleAnalytics({ gaId }: { gaId: string }) {
    return (
        <>
            <Script
                id="ga-loader"
                src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
                strategy="lazyOnload"
                async
            />
            <Script id="ga-init" strategy="afterInteractive">
                {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');
                // Measure contact intent without attaching names, draft text, or destinations.
                document.addEventListener('click',function(event){
                    const link=event.target.closest?.('a[href]');
                    if(!link)return;
                    const method=link.hostname==='wa.me'?'whatsapp':link.protocol==='tel:'?'phone':
                        link.protocol==='mailto:'?'email':link.origin===location.origin&&
                        (link.pathname==='/contact'||link.hash==='#contact')?'contact_form':null;
                    if(method)gtag('event','contact_click',{method});
                });`}
            </Script>
        </>
    );
}
