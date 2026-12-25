import { festivalIds, getFestival, istOffsetMs } from "./festivals";

// Static pages cannot know the visitor's local time or cookies. Give the head
// just a half-day lookup for the current build year and the next one. Outside
// the lookup the hydrated calendar still works, without the pre-paint cover.
export function openingScript(year: number) {
    const start = Date.UTC(year, 0, 1) - istOffsetMs;
    const end = Date.UTC(year + 2, 0, 1) - istOffsetMs;
    const step = 12 * 60 * 60_000;
    const slots: string[] = [];
    for (let time = start; time < end; time += step) {
        const id = getFestival(new Date(time));
        slots.push(id ? String(festivalIds.indexOf(id)) : "");
    }

    return `(function(){try{
        const now=Date.now(), slot="${slots.join(",")}".split(",")[Math.floor((now-${start})/${step})];
        if(!slot||location.pathname.startsWith("/msg")||document.hidden||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
        const id=${JSON.stringify(festivalIds)}[slot], d=new Date(now+${istOffsetMs});
        if(id==="new-year"&&d.getUTCMonth()===11&&(d.getUTCHours()!==23||d.getUTCMinutes()!==59))return;
        if(localStorage.getItem("festivals-off")==="1"||localStorage.getItem("festivals-paused")==="1"
            ||document.cookie.split("; ").includes("festival-intro="+id)||Number(sessionStorage.getItem("festival-intro-"+id))>now)return;
        const root=document.documentElement;
        root.style.setProperty("--intro-cover","url(/intros/"+id+".webp)");
        root.setAttribute("data-intro-pending","");
        setTimeout(()=>root.removeAttribute("data-intro-pending"),2400);
    }catch{}})()`;
}
