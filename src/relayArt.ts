import type { Preference } from './preferences';

// The lights begin 45 ms before touchdown. The face lands just as the balls split.
export const relayTiming = {
  rate: 1.25, handoff: 600, launch: 45, lower: 180, upper: 450, crown: 610, end: 1240,
};
type Point = [number, number];
type Box = { x:number; y:number; w:number; h:number; cx:number; cy:number };
export type Scene = {
  ctx:CanvasRenderingContext2D; choice:Preference; width:number;
  left:Box; right:Box; pill:Box; face:Box; apex:Box;
};

// The button owns the animated face. Paint the ribbons and sticker behind it.
const inks = {
  original: ['#233d9c', '#3987ff', '#49f8fa', '#ffdb35'],
  edited:   ['#60228c', '#9e47ef', '#ff79b6', '#ffda49'],
  neither:  ['#923329', '#ff7632', '#ffdc37', '#35e8e9'],
};
const turn = 2 * Math.PI;
const ramp = (t:number, a:number, b:number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const out = (t:number) => 1 - (1 - t) ** 3;

export function drawLeap({ctx: c, choice, pill, face, apex, left, right, width}: Scene) {
  const [ink, base, light, accent] = inks[choice];
  const side = choice === 'original' ? 1 : choice === 'edited' ? -1 : 0;
  const u = apex.w / 100;
  const ground = pill.y - 1;
  const xMin = Math.max(0, Math.min(left.x, pill.x) - 4);
  const xMax = Math.min(width, Math.max(right.x + right.w, pill.x + pill.w) + 4);
  const launch = Math.min(115, (ground - apex.cy) / u);

  function star(points:number, radius:number, inner:number, jitter = 0) {
    const p = new Path2D();
    for (let i = 0; i < 2 * points; i++) {
      const a = i * Math.PI / points - Math.PI / 2;
      const r = i % 2 ? inner : radius + jitter * Math.sin(i * 4);
      p.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    p.closePath();
    return p;
  }
  const burst = star(13, 74, 49, 8);
  const twinkle = star(4, 10, 3);
  const candy = star(5, 10, 5.4);
  const halftone = new Path2D();
  for (let y = -70; y < 70; y += 7) for (let x = -70 + (y % 2 ? 3.5 : 0); x < 70; x += 7) {
    const r = Math.hypot(x, y);
    if (r < 38 || r > 74) continue;
    halftone.moveTo(x, y);
    halftone.arc(x, y, (75 - r) * .065, 0, turn);
  }
  const shade = c.createLinearGradient(-20, -54, 26, 62);
  shade.addColorStop(0, light);
  shade.addColorStop(.56, base);
  shade.addColorStop(1, ink);

  function sticker(path:Path2D, fill:string | CanvasGradient, edge:number, border:number) {
    c.lineWidth = border + edge;
    c.strokeStyle = '#fff';
    c.stroke(path);
    c.lineWidth = edge;
    c.strokeStyle = ink;
    c.stroke(path);
    c.fillStyle = fill;
    c.fill(path);
  }

  return (ms:number) => {
    if (ms < 55 || ms >= 579) return;
    c.save();
    c.lineJoin = c.lineCap = 'round';

    // Two tapered ribbons peel off the sides of the springing character.
    const lift = ramp(ms, 55, 340), retract = ramp(ms, 180, 425);
    if (lift > 0 && retract < 1) {
      c.save();
      c.translate(face.cx, ground);
      c.scale(u, u);
      const dx = (apex.cx - face.cx) / u;
      for (const d of [-1, 1]) {
        const a = out(lift), b = retract * retract;
        const x = (t:number) => dx * t + d * (13 + 32 * Math.sin(t * 2.5));
        c.beginPath();
        c.moveTo(x(b), -launch * b);
        c.quadraticCurveTo(x((a + b) / 2) + d * 13, -launch * (a + b) * .5, x(a), -launch * a);
        c.quadraticCurveTo(x((a + b) / 2) - d * 6, -launch * (a + b) * .5, x(b), -launch * b);
        c.globalAlpha = Math.min(1, lift * 8) * (1 - retract);
        c.fillStyle = d === 1 ? light : base;
        c.fill();
        c.lineWidth = 2.4;
        c.strokeStyle = '#fff';
        c.stroke();
      }
      c.restore();
    }

    // A two-colour print, with a white die-cut edge and a halftone screen.
    const enter = ramp(ms, 197, 315), leave = ramp(ms, 433, 579);
    if (enter > 0 && leave < 1) {
      c.save();
      const spring = out(enter) + .08 * Math.sin(enter * Math.PI) - .32 * leave ** 2;
      const k = u * spring * Math.min(1, launch / 80, (Math.min(apex.cx - xMin, xMax - apex.cx) - 4) / (82 * u));
      c.translate(apex.cx, apex.cy);
      c.scale(k, k);
      c.rotate((side || 1) * (.34 * (enter - 1) + (ms - 315) * .0006));
      c.globalAlpha = Math.min(1, enter * 5) * (1 - leave * leave);
      sticker(burst, shade, 5.5, 7);
      c.save();
      c.clip(burst);
      c.fillStyle = '#fff8';
      c.fill(halftone);
      c.restore();
      for (let i = 0; i < 3; i++) {
        const a = [3.39, 5.68, .39][i];
        c.save();
        c.translate(Math.cos(a) * 72, Math.sin(a) * 72);
        c.rotate(-.2 + (ms - 315) * .002);
        const size = [1.26, 1.52, .82][i] * out(ramp(ms, 240 + 28 * i, 342 + 28 * i));
        c.scale(size, size);
        sticker(i === 1 ? candy : twinkle, i ? accent : '#fff', 2.8, 2.4);
        c.restore();
      }
      c.restore();
    }

    c.restore();
  };
}

// Both balls hit the lower and upper bumpers together, then fuse at the crown.
const {launch, lower, upper, crown} = relayTiming;
const colours = {
  original: ['#1439ae', '#1677ff', '#33edff', '#bcfff7'],
  edited:   ['#6613bc', '#a52bff', '#ff67e7', '#ffe0f8'],
  neither:  ['#bd440f', '#ff8820', '#ffda36', '#fff9a0'],
};

const clamp = (x:number) => Math.max(0, Math.min(x, 1));
const mix = (a:number,b:number,t:number) => a + (b-a)*t;

export function drawLights({ctx, choice, left, right, pill, face}: Scene) {
  const [ink, mid, neon, tint] = colours[choice];
  const neutral = choice === 'neither';
  const photo = choice === 'edited' ? right : left;
  const s = Math.max(.65, Math.min(1.1, photo.w / 280));
  const x = neutral ? (left.x + left.w + right.x) / 2 : photo.cx;
  const y = photo.y, floor = y + photo.h;
  const radius = photo.w < 208 ? 17 : 23;
  const split = (right.x - left.x - left.w) / 2;
  // Curve the last stretch inward so the flash clears the labels above the pair.
  const endY = y + (neutral ? 27 : 34)*s;
  const startX = face.cx;
  const startY = pill.y + 3;

  // Equal travel time for every crop. Round the photo corners, or weave
  // two strands through the gap without favouring a photo for No preference.
  function point(sign:number, t:number): Point {
    if (neutral) {
      const p = clamp((t - launch) / (crown - launch));
      const braid = Math.sin(p * Math.PI * 3);
      return [mix(startX,x,clamp(p*5)) + sign * (split + 6*s) * braid, mix(startY, endY, p)];
    }
    const edge = x + sign * (photo.w/2 - 1);
    const bend = edge - sign * radius;
    if (t < lower) {
      const p = clamp((t-launch)/(lower-launch));
      const a = clamp((p-.76)/.24)*Math.PI/2;
      return [mix(startX,bend,clamp(p/.76)) + sign*radius*Math.sin(a),
        mix(startY, floor-1, 1-(1-p)**4) - radius*(1-Math.cos(a))];
    }
    if (t < upper) return [edge, mix(floor-radius-1, y+radius+1, (t-lower)/(upper-lower))];
    const p = clamp((t-upper)/(crown-upper));
    const a = clamp(p/.25)*Math.PI/2;
    return [mix(bend,x,clamp((p-.25)/.75)) + sign*radius*Math.cos(a),
      y+1 + radius*(1-Math.sin(a)) + (endY-y-1)*clamp((p-.5)*2)**2];
  }
  const step = 5;
  const tracks = [-1,1].map(sign => Array.from({length:(crown-launch)/step+1},
    (_,i) => point(sign, launch + i*step)));

  // Local, normalized gradients let a single pair of lenses light every hit.
  function gradient(cx:number,cy:number,stops:[number,string][]) {
    const g = ctx.createRadialGradient(cx,cy,0,0,0,1);
    for (const [p,colour] of stops) g.addColorStop(p,colour);
    return g;
  }
  const glow = gradient(0,0, [[0,'#fff'],[.16,tint],[.43,neon+'aa'],[1,mid+'00']]);
  const glass = gradient(-.32,-.44, [[0,'#fff'],[.18,tint],[.47,neon],[.8,mid],[.96,ink],[1,'#fff']]);
  function circle(cx:number,cy:number,r:number,fill:string | CanvasGradient | null,stroke?:string,line=1) {
    ctx.beginPath();ctx.arc(cx,cy,r,0,turn);
    if (fill) {ctx.fillStyle=fill;ctx.fill();}
    if (stroke) {ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke();}
  }
  function light(cx:number,cy:number,r:number,paint=glow) {
    ctx.save();ctx.translate(cx,cy);ctx.scale(r,r);
    circle(0,0,1,paint);
    ctx.restore();
  }
  function star(cx:number,cy:number,r:number,angle:number,colour:string,ratio=1) {
    ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);ctx.scale(r,r*ratio);
    ctx.beginPath();ctx.moveTo(0,-1);
    ctx.quadraticCurveTo(.14,-.14,1,0);ctx.quadraticCurveTo(.14,.14,0,1);
    ctx.quadraticCurveTo(-.14,.14,-1,0);ctx.quadraticCurveTo(-.14,-.14,0,-1);
    ctx.fillStyle=colour;ctx.fill();ctx.restore();
  }
  function ball(cx:number,cy:number,r:number) {
    light(cx,cy,r*3.8);
    circle(cx,cy,r+1,'white',ink,1.5);
    light(cx,cy,r,glass);
    circle(cx-r*.3,cy-r*.4,r*.28,'#fff');
    circle(cx+r*.36,cy+r*.39,r*.12,tint);
  }

  // Ballistic streaks and tumbling glints. Seed once, then sample analytically
  // so dropped frames never change the trajectory.
  let seed = choice.charCodeAt(0);
  const random = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
  const sparks: Array<{
    cx:number; cy:number; time:number; life:number; angle:number; dx:number; dy:number;
    size:number; glint:boolean; colour:string;
  }> = [];
  function spray([cx,cy]:Point, time:number, n:number, reach:number, duration:number) {
    for (let i=0;i<n;i++) {
      const a = (i+random())*turn/n, speed = (.45+random()*.65)*reach*s;
      sparks.push({cx,cy,time,life:duration*(.5+random()*.5),angle:a,
        dx:Math.cos(a)*speed, dy:time===crown ? Math.sin(a)*speed*.38+10*s : Math.sin(a)*speed*.88-7*s,
        size:(i%3 ? 1.6+random()*1.8 : 5+random()*6)*s, glint:i%3===0,
        colour:[mid,neon,ink,'#ffbd34',neon][i%5]});
    }
  }
  spray([startX,startY],0,10,50,310);
  for (const d of [-1,1]) {
    spray(point(d,lower),lower,3,48,330);
    spray(point(d,upper),upper,4,52,345);
  }
  spray([x,endY],crown,18,110,630);
  function drawSparks(ms:number) {
    for (const a of sparks) {
      const p = (ms-a.time)/a.life;
      if (p<=0 || p>=1) continue;
      const drag = 1-(1-p)**2, fall = 70*s*(a.life/630)**2;
      const cx=a.cx+a.dx*drag, cy=a.cy+a.dy*drag+fall*p*p;
      const r=a.size*Math.sin(Math.PI*p**.7);
      ctx.globalAlpha=clamp((1-p)*3);
      if (a.glint) {
        star(cx,cy,r+1,a.angle+p*2,ink);
        star(cx,cy,r,a.angle+p*2,a.colour===ink?tint:a.colour);
        star(cx,cy,r*.6,a.angle+p*2,'white');
      } else {
        const tail=.16*(1-p);
        ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx-a.dx*tail,cy-a.dy*tail-fall*p*.16);
        ctx.lineWidth=r;ctx.strokeStyle=a.colour;ctx.stroke();
      }
    }
    ctx.globalAlpha=1;
  }

  function trace(path:Point[],end:number,length:number,thickness:number,colour:string,opacity:number) {
    const start = Math.max(0,end-length);
    ctx.beginPath();ctx.moveTo(...path[start]);
    for (let i=start+1;i<=end;i++) ctx.lineTo(...path[i]);
    ctx.lineWidth=thickness*s;ctx.strokeStyle=colour;ctx.globalAlpha=opacity;ctx.stroke();
  }
  function bumper([cx,cy]:Point, age:number) {
    if (age < -105 || age>240) return;
    const progress = clamp(age/240), hit = 1-(1-progress)**3;
    const size = s * clamp(1+age/105);
    ctx.globalAlpha = 1-progress;
    circle(cx,cy,(7+24*hit)*size,null,mid,2.4*s);
    circle(cx,cy,(5+19*hit)*size,null,neon,2*s);
    circle(cx,cy,(4+5*hit)*size,'#fff',ink,2*s);
    if (age>0) {
      light(cx,cy,25*size);
      star(cx,cy,18*size,hit*.45,'#fff');
    }
  }
  return (ms:number) => {
    if (ms<0 || ms>=relayTiming.end) return;
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    const head = Math.round(clamp((ms-launch)/(crown-launch))*(tracks[0].length-1));
    const fade = clamp((crown+260-ms)/260);
    for (const path of tracks) {
      if (fade>0) {
        trace(path,head,head,5,mid,.72*fade);
        trace(path,head,head,2,neon,fade);
        trace(path,head,32,16,mid,.24*fade);
        trace(path,head,26,9,neon,.8*fade);
        trace(path,head,19,4,'#fff',fade);
      }
      bumper(path[(lower-launch)/step],ms-lower);
      bumper(path[(upper-launch)/step],ms-upper);
    }
    drawSparks(ms);
    if (ms<crown) {
      const size = s*(neutral ? 8 : 10)*(1+.24*Math.exp(-(((ms-launch)/32)**2)));
      for (const path of tracks) ball(...path[head],size);
    } else {
      const p = clamp((ms-crown)/470), grow = 1-(1-p)**4;
      const pulse = s * (1+.26*Math.sin(Math.min(1,p*3)*Math.PI)) * (1-p*p);
      ctx.globalAlpha=1-p;
      ctx.beginPath();
      ctx.ellipse(x,endY,(8+52*grow)*s,(6+26*grow)*s,0,0,turn);
      ctx.strokeStyle=mid;ctx.lineWidth=(4-3*p)*s;ctx.stroke();
      light(x,endY,59*pulse);
      star(x,endY,39*pulse,.78+grow*.4,neon,.88);
      star(x,endY,52*pulse,0,ink,.53);
      star(x,endY,46*pulse,0,neon,.52);
      star(x,endY,37*pulse,0,'white',.54);
    }
    ctx.restore();
  };
}
