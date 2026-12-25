import * as T from "three";
import { models, type Models } from "../../components/seasons/characters/models";

const { sin, cos, PI } = Math;
const { smoothstep, lerp } = T.MathUtils;
const brass = "#f8b845", amber = "#cd7217", lacquer = "#ad1027", wine = "#630d22";
const sides = [-1, 1];
const down = new T.Vector3(0, -1, 0);
const ease = (t: number, a: number, b: number) => T.MathUtils.smootherstep(t, a, b);

function sleigh(stage: T.Group, kit: Models) {
    const { group, oval, box, shape, rod, hoop } = kit;
    function trim(parent: T.Group, color: string, width: number, points: number[][]) {
        const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)));
        return shape(parent, new T.TubeGeometry(curve, points.length * 6, width, 8), color, 0, 0, 0);
    }
    box(stage, wine, 0, .437, -.37, 1.18, .186, 2.68);
    box(stage, "#450c19", 0, .828, -.146, 1.05, .33, .703);
    box(stage, wine, 0, 1.08, -.376, 1.11, 1.08, .18).rotation.x = -.136;
    box(stage, lacquer, 0, .844, .972, 1.15, .746, .154).rotation.x = .229;
    rod(stage, brass, [-.61, 1.203, 1.058], [.61, 1.203, 1.058], .038);
    box(stage, wine, 0, .902, -1.718, 1.13, .924, .107).rotation.x = -.165;
    const lip = [[-1.995, 1.577], [-1.65, 1.475], [-1.33, 1.226], [-.78, 1.167],
        [-.448, 1.274], [-.186, 1.15], [.327, .83], [.706, .918], [1.061, 1.242], [1.174, 1.265]];
    const hull = [...lip, [1.064, .643], [.718, .382], [-1.542, .382], [-1.819, .665]];
    const profile = new T.Shape(new T.SplineCurve(hull.map(([z, y]) => new T.Vector2(z, y))).getPoints(86));
    const panel = new T.ExtrudeGeometry(profile, {depth:.066, bevelThickness:.017, bevelSize:.018, bevelSegments:3});
    for (const s of sides) {
        const side = group(stage, s * .581);
        shape(side, panel, lacquer, .033, 0, 0).rotation.y = -PI / 2;
        trim(side, brass, .047, lip.map(([z, y]) => [0, y, z]));
        trim(side, brass, .019, hull.map(([z,y]) => [s*.054,y-.087,z]));
        trim(side, brass, .035, [[0,.384,-1.588],[0,.35,-.387],[0,.37,.623],[0,.542,1.011]]);
        // Shaped runner with a rolled toe, two arched supports and a leather footboard.
        const ski = group(side, -s*.095);
        trim(ski, brass, .042, [[0,.24,-2.161],[0,.082,-1.895],[0,.035,-1.158],[0,.035,.774],
            [0,.126,1.337],[0,.503,1.658],[0,.787,1.544],[0,.748,1.309],[0,.585,1.354],[0,.611,1.464]]);
        for (const z of [-1.197, .511]) {
            trim(ski, amber, .049, [[0,.037,z-.289],[0,.15,z-.112],[0,.379,z]]);
            trim(ski, brass, .028, [[0,.049,z+.121],[0,.231,z+.142],[0,.364,z+.294]]);
        }
        const inlay = group(side, s*.062, .807, -.762);
        oval(inlay, amber, 0, 0, 0, .046,.248,.248);
        oval(inlay, wine, .02*s, 0, 0, .042,.216,.216);
        for(let i=0;i<6;i++){
            const ray = group(inlay, s*.064);
            ray.rotation.x = i*PI/3;
            rod(ray, brass, [0,0,0],[0,.181,0],.012);
            for (const k of sides) rod(ray, brass, [0,.099,0],[0,.14,.042*k],.008);
        }
        for(const k of sides) {
            trim(inlay, brass, .016, [[0,0,.23*k],[0,-.105,.406*k],[0,.052,.668*k],
                [0,.114,.55*k],[0,.034,.539*k]]);
            for(let i=0;i<3;i++) oval(inlay, brass, 0,-.157-i*.029, (.52+.08*i)*k, .029-i*.006);
        }
        // Warm glass, cage and brass caps. No scene lights are attached.
        const lamp = group(side,0,1.346,1.055);
        oval(lamp,"!#ffedaa",0,0,0,.078,.104,.078);
        for (const k of sides) {
            oval(lamp, brass, 0, k*.095, 0,.098,.053,.098);
            rod(lamp, amber,[k*.074,-.08,0],[k*.074,.08,0],.011);
        }
        hoop(lamp, brass, 0,.166,0,.039,.012).rotation.x=0;
    }
    // Pack the stern from the floor upwards, with contrasting ribbons and tied loops.
    function present(x:number, y:number, z:number, size:number, twist:number, color:string, satin:string) {
        const gift = group(stage,x,y,z);
        gift.scale.setScalar(size);
        gift.rotation.y = twist;
        box(gift,color,0,.41,0,1,.82,1);
        box(gift,color,0,.768,0,1.035,.174,1.035);
        box(gift,satin,0,.43,0,1.045,.873,.14);
        box(gift,satin,0,.43,0,.139,.873,1.045);
        for(const s of sides){
            const loop = hoop(gift,satin,.149*s,.95,0,.116,.024);
            loop.rotation.set(0,-.77,s*.37,"YXZ");
            loop.scale.x = 1.47;
        }
        oval(gift,satin,0,.899,0,.078);
    }
    for(const s of sides) {
        present(s*.265,.51,-.922,.64,.1*s,"#13465b",brass);
        present(s*.297,.926,-1.385,.59,.077*s,"#ae1e35","#ffdf82");
        present(s*.331,1.127,-.836,.585,-.14*s,s<0?"#028467":"#e66325","#ffd271");
    }
    present(.086,1.461,-1.406,.631,.37,"#0e766d","#ffe5a5");
    present(-.245,1.687,-.861,.392,-.189,"#d62436",brass);
}

function driver(model: T.Group, kit:Models) {
    const part = (name:string) => model.getObjectByName(name)!;
    const hips = part("Hips"), chest = part("Chest"), head = part("Head") as T.Mesh;
    const eyes = part("Eyes"), tassel = part("Tassel");
    if (tassel) head.attach(tassel);
    head.attach(eyes);
    chest.attach(head);
    hips.attach(chest);
    const axes = sides.map((s) => {
        const suffix = s < 0 ? "L" : "R";
        const thigh = part("Thigh"+suffix), shin = part("Shin"+suffix), foot = part("Foot"+suffix);
        foot.position.set(.172*s,.56,.535);
        shin.position.set(.163*s,1.007,.478);
        thigh.position.set(.139*s,1.093,0);
        thigh.quaternion.setFromUnitVectors(down, shin.position.clone().sub(thigh.position).normalize());
        shin.quaternion.setFromUnitVectors(down, foot.position.clone().sub(shin.position).normalize());
        foot.rotation.y = .17*s;
        const arm=part("Arm"+suffix), fore=part("Forearm"+suffix), wrist=part("Hand"+suffix);
        for (const segment of [arm,fore,wrist]) chest.attach(segment);
        const grip = kit.group(wrist,0,-.079,.017);
        kit.oval(fore,"#b31325",0,0,0,.094,.093,.095);
        return {s,arm,fore,wrist,grip};
    });
    // Only this performance deforms the jaw. Keep the shared GLB pristine.
    head.geometry = head.geometry.clone();
    const vertex = head.geometry.attributes.position;
    const jaw: {i:number; p:T.Vector3; weight:number; curl:number}[] = [];
    for(let i=0;i<vertex.count;i++) {
        const p = new T.Vector3().fromBufferAttribute(vertex,i);
        const weight = (1-smoothstep(p.y,.053,.084)) * smoothstep(p.z,.05,.124);
        if(weight) jaw.push({i,p,weight,curl:1-smoothstep(p.y,-.235,-.022)});
    }
    const mouth = kit.oval(head, "#60141e", 0,.073,.141,.037,.002,.009);
    const lip = kit.oval(head, "#cb7372", 0,.067,.141,.032,.004,.009);
    const reach = new T.Vector3();
    function pose(t:number, wave:number, turn:number) {
        const laugh = ease(t,.78,.953)*(1-ease(t,2.13,2.35));
        const syllable = laugh * (.53+.46*cos(12.57*(t-1.04)))+
            ease(t,2.61,2.729)*(1-ease(t,4.72,4.97))*(.49+.406*sin(13.32*t-.27)+.085*sin(25*t));
        hips.position.y=1.092+.012*sin(t*6.25);
        chest.rotation.set(-.054+.028*sin(7.13*t)+.026*syllable,-.12-.27*wave,.032*sin(4.43*t));
        head.rotation.set(.005+.053*sin(6.94*t)+.054*syllable, -.41*wave-.21*turn,.053*sin(5.2*t)-.038*wave);
        if(tassel) tassel.rotation.set(.14*sin(8.1*t),-.15,.083*sin(7.42*t));
        eyes.scale.y=1-.94*(Math.exp(-(((t-2.38)/.044)**2))+Math.exp(-(((t-4.326)/.042)**2)));
        mouth.position.y=.074-.009*syllable;
        mouth.scale.y=.0017+.014*syllable;
        lip.position.y=.067-.021*syllable;
        for(const {i,p,weight,curl} of jaw){
            vertex.setXYZ(i,p.x+.012*curl*sin(7*t),p.y-.022*weight*syllable,p.z+.017*curl*sin(8*t-.6));
        }
        vertex.needsUpdate=true;
        for (const {s, arm,fore,wrist} of axes) {
            const lift = s < 0 ? wave : 0;
            const beat = sin(10.8*t);
            // Lift the left elbow first, then follow through with the palm.
            reach.set(s*(.103+lift*.156),-.316+.168*lift,.136+.04*lift).normalize();
            arm.quaternion.setFromUnitVectors(down,reach);
            fore.position.copy(arm.position).addScaledVector(reach,.355);
            const angle=lerp(1.45,2.969,lift);
            reach.set(s*(.27*lift*beat-.131*(1-lift)),-cos(angle),sin(angle)).normalize();
            fore.quaternion.setFromUnitVectors(down,reach);
            wrist.position.copy(fore.position).addScaledVector(reach,.3);
            wrist.rotation.set(-angle,-s*1.38*lift,-.46*lift*sin(10.8*t-.56),"ZXY");
        }
    }
    return {pose, grip:axes[1].grip};
}

function runner(body:T.Group, phase:number) {
    const joint=(name:string)=>body.getObjectByName(name)!;
    const neck=joint("Neck"), head=joint("Head"), tail=joint("Tail");
    const legs = ["L","R"].map((side)=>({
        fore:joint("Front"+side), rear:joint("Hind"+side), knee:joint("LowerFront"+side),
        hock:joint("LowerHind"+side), ear:joint("Ear"+side),
    }));
    return (time:number)=>{
        const cycle=8.31*time+phase;
        body.position.y=.079*sin(cycle-.71)+.03*sin(cycle*2);
        body.rotation.x=-.094+.074*cos(cycle);
        neck.rotation.x=.087*sin(cycle+.83);
        head.rotation.x=-.074*sin(cycle+1.71);
        tail.rotation.set(.234+.132*cos(cycle),.124*sin(cycle*.59),-.087);
        legs.forEach(({fore,rear,knee,hock,ear},i)=>{
            const gait=cycle+i*1.26;
            fore.rotation.x=-.29+.61*sin(gait);
            knee.rotation.x=.116+.938*(.5+.5*cos(gait+.46));
            rear.rotation.x=.371+.771*sin(gait-2.49);
            hock.rotation.x=-.123-.741*(.5+.5*cos(gait-1.73));
            ear.rotation.y=.177*sin(gait*.724);
        });
    };
}

// A sagging leather line follows both anchors as the team rises and falls.
function rein(stage:T.Group, from:T.Object3D, to:T.Object3D, kit:Models) {
    const a=new T.Vector3(), b=new T.Vector3(), p=new T.Vector3(), q=new T.Vector3(), axis=new T.Vector3();
    const bars = Array.from({length:12},()=>kit.drum(stage,"#9b4926",0,0,0,.012,1));
    return (t:number)=>{
        stage.worldToLocal(from.getWorldPosition(a));
        stage.worldToLocal(to.getWorldPosition(b));
        p.copy(a);
        bars.forEach((bar,i)=>{
            const u=(i+1)/bars.length;
            q.lerpVectors(a,b,u);
            q.y-=u*(1-u)*(.49+.136*sin(8.31*t+3*u));
            bar.position.lerpVectors(p,q,.5);
            bar.scale.y=p.distanceTo(q)+.003;
            bar.quaternion.setFromUnitVectors(down,axis.subVectors(q,p).normalize());
            p.copy(q);
        });
    };
}

export function flight(stage:T.Group, santa:T.Group, deer:T.Group, horse:T.Group): (seconds:number)=>void {
    const kit=models();
    const team=kit.group(stage);
    const coach=kit.group(team);
    kit.group(coach,0,.18,-2.13).name="Wake";
    sleigh(coach,kit);
    const model = santa.clone();
    coach.add(model);
    const driverSeat=driver(model,kit);
    const pilot=horse.clone();
    team.add(pilot);
    pilot.position.z=5.204;
    const gallop=[runner(pilot,.31)];
    const lines: ReturnType<typeof rein>[]=[];
    for(const s of sides){
        const stag=deer.clone();
        team.add(stag);
        stag.position.set(s*.52,0,3.141+s*.386);
        gallop.push(runner(stag,s*1.981));
        const ring=kit.group(stag.getObjectByName("Neck")!,s*.16,.185,.099);
        const bit=kit.group(pilot.getObjectByName("Body")!,s*.328,1.024,-.096);
        lines.push(rein(team,driverSeat.grip,ring,kit),rein(team,ring,bit,kit));
    }
    return (t:number)=>{
        const close = ease(t,1.56,3.212);
        const greet = ease(t,2.19,2.89)*(1-ease(t,4.496,5.132));
        const exit = ease(t,4.612,5.64);
        const approach = ease(t,-.435,2.08);
        const yaw = 1.302-.484*close+.493*exit;
        const scale = .318+.699*approach+4.089*close+.235*exit;
        team.scale.setScalar(scale);
        team.rotation.set(-.081*cos(t*3.5)*(1-close)-.102*exit, yaw, .081*sin(t*3.2)*(1-close)+.031*sin(4*t)*close, "YXZ");
        const x = -6.84+5.13*approach+1.8*close+17.54*exit;
        const y = .527*cos(2.63*t)*(1-close) + .082*sin(4.14*t)*close + 1.56*exit;
        team.position.set(x,y,0);
        coach.rotation.z=-.034*sin(5.91*t);
        driverSeat.pose(t,greet,close);
        // Orbit and push in about Santa's face, keeping the hat and waving hand in frame.
        const focus = new T.Vector3(0,1.051+.917*ease(t,1.42,2.883),0).applyQuaternion(team.quaternion).multiplyScalar(scale);
        team.position.sub(focus);
        gallop.forEach((move)=>move(t));
        lines.forEach((move)=>move(t));
    };
}
