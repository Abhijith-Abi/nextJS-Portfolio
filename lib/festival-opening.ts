import { festivalIds, festivalsOn, istOffsetMs } from "./festivals";

export const studioMedia = "(max-width: 767px), (max-resolution: 1dppx)";

// Resolve the first paint from the same main days as the hydrated app.
// Only the build year and next year need a cover in the cached HTML.
export function openingScript(year: number) {
    const start = Date.UTC(year, 0, 1) - istOffsetMs;
    const end = Date.UTC(year + 2, 0, 1) - istOffsetMs;
    const day = 86_400_000;
    const slots: string[] = [];
    for (let time = start; time < end; time += day) {
        slots.push(festivalsOn(new Date(time)).map(id => festivalIds.indexOf(id)).join("/"));
    }

    return `(function(){try{
        const elapsed=Date.now()-${start}, slot="${slots.join(",")}".split(",")[Math.floor(elapsed/${day})];
        if(slot==="" && location.pathname==="/"){
            const link=document.createElement("link");
            link.rel="preload"; link.as="image"; link.fetchPriority="high";
            link.href=matchMedia("${studioMedia}").matches?"/seasons/compact/studio.webp":"/seasons/studio.webp";
            document.head.append(link);
        }
        if(!slot||location.pathname.startsWith("/msg")||document.hidden||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
        const ids=slot.split("/"), id=${JSON.stringify(festivalIds)}[ids[Math.floor((elapsed%${day})*ids.length/${day})]];
        if(localStorage.getItem("festivals-off")==="1"||localStorage.getItem("festivals-paused")==="1"
            ||document.cookie.split("; ").includes("festival-intro="+id)||Number(sessionStorage.getItem("festival-intro-"+id))>Date.now())return;
        const root=document.documentElement;
        root.style.setProperty("--intro-cover","url(/painted-intros/"+id+".webp)");
        root.setAttribute("data-intro-pending","");
        setTimeout(()=>root.removeAttribute("data-intro-pending"),2400);
    }catch{}})()`;
}
