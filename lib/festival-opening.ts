import { festivalIds, festivalsOn, istOffsetMs } from "./festivals";
import { scenes } from "../components/seasons/themes";
import { studioMedia, compactMedia, wideMedia } from "./hero-media";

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
        if(location.pathname!=="/" || slot===undefined)return;
        const root=document.documentElement;
        function preload(url){
            const link=document.createElement("link");
            link.rel="preload"; link.as="image"; link.fetchPriority="high"; link.href=url;
            if(url.endsWith(".avif"))link.type="image/avif";
            document.head.append(link);
        }
        const ids=slot?slot.split("/"):[], index=ids[Math.floor((elapsed%${day})*ids.length/${day})];
        const id=${JSON.stringify(festivalIds)}[index];
        let off=false, landscape;
        try {off=localStorage.getItem("festivals-off")==="1"} catch {}
        if(id && !off){
            const art=${JSON.stringify(festivalIds.map(id => scenes[id].art))}[index];
            const folder=matchMedia("${compactMedia}").matches?"compact":matchMedia("${wideMedia}").matches?"wide":"landscapes";
            root.setAttribute("data-festival",id);
            root.setAttribute("data-art",art);
            let intro=!document.hidden&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
            try {
                if(localStorage.getItem("festivals-paused")==="1" || document.cookie.split("; ").includes("festival-intro="+id)
                    || Number(sessionStorage.getItem("festival-intro-"+id))>Date.now())intro=false;
            } catch {}
            // The picture behind the film can wait for hydration. Only preload the visible art.
            landscape="/seasons/"+folder+"/"+art+".avif";
            if(!intro){
                preload(landscape);
                root.style.setProperty("--first-landscape","url("+landscape+")");
                return;
            }
        }else{
            const url=matchMedia("${studioMedia}").matches?"/seasons/compact/studio.avif":"/seasons/studio.avif";
            preload(url);
            root.style.setProperty("--first-portrait","url("+url+")");
            return;
        }
        preload("/painted-intros/"+id+".webp");
        root.style.setProperty("--intro-cover","url(/painted-intros/"+id+".webp)");
        root.setAttribute("data-intro-pending","");
        // Let visitors skip immediately, even while the app is still downloading.
        function release(){
            document.removeEventListener("click",skip);
            document.removeEventListener("keydown",skip);
            if(!root.hasAttribute("data-intro-pending"))return;
            root.removeAttribute("data-intro-pending");
            root.setAttribute("data-intro-skipped",id);
            root.style.setProperty("--first-landscape","url("+landscape+")");
        }
        function skip(event){
            if(event.target?.id!=="skip-cover" && event.key!=="Escape")return;
            if(!root.hasAttribute("data-intro-pending"))return;
            release();
            try { sessionStorage.setItem("festival-intro-"+id,String(Date.now()+7200000)); } catch {}
        }
        setTimeout(release,12000);
        document.addEventListener("click",skip);
        document.addEventListener("keydown",skip);
    }catch{}})()`;
}
