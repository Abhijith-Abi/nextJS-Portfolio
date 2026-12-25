/** Background plates for the offline renderer. All measurements in 1600 × 900 design space. */
type Brush = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const tau = Math.PI * 2;
const { sin, cos, floor, abs, pow } = Math;

export function landscape(id: string, story: string, night: boolean, width: number, height: number) {
    const snow = id === "christmas";
    const islamic = ["moon", "supper"].includes(story) || id === "kodikuthu";
    const church = ["good-friday", "palm-sunday", "st-george", "pentecost", "ettunombu", "arthunkal",
        "athirampuzha", "malayattoor", "puthupally", "parumala", "easter"].includes(id);
    const quiet = ["vigil", "remembrance"].includes(story);
    const race = story === "race" || story === "boatTemple";
    const temple = !church && !islamic && (["dance", "vigil", "drums", "candles", "chariot", "procession",
        "flute", "boatTemple"].includes(story) || ["navaratri", "vijayadashami", "attukal-pongala",
        "diwali", "ganesh-chaturthi"].includes(id));
    const petal = ["kani", "carpet", "hare", "garden", "colors", "flute"].includes(story);
    const dawn = ["kani", "garden", "flag", "hare", "hearth", "race", "books"].includes(story);
    let state = 7919;
    for (const letter of id) state = Math.imul(state ^ letter.charCodeAt(0), 16777619);
    const random = () => ((state = Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
    const plate = document.createElement("canvas");
    plate.width = width;
    plate.height = height;
    const ctx = plate.getContext("2d", { alpha: false })!;
    ctx.scale(width / 1600, height / 900);

    function ramp(gradient: CanvasGradient, colors: string[]) {
        colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
        return gradient;
    }
    function wash(top: number, bottom: number, ...colors: string[]) {
        return ramp(ctx.createLinearGradient(0, top, 0, bottom), colors);
    }
    function rect(c: Paint, x: number, y: number, w: number, h: number) {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
    }
    function orb(c: Paint, x: number, y: number, r: number, ry = r) {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.ellipse(x, y, r, ry, 0, 0, tau);
        ctx.fill();
    }
    function glow(x: number, y: number, radius: number, color: string) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
        g.addColorStop(0, color);
        g.addColorStop(1, color.slice(0, 7) + "00");
        rect(g, x - radius, y - radius, 2 * radius, 2 * radius);
    }
    function path(c: Paint, thickness: number, ...xy: number[]) {
        ctx.beginPath();
        ctx.moveTo(xy[0], xy[1]);
        for (let i = 2; i < xy.length; i += 2) ctx.lineTo(xy[i], xy[i + 1]);
        if (thickness) {
            ctx.strokeStyle = c;
            ctx.lineWidth = thickness;
            ctx.stroke();
        } else {
            ctx.fillStyle = c;
            ctx.fill();
        }
    }
    function local(x: number, y: number, scale: number, draw: () => void) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        draw();
        ctx.restore();
    }

    // Bilinear value noise. Low frequencies shape the clouds and mountain
    // ridges, higher frequencies resolve sea ice, lunar maria and cracks.
    const grid = Float32Array.from({ length: 65536 }, random);
    function noise(x: number, y: number) {
        const i = floor(x), j = floor(y);
        const f = x - i, g = y - j;
        const a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g);
        const k = (i + 256 * j) & 65535;
        return (grid[k] * (1 - a) + grid[(k + 1) & 65535] * a) * (1 - b) +
            (grid[(k + 256) & 65535] * (1 - a) + grid[(k + 257) & 65535] * a) * b;
    }
    function fbm(x: number, y: number) {
        return .49 * noise(x, y) + .25 * noise(x * 2.2, y * 2) + .15 * noise(y * 4, x * 4)
            + .075 * noise(x * 9, y * 8) + .035 * noise(y * 19, x * 18);
    }

    const sky = snow ? ["#020827", "#102462", "#2363ae", "#a2dafa"] :
        quiet ? ["#0c152b", "#33486b", "#8f8491", "#f7be92"] :
        islamic ? ["#060b25", "#123f60", "#368093", "#ffb975"] :
        night ? ["#080924", "#222051", "#8a4167", "#ed9963"] :
        dawn ? ["#124e73", "#53a3b2", "#f9d99d", "#ffaf6b"] :
            ["#211a44", "#793a59", "#e67052", "#ffca70"];
    rect(wash(0, 565, ...sky), 0, 0, 1600, 900);
    const sunX = snow ? 1260 : random() < .5 ? 374 : 1226;
    const sunY = snow ? 181 : night ? 162 : dawn ? 360 : 397;
    const sunR = snow ? 76 : night ? 50 : 79;
    const white = "#fffbd3";
    const gold = "#ffb847";
    const moon = night || islamic;
    const stars = Array.from({ length: night ? 780 : 0 }, () => ({
        x: random() * 1600, y: random() * 461, r: .34 + pow(random(), 5) * 1.63, t: random() * tau,
    }));
    for (const { x, y, r } of stars) {
        orb("#dcf6ffbb", x, y, r * .67);
        if (r > 1.8) glow(x, y, 7, "#b1e1ff66");
    }
    if (snow) {
        path("#8ed6ff4a", 1, 85, 185, 136, 138, 197, 155, 270, 102, 334, 129, 386, 73);
        for (const [x,y] of [[85,185],[136,138],[197,155],[270,102],[334,129],[386,73]]) {
            glow(x,y,15,"#9fdaffaa");
            orb("#f3ffff",x,y,1.9);
        }
        // Translucent auroral curtains follow sinuous magnetic field lines.
        ctx.globalCompositeOperation = "screen";
        for (let i = 0; i < 2; i++) {
            for (let x = -20; x < 1340; x += 2) {
                const y = 115 + 88 * i + 74 * cos(x * .005 + i * .64) + 18 * sin(.013 * x);
                const fade = sin(Math.PI * (x+20) / 1360);
                ctx.globalAlpha = (.14 + noise(.012 * x, i) * .38 + random() * .08) * fade;
                path(wash(y - 185, y + 14, "#4826ee00", "#48dac277", "#36f7ca00"), 0,
                    x-68, y-185, x-65, y-185, x+3,y+14,x,y+14);
            }
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
    }
    glow(sunX, sunY, moon ? 337 : 535, moon ? "#93d7ff80" : "#fff4c4eb");
    glow(sunX, sunY, sunR * 1.67, moon ? "#ccf6ffdf" : "#fffad9f0");
    if (islamic) {
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR, 0, tau);
        ctx.save();
        ctx.clip();
        ctx.beginPath();
        ctx.arc(sunX+20, sunY-16, sunR-3, 0, tau);
        ctx.rect(sunX-sunR,sunY-sunR,sunR*2,sunR*2);
        ctx.fillStyle = white;
        ctx.fill("evenodd");
        ctx.restore();
    } else {
        orb(moon ? "#edfcff" : "#ffffe2", sunX, sunY, sunR);
        if (moon) {
            ctx.save();
            ctx.clip();
            for (let x=-sunR; x<sunR; x+=1.5) {
                for (let y=-sunR; y<sunR; y+=1.5) {
                    const n = fbm(x*.055, y*.067);
                    ctx.globalAlpha = Math.max(0, n-.365);
                    rect("#6e94bc",sunX+x, sunY+y, 1.7,1.7);
                }
            }
            ctx.globalAlpha = 1;
            for (let i=0; i<65; i++) {
                const x=sunX+sunR*(random()*2-1), y=sunY+sunR*(random()*2-1), r=pow(random(),3)*8+.4;
                orb("#789dce41",x,y,r);
                orb("#fffdfb70",x+.5,y+1,r*.85);
            }
            ctx.restore();
        }
    }

    // A small noise field stretched horizontally gives clouds soft edges
    // without an expensive canvas blur in every animation frame.
    const haze = document.createElement("canvas");
    haze.width = 640;
    haze.height = 220;
    const hc = haze.getContext("2d")!;
    const pixels = hc.createImageData(640, 220);
    const cloudRgb = moon ? [165, 201, 245] : [255, 219, 186];
    for (let y=0,k=0;y<220;y++) {
        for (let x=0;x<640;x++,k+=4) {
            const n = fbm(x/103, y/12 + 3*noise(x/204,y/80));
            const density = Math.max(0, n - .47) * Math.min(1,y/146);
            for (let q=0; q<3;q++) pixels.data[k+q] = cloudRgb[q];
            pixels.data[k+3] = density * (moon ? 172 : 459);
        }
    }
    hc.putImageData(pixels,0,0);
    ctx.drawImage(haze,0,0,1600,550);

    const ridge = snow ? ["#487bb2","#25508b","#16396b","#0d2249"] :
        moon ? ["#604967","#393656","#222540","#131933"] :
        dawn ? ["#ac916a","#678376","#345c58","#183c40"] :
        ["#c57558","#954956","#572d4b","#331e37"];
    function pine(x: number, y: number, h: number, c: string, lit = false) {
        rect(c,x-h*.017,y-h*.96,h*.034,h*.97);
        for (let i=0;i<15;i++) {
            const t = i/15, w=h*(.016+.156*t), top=y-h*(1-t*.85);
            for (const s of [-1,1]) {
                const edge=x+s*w*(.78+random()*.45);
                const low=top+h*(.092+t*.112);
                path(c,0,x,top,edge,low,edge-.038*h*s,low-.004*h,x,low-h*.041);
                if (lit) path("#a6d3ffaa",0,x,top,edge,low,edge-.04*h*s,low-.029*h,x,top+.024*h);
            }
        }
    }
    for (let i=0;i<4;i++) {
        const peak = snow ? 158 : race ? 60 : 105;
        const land = (x:number) => 484 + i*35 + (fbm(x/185,21*i+.51)-.47)*peak
            - (snow ? Math.max(0, 148-i*35-abs(x-289-i*44)*.41) : 0)
            - (snow ? Math.max(0, 103-i*29-abs(x-1373+i*42)*.56) : 0);
        const c = ridge[i];
        const line = [0,635];
        for (let x=0;x<=1600;x+=2) line.push(x,land(x));
        path(wash(358,607,c,sky[2]+"b0"),0,...line,1600,635);
        for (let x=0;x<1600;x+=3) {
            const y=land(x);
            if (snow && i<2 && y<461) {
                const length=(461-y)*(.12+random()*.23);
                path(land(x+3)>y?"#b0dafa9c":"#6b9cceb6",0,x,y-1,x+4,land(x+4),x-8,y+length);
            }
            if (i>=2) {
                const h=5+random()*(i-1)*15;
                if (snow) path(c,0,x-5,y+4,x,y-h,x+5,y+4);
                else orb(c,x,y,h*.48,h*.69);
            }
        }
        rect(wash(427+i*36,529+i*36,sky[3]+"00",sky[3]+"45"),0,427+i*36,1600,118);
    }

    const dark = snow ? "#081938" : night ? "#141629" : dawn ? "#16373a" : "#29162b";
    const roof = night ? "#0d142e" : "#4d2731";
    function windowLight(x:number, y:number, w:number, h:number) {
        rect(gold,x,y,w,h);
        glow(x+w/2,y+h/2,w*2.1,"#ffd381ba");
        rect(dark,x+w*.45,y,w*.1,h);
        rect(dark,x,y+h*.44,w,h*.105);
    }
    function house(x:number,y:number,s:number) {
        local(x,y,s,()=>{
            rect(dark,-87,-58,191,62);
            rect("#243359",-87,-58,79,62);
            path("#243359",0,-87,-58,-47,-103,-8,-58);
            rect("#19253e",46,-103,13,25);
            rect("#daeefd",44,-107,17,5);
            path(roof,0,-48,-102,66,-102,112,-54,-8,-54);
            path(wash(-104,-51,"#ddf9ff","#7298c3"),0,-93,-49,-52,-110,69,-110,117,-53,-9,-53,-48,-94);
            path("#c3dcff",3,-91,-49,-49,-95,-8,-49);
            windowLight(-69,-43,14,22);
            windowLight(-40,-43,14,22);
            windowLight(-52,-78,10,11);
            for (let i=0;i<4;i++) windowLight(4+i*25,-43,11,18);
            for (let j=0;j<18;j++) {
                const px=-2+j*6.3;
                glow(px,-50,6,"#ffb448b0");
                orb(white,px,-50,1.35);
            }
        });
    }
    function palm(x:number,y:number,h:number,c:string,lean:number) {
        local(x,y,h/280,()=>{
            const tx=lean, ty=-280;
            ctx.fillStyle=c;
            ctx.beginPath();
            ctx.moveTo(-10,0);
            ctx.quadraticCurveTo(lean*.05,-195,tx-4,ty);
            ctx.lineTo(tx+5,ty);
            ctx.quadraticCurveTo(lean*.08,-187,12,0);
            ctx.fill();
            for (let i=0;i<13;i++) {
                const length = 79+random()*72, drop = i*13-49;
                const spread=(i%2?-1:1)*length;
                let lastX=tx, lastY=ty;
                for (let j=1;j<=28;j++) {
                    const t=j/28;
                    const a=tx+t*spread*(.48+.62*sin(i*7+1)**2);
                    const b=ty+t*drop-174*t*(1-t);
                    const frond=(14+random()*31)*sin(t*Math.PI);
                    path(c,0,lastX,lastY,a,b,a+spread*.095,b+frond);
                    path(c,1.7,lastX,lastY,a,b);
                    lastX=a;lastY=b;
                }
            }
            for (let i=0;i<9;i++) orb(c,tx+random()*20-10,ty+random()*15,5,7);
        });
    }
    function towers(x:number,y:number,s:number) {
        local(x,y,s,()=>{
            rect(dark,-122,-59,244,63);
            for (const side of [-1,1]) {
                if (islamic) {
                    const cx=side*99;
                    path(dark,0,cx-11,0,cx-6,-175,cx+6,-175,cx+11,0);
                    for (const top of [-138,-166]) {
                        rect(dark,cx-12,top,24,4);
                        rect(gold,cx-7,top-4,14,2);
                    }
                    orb(dark,cx,-182,9,11);
                    path(dark,2,cx,-202,cx,-186);
                    orb(dark,side*56,-64,31,27);
                }
                if (church) {
                    const cx=side*66;
                    rect(dark,cx-19,-114,38,116);
                    path(dark,0,cx-25,-111,cx,-168,cx+25,-111);
                    windowLight(cx-4,-103,8,22);
                    rect(dark,cx-1,-185,2,24);
                    rect(dark,cx-7,-179,14,2);
                }
            }
            if (islamic) {
                rect(dark,-46,-90,92,49);
                ctx.beginPath();
                ctx.moveTo(-43,-90);
                ctx.bezierCurveTo(-68,-120,-18,-136,0,-158);
                ctx.bezierCurveTo(18,-136,68,-120,43,-90);
                ctx.fillStyle = dark; ctx.fill();
                rect(dark,-1,-180,2,28);
                orb(gold,0,-177,3);
                rect(gold,-43,-93,86,2);
            }
            if (church) {
                path(dark,0,-61,-53,0,-133,61,-53);
                rect(dark,-2,-168,4,39);
                rect(dark,-12,-158,24,4);
                orb(gold,0,-91,9);
                glow(0,-91,28,"#ffc875af");
            }
            if (temple) {
                for (let j=0;j<3;j++) {
                    const w=156-j*42, t=-49-42*j;
                    rect(dark,-w*.63,t-45,w*1.26,48);
                    path(roof,0,-w,t-3,-w*.65,t-23,-w*.48,t-41,w*.48,t-41,w*.65,t-23,w,t-3,w,t,-w,t);
                    path(gold,1.5,-w,t,-w*.71,t-17,-w*.49,t-40,w*.49,t-40,w*.71,t-17,w,t);
                    for (let k=-w+6;k<w;k+=9) {
                        orb(gold,k,t,1.6);
                        glow(k,t,8,"#ff8c3299");
                    }
                }
                for (let k=-2;k<=2;k++) {
                    rect(dark,k*15-1,-184,2,14);
                    orb(dark,k*15,-185,3,6);
                }
            }
            for (let i=-5;i<=5;i++) {
                const a=i*18, h=i ? 19 : 32;
                orb(gold,a,-h-6,4,7);
                rect(gold,a-4,-h-6,8,h);
                glow(a,-h,15,"#ff9f4a92");
            }
        });
    }

    rect(ridge[3],0,609,1600,108);
    for (let i=0;i<200;i++) {
        const x=random()*1600, y=606-random()*19;
        if (snow) pine(x,y+7,22+random()*39,ridge[3]);
        else orb(ridge[3],x,y,8+random()*29,8+random()*17);
        if (random()<.43) {
            glow(x,y,8,"#ffc7808c");
            rect(gold,x,y,2,2);
        }
    }
    if (snow) {
        rect(wash(589,746,"#517db6","#afcde1"),0,589,1600,181);
        for (let i=0;i<13;i++) house(3+i*133,601+random()*22,.28+random()*.34);
        for (const [x,y,s] of [[279,664,.93],[420,642,.73],[1247,647,.77],[1388,667,1.06]]) {
            house(x,y,s);
            glow(x,y-6,129,"#ff9f5a45");
        }
        for (let i=0;i<24;i++) {
            const x=random()*1600;
            pine(x,698-random()*30,68+Math.abs(x-800)*.15*random(),"#163664",true);
        }
        for (let i=0;i<11;i++) {
            const x=-170+i*172;
            orb(wash(636,719,"#92badc","#316197"),x,725+random()*32,310,65+random()*49);
        }
        for (const x of [-9,54,175,1522,1604,1439]) {
            const h= (x===175 || x===1439) ? 250 : 344+random()*190;
            pine(x,738,h,dark,true);
            for (let i=0;i<35;i++) {
                const t=random()*.79+.105;
                const a=x+sin(t*43)*t*h*.13, b=738-h*(.92-t);
                glow(a,b,8,"#ffcb6699");
                orb(white,a,b,1.4);
            }
        }
    } else {
        for (let i=0;i<31;i++) {
            const x=random()*1600;
            palm(x,612,29+random()*67, ridge[3],random()*113-54);
        }
        if (temple || islamic || church) towers(sunX<800?1281:309,609,1.35);
        else if (id==="onam" || story==="garden" || story==="hearth") {
            local(sunX<800?1299:296,606,.95,()=>{
                rect("#512e31",-113,-70,226,70);
                path(roof,0,-148,-66,-83,-124,55,-124,142,-66);
                for(let i=-5;i<=5;i++) windowLight(i*17,-54,8,34);
            });
        }
        rect(wash(606,741, ridge[2],sky[2],ridge[3]),0,606,1600,142);
        for (let i=0;i<3100;i++) {
            const x=random()*1600,y=607+random()*140;
            const reflection=abs(x-sunX)<random()*(32+(y-606)*1.39);
            rect(reflection ? "#ffea9e72" : random()<.5?"#fff3b726":"#090b261f",x,y,2+random()*28,.5+random()*1.4);
        }
        if (race) {
            for (const [x,y,s] of [[298,676,.95],[1290,652,.58]]) {
                local(x,y,s,()=>{
                    path(dark,0,-140,-22,-100,-10,120,-10,153,-42,148,-13,121,-1,-98,0);
                    for(let i=-10;i<=11;i++) path(dark,2,i*9,-17,i*9-9,5);
                    path(dark,2,125,-17,126,-58);
                    path("#d0481e",0,125,-57,101,-52,125,-45);
                });
            }
        }
        for (const [x,h,lean] of [[-32,416,146],[34,301,98],[1587,403,-107],[1651,576,-158]]) {
            palm(x,715,h,dark,lean);
        }
        for(let i=0;i<950;i++) {
            const x=random()*1600, y=707+random()*44;
            const h=(18+71*pow(abs(x-800)/800,7))*random();
            path(dark,0,x-3,y,x+(random()-.5)*h,y-h,x+3,y);
        }
    }

    // A wide pool of reflected skylight keeps the feet grounded.
    rect(wash(687,900, snow ? "#b0d0ed" : "#99604d", snow ? "#6188b7" : "#533540", dark),0,710,1600,198);
    orb(wash(669,774,snow?"#d1eaff":"#bb7956",snow?"#688ebd":"#764439"),810,731,1133,49);
    rect(wash(707,813,"#15122b00",snow?"#5274a6":"#493040"),0,707,1600,106);
    rect(wash(808,900,snow?"#5274a6":"#493040",dark),0,809,1600,92);
    glow(800,744,546,snow?"#aadcff5c":"#ffbc6a4e");
    for (let i=0;i<2500;i++) {
        const y = 709 + random()*192;
        rect(random()<.6?"#fff4c02e":"#0a12331c", random()*1600,y,random()*(snow ? 4:17),.9);
    }
    if (id==="vishu" || id==="onam" || story==="colors") {
        const colors = story==="colors" ? ["#f45072","#eeab3b","#ed77c8"] : ["#ffb818","#f58b0a","#fff681"];
        for (const side of [-1,1]) {
            for (let i=0;i<36;i++) {
                const x = 800+side*(800-random()*479);
                const h=(abs(x-800)-316)*(.1+random()*.67);
                path("#423623",1,x,0,x+7,h);
                for(let j=0;j<h;j+=4) {
                    const a = x+j*.034+(random()-.5)*21;
                    orb(colors[floor(random()*3)],a,j,2+random()*5,3+random()*5);
                }
            }
        }
    }
    if (islamic || id==="diwali" || story==="candles") {
        for (const [x,y,s] of [[121,199,1],[227,119,.65],[1497,147,.86],[1419,79,.51]]) {
            local(x,y,s,()=>{
                rect(dark,-1,-330,2,299);
                path(dark,0,-27,-28,0,-63,27,-28,19,26,0,57,-19,26);
                for (let k=-1;k<=1;k++) rect(white,k*13-5,-24,10,46);
                glow(0,0,99,"#ff963ee3");
                orb(white,0,7,6,12);
                orb(gold,0,61,3,7);
            });
        }
    }

    const drift = Array.from({length:snow ? 311 : quiet ? 16 : 96},() => {
        const scale=.3+pow(random(),2)*1.9;
        return {x:random()*1700,y:random()*1020,scale,phase:random()*tau,rate:.67+random()};
    });
    const highlights = stars.filter(p=>p.r>1.1 && p.y<323 && Math.hypot(p.x-sunX,p.y-sunY)>sunR+1);
    return (out: Brush, seconds: number) => {
        out.save();
        out.drawImage(plate,0,0,width,height);
        out.scale(width/1600,height/900);
        for (const {x,y,t,r} of highlights) {
            const strength = pow(.5+.5*cos(t+seconds*2.8),4);
            out.globalAlpha = strength*.87;
            out.fillStyle = "#e2f8ff";
            out.fillRect(x-.5,y-r*3,1,r*6);
            out.fillRect(x-r*2,y-.5,r*4,1);
        }
        for (const {x,y,scale,phase,rate} of drift) {
            const t = seconds*rate;
            const sx=(x+50+seconds*19*scale+sin(t+phase)*17)%1700-50;
            const sy=(1020+y+seconds*(snow||petal ? 36:-19)*scale+5*cos(t+phase))%1020-60;
            out.globalAlpha = (.52+.27*sin(phase+t))*(quiet?.4:1);
            out.fillStyle=snow ? "#ebfaff":petal ? "#ffce55":white;
            out.beginPath();
            out.ellipse(sx,sy,scale*(petal?3.1:1.9),scale*(petal?.42+abs(cos(t+phase)):1.8),t+phase,0,tau);
            out.fill();
        }
        out.restore();
    };
}
