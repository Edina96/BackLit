import * as EXTRA_STYLES from './extraStyles';
import { shade } from './shader';
import type { StyleName, StyleRenderer } from '../types';

function rgba(hex: string, alpha: number): string {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16) || 0;
    const g = parseInt(clean.slice(2, 4), 16) || 0;
    const b = parseInt(clean.slice(4, 6), 16) || 0;
    return `rgba(${r},${g},${b},${alpha})`;
}

export const STYLES: Record<StyleName, StyleRenderer> = {
    Aurora(x, w, h, t, c, d) {
        shade(
            x,
            w,
            h,
            t,
            c,
            d,
            `
    float X=uv.x,Y=uv.y,sw=sin(T),k=.6+.4*D;col=C0;
    float e1=.535+.085*sin(5.97*X+.35*sw)+.01*sin(11.*X-T);
    float u=clamp(X+.08*sin(T+Y*5.),0.,1.);
    vec3 a=mix(C1,C2,smoothstep(.02,.45,u));a=mix(a,C3,smoothstep(.42,.82,u));a=mix(a,mix(C3,vec3(.7,1.,.95),.45),smoothstep(.8,1.,u));
    float up=(e1-Y)/(.31*k);
    a+=.28*exp(-pow((e1-Y)*16.,2.))*(.5+.5*sin(X*5.+T));
    col=mix(col,a,(1.-smoothstep(.05,1.,up))*smoothstep(.002,-.002,Y-e1));
    float e2=.79-.12*sin(5.03*X+1.2+.3*sw);
    vec3 b=mix(C3*.85,C2,smoothstep(.35,.85,X+.1*sw));
    float up2=(e2-Y)/(.21*k);
    col=mix(col,b,(1.-smoothstep(0.,1.,up2))*smoothstep(.002,-.002,Y-e2)*smoothstep(-.1,.45,X+.15));
    col+=(H(gl_FragCoord.xy)-.5)*.035;`,
        );
    },
    Cybercore(x, w, h, t, c, d, r) {
        const m = Math.min(w, h),
            u = m / 200,
            hz = h * 0.62,
            T = t * 6.2832,
            L = (a: number, b: number, e: number, f: number) => {
                x.beginPath();
                x.moveTo(a, b);
                x.lineTo(e, f);
                x.stroke();
            };
        let g: CanvasGradient = x.createRadialGradient(w / 2, hz, 0, w / 2, hz, w * 0.6);
        g.addColorStop(0, rgba(c[3], 0.33));
        g.addColorStop(1, rgba(c[0], 0));
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
        x.font = `${4.5 * u}px monospace`;
        x.fillStyle = c[2];
        for (let i = 0; i < 34 * d; i++) {
            const a = r() * w,
                o = r();
            for (let k = 0; k < 10; k++) {
                x.globalAlpha = (k / 10) * 0.45;
                x.fillText('01<>/#$%&*+='[Math.floor(r() * 12)], a, ((o + t) % 1) * (hz + 60 * u) - 60 * u + k * 5.5 * u);
            }
        }
        x.globalAlpha = 0.6;
        x.strokeStyle = c[1];
        x.lineWidth = u * 0.6;
        for (let i = -16; i <= 16; i++) L(w / 2 + i * w * 0.018, hz, w / 2 + i * w * 0.17, h);
        for (let i = 0; i < 12; i++) {
            const q = (i + ((t * 4) % 1)) / 12,
                y = hz + (h - hz) * q * q;
            x.globalAlpha = q;
            L(0, y, w, y);
        }
        x.globalAlpha = 0.9;
        const cy = h * 0.36,
            R = m * 0.22;
        x.lineWidth = u * 0.5;
        for (let i = 0; i < 6; i++) {
            x.beginPath();
            x.ellipse(w / 2, cy, Math.abs(Math.cos(T / 6 + i * 0.524)) * R + 0.1, R, 0, 0, 7);
            x.stroke();
        }
        for (let i = -2; i <= 2; i++) {
            x.beginPath();
            x.ellipse(w / 2, cy + i * R * 0.36, R * Math.cos(i * 0.37), R * 0.07, 0, 0, 7);
            x.stroke();
        }
        x.strokeStyle = c[3];
        x.lineWidth = u * 1.4;
        for (let i = 0; i < 3; i++) {
            const a = T * (i % 2 ? -1 : 1) + i * 2;
            x.beginPath();
            x.arc(w / 2, cy, R * (1.2 + i * 0.12), a, a + 1.6);
            x.stroke();
        }
        x.strokeStyle = c[1];
        x.lineWidth = u;
        for (const [a, b, i, j] of [
            [0, 0, 1, 1],
            [1, 0, -1, 1],
            [0, 1, 1, -1],
            [1, 1, -1, -1],
        ]) {
            const X = a * w + i * 8 * u,
                Y = b * h + j * 8 * u;
            L(X, Y, X + i * 18 * u, Y);
            L(X, Y, X, Y + j * 18 * u);
        }
        x.fillStyle = c[3];
        for (let i = 0; i < 9; i++) {
            const a = r() * w,
                b = r() * h,
                p = r();
            if (((t * 6 + p) % 1) < 0.18) {
                x.globalAlpha = 0.5;
                x.fillRect(a, b, (20 + p * 60) * u, u * 2);
            }
        }
        x.fillStyle = '#000';
        x.globalAlpha = 0.25;
        for (let y = 0; y < h; y += Math.max(3, u * 2)) x.fillRect(0, y, w, 1);
        x.globalAlpha = 1;
    },
    Y2K(x, w, h, t, c, d, r) {
        const m = Math.min(w, h),
            u = m / 200,
            T = t * 6.2832;
        let g: CanvasGradient = x.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, c[0]);
        g.addColorStop(0.55, c[2]);
        g.addColorStop(1, c[1]);
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
        x.strokeStyle = c[3];
        x.lineWidth = u * 0.7;
        x.globalAlpha = 0.55;
        for (let i = 0; i < 5; i++) {
            x.beginPath();
            x.ellipse(w / 2, h / 2, m * (0.3 + i * 0.09), m * (0.11 + i * 0.035), -0.35 + Math.sin(T) * 0.08, 0, 7);
            x.stroke();
        }
        x.fillStyle = c[3];
        x.globalAlpha = 0.35;
        const q = m / 14;
        for (let i = -1; i < w / q + 1; i++)
            for (let j = 0; j < 4; j++)
                if ((i + j) & 1) {
                    const a = (i + t * 2) * q;
                    x.fillRect(a, h - (4 - j) * q * 0.55 + Math.sin((a / w) * 9 + T) * q * 0.3, q + 1, q * 0.55 + 1);
                }
        x.globalAlpha = 1;
        for (let i = 0; i < 11 * d; i++) {
            const R = m * (0.025 + r() * r() * 0.13),
                a = r() * w,
                b = r() * h + Math.sin(T + r() * 7) * m * 0.035;
            g = x.createRadialGradient(a - R * 0.35, b - R * 0.4, R * 0.05, a, b, R);
            g.addColorStop(0, '#fff');
            g.addColorStop(0.3, c[i % 2 ? 1 : 2]);
            g.addColorStop(0.62, '#4a4f8c');
            g.addColorStop(0.85, c[0]);
            g.addColorStop(1, '#fff');
            x.fillStyle = g;
            x.beginPath();
            x.arc(a, b, R, 0, 7);
            x.fill();
        }
        x.fillStyle = c[3];
        for (let i = 0; i < 26 * d; i++) {
            const a = r() * w,
                b = r() * h,
                p = r(),
                S = m * (0.012 + r() * 0.045) * Math.abs(Math.sin(3.1416 * (t + p)));
            x.beginPath();
            x.moveTo(a, b - S);
            x.quadraticCurveTo(a, b, a + S, b);
            x.quadraticCurveTo(a, b, a, b + S);
            x.quadraticCurveTo(a, b, a - S, b);
            x.quadraticCurveTo(a, b, a, b - S);
            x.fill();
        }
    },
    Renaissance(x, w, h, t, c, d, r) {
        const m = Math.min(w, h),
            u = m / 400,
            T = t * 6.2832,
            cx = w / 2,
            cy = h / 2,
            aw = Math.min(w * 0.62, h * 0.52),
            ah = h * 0.74,
            top = cy - ah / 2,
            bot = cy + ah / 2;
        const arch = (g: number) => {
            x.beginPath();
            x.arc(cx, top + aw / 2, aw / 2 + g, 3.1416, 6.2832);
            x.arc(cx, bot - aw / 2, aw / 2 + g, 0, 3.1416);
            x.closePath();
        };
        const puff = (a: number, b: number, R: number, col: string, al: number) => {
            const g = x.createRadialGradient(a, b, 0, a, b, R);
            g.addColorStop(0, rgba(col, al));
            g.addColorStop(0.55, rgba(col, al));
            g.addColorStop(1, rgba(col, 0));
            x.fillStyle = g;
            x.fillRect(a - R, b - R, R * 2, R * 2);
        };
        const star = (a: number, b: number, S: number) => {
            x.beginPath();
            x.moveTo(a, b - S);
            x.quadraticCurveTo(a, b, a + S * 0.6, b);
            x.quadraticCurveTo(a, b, a, b + S);
            x.quadraticCurveTo(a, b, a - S * 0.6, b);
            x.quadraticCurveTo(a, b, a, b - S);
            x.fill();
        };
        for (let i = 0; i < 1400; i++) {
            x.globalAlpha = 0.03 + r() * 0.08;
            x.fillStyle = c[i % 2 ? 3 : 2];
            const q = u * (0.5 + r() * 1.6);
            x.fillRect(r() * w, r() * h, q, q);
        }
        x.globalAlpha = 1;
        x.save();
        arch(0);
        x.clip();
        let g: CanvasGradient = x.createLinearGradient(0, top, 0, bot);
        g.addColorStop(0, c[1]);
        g.addColorStop(0.5, '#e8ddc8');
        g.addColorStop(0.75, c[2]);
        g.addColorStop(1, c[3]);
        x.fillStyle = g;
        x.fillRect(cx - aw, top, aw * 2, ah);
        for (let i = 0, n = Math.round(22 * d); i < n; i++) {
            const bx = cx + (r() - 0.5) * aw * 1.2,
                by = top + ah * (0.12 + r() * 0.8),
                R = aw * (0.07 + r() * 0.13),
                p = r(),
                low = (by - top) / ah,
                dx = Math.sin(T + p * 7) * aw * 0.025,
                dark = low > 0.68 && p < 0.5;
            for (let k = 0; k < 9; k++) {
                const a = bx + dx + (r() - 0.5) * R * 2.4,
                    b = by + (r() - 0.5) * R,
                    q = R * (0.35 + r() * 0.55);
                puff(a, b + q * 0.35, q, dark ? c[3] : c[2], 0.4);
                puff(a, b, q * 0.92, dark ? c[2] : '#fbf3e2', 0.6);
            }
        }
        g = x.createRadialGradient(cx, top + ah * 0.3, 0, cx, top + ah * 0.3, aw * 0.8);
        g.addColorStop(0, 'rgba(255,246,216,0.4)');
        g.addColorStop(1, 'rgba(255,246,216,0)');
        x.fillStyle = g;
        x.fillRect(cx - aw, top, aw * 2, ah);
        x.restore();
        x.strokeStyle = c[3];
        x.lineWidth = u * 1.3;
        arch(0);
        x.stroke();
        x.lineWidth = u * 0.6;
        arch(u * 9);
        x.stroke();
        const frame = (i: number, k: number) => {
            const a = i,
                b = i,
                e = w - i,
                f = h - i;
            x.beginPath();
            x.moveTo(a + k, b);
            x.lineTo(e - k, b);
            x.lineTo(e - k, b + k);
            x.lineTo(e, b + k);
            x.lineTo(e, f - k);
            x.lineTo(e - k, f - k);
            x.lineTo(e - k, f);
            x.lineTo(a + k, f);
            x.lineTo(a + k, f - k);
            x.lineTo(a, f - k);
            x.lineTo(a, b + k);
            x.lineTo(a + k, b + k);
            x.closePath();
            x.stroke();
        };
        x.globalAlpha = 0.75;
        frame(m * 0.04, m * 0.035);
        frame(m * 0.055, m * 0.035);
        x.beginPath();
        x.ellipse(cx, cy + ah * 0.08, aw * 0.72, aw * 0.17, -0.22, 0, 7);
        x.stroke();
        x.globalAlpha = 1;
        x.fillStyle = c[3];
        const co = Math.cos(-0.22),
            si = Math.sin(-0.22),
            ex = Math.cos(T) * aw * 0.72,
            ey = Math.sin(T) * aw * 0.17;
        star(cx + ex * co - ey * si, cy + ah * 0.08 + ex * si + ey * co, u * 11);
        for (const side of [-1, 1]) {
            const a = cx + side * (aw / 2 + ((w / 2 - aw / 2) * 0.5));
            star(a, cy, u * 20 * (0.85 + 0.15 * Math.sin(T * 2)));
            x.lineWidth = u * 0.6;
            x.beginPath();
            x.arc(a, cy, u * 11, 0, 7);
            x.stroke();
        }
        for (let i = 0; i < 22 * d; i++) {
            const side = r() < 0.5 ? -1 : 1,
                a = cx + side * (aw / 2 + u * 16 + r() * Math.max(0, w / 2 - aw / 2 - u * 40)),
                b = m * 0.1 + r() * (h - m * 0.2),
                p = r();
            star(a, b, u * (3 + p * 8) * (0.55 + 0.45 * Math.abs(Math.sin(3.1416 * (t * 2 + p)))));
        }
    },
    SunsetClouds(x, w, h, t, c, d) {
        shade(
            x,
            w,
            h,
            t,
            c,
            d,
            `
    float X=uv.x,Y=uv.y;
    col=mix(C0*.85,C0*1.25,Y);
    col=mix(col,C3*.75,smoothstep(.58,.85,F(vec2(p.x*1.6,Y*11.)+L*.08))*.5);
    for(int i=0;i<3;i++){float k=float(i);
    vec2 q=p*(3.2+k*.7)*D+vec2(k*7.3,k*3.1)+L*(.07+.04*k);
    float a1=(X-.4+.17*k)*3.3,a2=(X-.72)*6.;
    float top=.46+.14*k-.3*exp(-a1*a1)*(1.-.3*k)-.17*exp(-a2*a2)*(1.-step(.5,k));
    float n=F(q),e=Y-top+(n-.5)*.42+(F(q*2.4+5.)-.5)*.14;
    float l=clamp((n-F(q+vec2(.08,-.22)))*2.6,-.5,.6);
    float depth=clamp(e*1.9+k*.27,0.,1.);
    vec3 cc=mix(C1,C2,smoothstep(.04,.34,depth));
    cc=mix(cc,C3,smoothstep(.36,.72,depth));
    cc=mix(cc,C1,max(l,0.)*.65*(1.-depth*.6))*(1.+min(l,0.)*.4);
    col=mix(col,cc,smoothstep(0.,.015,e));}
    col=mix(col,C0*.9,smoothstep(.76,1.05,Y+(F(p*4.+L*.1)-.5)*.2));
    col+=(H(gl_FragCoord.xy)-.5)*.035;`,
            'float F(vec2 q){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*N(q);q=q*2.03+17.;a*=.5;}return v;}',
        );
    },
    DiamondClouds(x, w, h, t, c, d) {
        shade(
            x,
            w,
            h,
            t,
            c,
            d,
            `
    float Y=uv.y;
    col=mix(C0,C1,smoothstep(0.,1.,Y));
    vec2 q=p*vec2(1.7,2.8)*D+L*.16;
    float n=F(q)+.3*F(q*2.8)-.15;
    float cl=smoothstep(.45,.63,n+(Y-.6)*.7);
    vec2 g=mat2(.707,-.707,.707,.707)*(p+L*.01)*30.*D,f=fract(g)-.5;
    float hs=H(floor(g));
    vec3 cc=mix(C2,C3,smoothstep(.55,.85,n));
    cc+=(hs-.5)*.16+step(0.,f.x+f.y)*.06-step(0.,f.x-f.y)*.05+.07*cos(hs*6.28+T+vec3(0.,2.,4.));
    cc+=pow(max(0.,sin(T*2.+hs*40.)),12.)*.35;
    col=mix(col,cc,cl);
    vec2 s=p*9.*D,si=floor(s),sf=fract(s)-.5-(vec2(H(si),H(si+7.))-.5)*.5;
    float sh=H(si+3.),tw=pow(max(0.,sin(T*3.+sh*31.)),5.);
    float star=.003/(abs(sf.x*sf.y)+.004)*smoothstep(.45,0.,length(sf));
    col+=star*tw*step(.5,sh)*(.35+.65*cl);`,
            'float F(vec2 q){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*N(q);q=q*2.03+17.;a*=.5;}return v;}',
        );
    },
    NavyWave(x, w, h, t, c, d) {
        shade(
            x,
            w,
            h,
            t,
            c,
            d,
            `
    float X=uv.x*mix(.7,1.,D),wv=.11*sin(X*4.6-1.4+.35*sin(T))+.035*sin(X*8.5+T)+.05*(N(vec2(X*2.5,uv.y*2.)+L*.3)-.5);
    float y=uv.y-wv;
    col=mix(C0,mix(C0,C1,.45),smoothstep(.08,.42,y));
    col=mix(col,C1,smoothstep(.32,.57,y));
    col=mix(col,C2,smoothstep(.52,.8,y+.04*sin(X*3.+T)));
    col=mix(col,C3,smoothstep(.72,1.06,y));
    col+=(H(gl_FragCoord.xy)-.5)*.022;`,
        );
    },
    DitherPlanet(x, w, h, t, c, d) {
        shade(
            x,
            w,
            h,
            t,
            c,
            d,
            `
    float cs=max(2.,floor(min(R.x,R.y)/230./D+.5));
    vec2 g=floor(gl_FragCoord.xy/cs),f=fract(gl_FragCoord.xy/cs),v=(g+.5)*cs/R;v.y=1.-v.y;
    float Rr=max(asp*.6,.7);vec2 o=vec2(v.x*asp-asp*.5,v.y-.56-Rr);
    float e=(length(o)-Rr),val=0.;
    if(e<0.){vec2 n=o/Rr;float z=sqrt(max(0.,1.-dot(n,n)));vec2 q=n/(.55+z)*3.2+L*.12;
    float land=smoothstep(.48,.62,F(q+F(q*1.7)));
    val=.22+.42*land+.62*exp(e*30.)+.22*exp(e*6.);}
    else val=.6*exp(-e*34.);
    val*=smoothstep(1.02,.72,v.y)*smoothstep(.0,.2,v.x)*smoothstep(1.,.8,v.x);
    float dot_=step(max(abs(f.x-.5),abs(f.y-.5)),.36);
    float on=step(B(g*.5)*.25+B(g)+.03,val);
    col=mix(C0,mix(C1,C2,smoothstep(.45,1.,val)),on*dot_);
    col+=C3*(exp(-abs(e)*22.)*.22)*smoothstep(1.,.7,v.y)*smoothstep(0.,.25,v.x)*smoothstep(1.,.75,v.x);`,
            'float F(vec2 q){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*N(q);q=q*2.03+17.;a*=.5;}return v;}float B(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}',
        );
    },
    LightRays(x, w, h, t, c, d) {
        shade(
            x,
            w,
            h,
            t,
            c,
            d,
            `
    vec2 o=vec2(asp*(.5+.06*sin(T)),-.14),v=p-o;float l=length(v),a=atan(v.x,v.y);
    float r=N(vec2(a*13.*D,L.x*.9))*.65+N(vec2(a*34.*D+7.,L.y*1.2+3.))*.35;
    r=smoothstep(.36,.82,r)*smoothstep(1.3,.25,abs(a));
    col=C0+C1*exp(-l*l*2.1)*.95+mix(C1,C2,exp(-l*2.2))*r*exp(-l*1.55)*1.25+C2*exp(-l*l*14.)*.9;
    vec2 g=fract((p-vec2(asp*.5,0.))*16.)-.5;
    col+=mix(C1,C2,.4)*smoothstep(.075,.035,length(g))*.5*exp(-pow(length((uv-vec2(.5,.45))*vec2(1.6,2.1)),2.));
    float e=length(p-vec2(asp*.5,.9+asp*1.1))-asp*1.1;
    col=mix(col,C0*.6,smoothstep(.004,-.004,e));
    col+=mix(C3,C2,exp(-pow((uv.x-.5)*4.,2.)))*(exp(-abs(e)*90.)+.3*exp(-abs(e)*13.))*exp(-pow((uv.x-.5)*2.6,2.));
    col+=(H(gl_FragCoord.xy)-.5)*.022;`,
        );
    },
    GlassOrb(x, w, h, t, c, d) {
        shade(
            x,
            w,
            h,
            t,
            c,
            d,
            `
    vec2 cc=asp>1.?vec2(asp*.7,.53):vec2(asp*.5,.64);float Rr=asp>1.?.33:asp*.34;
    cc.y+=.015*sin(T);
    float b=(p.x-p.y*.75)*4.*D;
    float beam=N(vec2(b+L.x*.5,1.))*.7+N(vec2(b*2.7,L.y*.6+4.))*.3;
    vec2 q=(uv-vec2(.56,-.05))*vec2(1.2,1.7);
    col=C0+C1*exp(-dot(q,q)*2.6)*(.5+smoothstep(.35,.8,beam))+C2*exp(-dot(q,q)*7.)*smoothstep(.55,.9,beam)*.55;
    float ring=length(p-cc);
    for(int i=1;i<4;i++){float rr=Rr*(1.+float(i)*.34);col+=C1*exp(-abs(ring-rr)*520.)*(.34-.08*float(i));}
    vec2 sc=vec2(asp*.13,.93+.02*cos(T));float sd=length((p-sc)*vec2(1.,1.5))/(Rr*.6);
    col=mix(col,C1*(.22+.4*sd*sd)+C3*exp(-abs(sd-.85)*7.)*.35,smoothstep(1.15,.7,sd));
    vec2 n=(p-cc)/Rr;float dd=length(n),z=sqrt(max(0.,1.-dd*dd));
    vec3 o=mix(C0*1.2,C1,pow(min(dd,1.),3.)*.85+.12*smoothstep(.4,-.9,n.x+n.y));
    o+=C1*exp(-dot(n-vec2(.3,.45),n-vec2(.3,.45))*5.)*.45;
    for(int i=0;i<3;i++){float k=float(i),an=k*2.3+.5*sin(T+k*2.);vec2 dir=vec2(cos(an),sin(an));
    float arc=exp(-pow((length(n+dir*(.22+.06*k))-(.92-.05*k))*24.,2.));
    float m=smoothstep(.25,.95,dot(normalize(n+vec2(.0001)),dir));
    o+=mix(C2,C3,.5+.5*sin(atan(n.y,n.x)*2.+k*2.+T))*arc*m*.9;}
    o+=mix(C2,C3,smoothstep(-.6,.8,n.x+.4*n.y))*pow(1.-z,4.)*.95;
    vec2 sp=n-vec2(-.3+.03*sin(T),-.42);
    o+=vec3(1.)*exp(-dot(sp,sp)*420.)+C2*exp(-dot(sp,sp)*28.)*.35;
    col+=C1*exp(-max(dd-1.,0.)*9.)*.28*step(1.,dd);
    col=mix(col,o,smoothstep(1.+1.5/(Rr*R.y),1.-1.5/(Rr*R.y),dd));
    col+=(H(gl_FragCoord.xy)-.5)*.018;`,
        );
    },
    Waves(x, w, h, t, c, d) {
        const n = Math.round(6 * d) + 1;
        for (let i = 0; i < n; i++) {
            x.fillStyle = rgba(c[1 + (i % 3)], 0.47);
            x.beginPath();
            x.moveTo(0, h);
            for (let k = 0; k <= 80; k++) {
                const u = k / 80;
                x.lineTo(u * w, h * (0.25 + (0.7 * i) / n) + Math.sin(u * 7 + i + t * 6.2832) * h * 0.06);
            }
            x.lineTo(w, h);
            x.fill();
        }
    },
    PixelArt(x, w, h, t, c, d, r) {
        const s = Math.max(2, Math.round(Math.min(w, h) / (90 * d))),
            W = Math.ceil(w / s),
            H = Math.ceil(h / s),
            hz = Math.round(H * 0.72),
            B = (a: number, b: number, q: number, z: number, f: string) => {
                x.fillStyle = f;
                x.fillRect(a * s, b * s, q * s, z * s);
            };
        B(0, 0, W, H, c[0]);
        for (let j = 0; j < hz; j++) {
            const u = j / hz;
            x.globalAlpha = u * u;
            B(0, j, W, 1, c[1]);
            x.globalAlpha = Math.pow(u, 6);
            B(0, j, W, 1, c[2]);
        }
        for (let i = 0; i < (W * hz) / 90; i++) {
            const a = Math.floor(r() * W),
                b = Math.floor(r() * hz * 0.6),
                p = r();
            x.globalAlpha = 0.2 + 0.8 * Math.abs(Math.sin(3.1416 * (t * 2 + p)));
            B(a, b, 1, 1, '#fff');
        }
        x.globalAlpha = 1;
        const R = Math.round(Math.min(W, H) * 0.15),
            sx = Math.round(W * 0.68),
            sy = Math.round(H * 0.42);
        for (let j = -R; j <= R; j++) {
            const q = Math.round(Math.sqrt(R * R - j * j));
            if (j > R * 0.2 && j % 3 === 0) continue;
            B(sx - q, sy + j, q * 2, 1, c[3]);
        }
        for (let n = 0; n < 4; n++) {
            const q = 8 + Math.floor(r() * 12),
                b = Math.floor(H * (0.1 + r() * 0.3)),
                a = Math.floor((((r() + t) % 1) * (W + q * 2))) - q;
            x.globalAlpha = 0.35;
            B(a, b, q, 2, c[2]);
            B(a + 3, b - 2, q - 7, 2, c[2]);
        }
        (
            [
                [0.34, c[2], 0.55],
                [0.22, c[1], 1],
                [0.11, c[0], 1],
            ] as [number, string, number][]
        ).forEach(([amp, col, al]) => {
            const a = r() * 7,
                b = r() * 7;
            for (let i = 0; i < W; i++) {
                const u = i / H,
                    y = Math.round(hz - H * amp * (0.55 + 0.3 * Math.sin(u * 4 + a) + 0.15 * Math.sin(u * 11 + b)));
                x.globalAlpha = al;
                B(i, y, 1, hz - y, col);
            }
        });
        x.globalAlpha = 1;
        B(0, hz, W, H - hz, c[0]);
        for (let j = hz; j < H; j += 2) {
            const q = Math.max(2, Math.round(R * (1 - (j - hz) / (H - hz)) * 1.4));
            x.globalAlpha = 0.8;
            B(sx - q + Math.round(Math.sin(6.2832 * t + j) * 3), j, q * 2, 1, c[3]);
            x.globalAlpha = 0.35;
            for (let n = 0; n < 3; n++) B(Math.floor(((r() + t) % 1) * W), j + 1, 3 + Math.floor(r() * 6), 1, c[2]);
        }
        x.globalAlpha = 1;
    },
    Stars(x, w, h, t, c, d, r) {
        // stars stay in place and shine; whole numbers of twinkles per loop keep it seamless
        const m = Math.min(w, h);
        const count = Math.round(340 * d);
        for (let i = 0; i < count; i++) {
            const px = r() * w,
                py = r() * h,
                size = r(),
                phase = r(),
                speed = 1 + Math.floor(r() * 3);
            const wave = 0.5 + 0.5 * Math.sin(6.2831853 * (t * speed + phase));
            const bright = i % 14 === 0;
            const radius = m * (bright ? 0.0028 + size * 0.0022 : 0.0007 + size * size * 0.0022);
            const color = c[1 + (i % 3)];
            x.fillStyle = color;
            if (bright) {
                // soft halo and four-point glint that flare as the star brightens
                const flare = wave * wave * wave;
                const reach = radius * (4 + 3 * flare);
                const halo = x.createRadialGradient(px, py, 0, px, py, reach);
                halo.addColorStop(0, color + 'aa');
                halo.addColorStop(0.3, color + '33');
                halo.addColorStop(1, color + '00');
                x.fillStyle = halo;
                x.globalAlpha = 0.25 + 0.6 * flare;
                x.beginPath();
                x.arc(px, py, reach, 0, 7);
                x.fill();
                x.fillStyle = color;
                x.globalAlpha = 0.15 + 0.75 * flare;
                const ray = radius * (3 + 6 * flare);
                const thin = radius * 0.35;
                x.beginPath();
                x.moveTo(px - ray, py);
                x.lineTo(px, py - thin);
                x.lineTo(px + ray, py);
                x.lineTo(px, py + thin);
                x.moveTo(px, py - ray);
                x.lineTo(px + thin, py);
                x.lineTo(px, py + ray);
                x.lineTo(px - thin, py);
                x.fill();
            }
            x.globalAlpha = 0.2 + 0.8 * wave;
            x.beginPath();
            x.arc(px, py, radius, 0, 7);
            x.fill();
        }
        x.globalAlpha = 1;
    },
    Rain(x, w, h, t, c, d, r) {
        const m = Math.min(w, h),
            u = m / 400;
        let g: CanvasGradient = x.createLinearGradient(0, h * 0.5, 0, h);
        g.addColorStop(0, rgba(c[3], 0));
        g.addColorStop(1, c[3]);
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
        x.lineCap = 'round';
        for (let i = 0, n = Math.round(42 * d * Math.max(1, w / h)); i < n; i++) {
            const z = r(),
                px = r() * w,
                gy = h * (0.8 + 0.18 * z),
                k = 4 + Math.floor(r() * 3),
                p = (t * k + r()) % 1,
                len = h * (0.045 + 0.075 * z);
            x.lineWidth = u * (0.55 + 1.1 * z);
            if (p < 0.72) {
                const y = (gy + len) * (p / 0.72) - len;
                g = x.createLinearGradient(0, y, 0, y + len);
                g.addColorStop(0, rgba(c[1], 0));
                g.addColorStop(1, c[1]);
                x.globalAlpha = 0.25 + 0.5 * z;
                x.strokeStyle = g;
                x.beginPath();
                x.moveTo(px, y);
                x.lineTo(px, y + len);
                x.stroke();
            } else {
                const q = (p - 0.72) / 0.28,
                    R = u * (6 + 10 * z);
                x.globalAlpha = (1 - q) * (0.3 + 0.45 * z);
                x.strokeStyle = x.fillStyle = c[2];
                x.beginPath();
                x.ellipse(px, gy, R * (0.3 + q), R * (0.3 + q) * 0.22, 0, 0, 7);
                x.stroke();
                for (const [a, b] of [
                    [-1, 0.7],
                    [-0.45, 1],
                    [0.5, 0.9],
                    [1, 0.6],
                ]) {
                    x.beginPath();
                    x.arc(px + a * R * q, gy - b * R * 4 * q * (1 - q), u * (0.55 + z), 0, 7);
                    x.fill();
                }
            }
        }
        x.globalAlpha = 1;
    },
    Beams(x, w, h, t, c, d, r) {
        x.lineCap = 'round';
        for (let i = 0; i < 40 * d; i++) {
            const px = r() * w * 1.5,
                len = h * (0.15 + r() * 0.3),
                y = ((r() + t) % 1) * (h + len * 2) - len,
                g = x.createLinearGradient(0, y - len, 0, y);
            g.addColorStop(0, rgba(c[1 + (i % 3)], 0));
            g.addColorStop(1, c[1 + (i % 3)]);
            x.strokeStyle = g;
            x.lineWidth = Math.max(1, w / 600);
            x.beginPath();
            x.moveTo(px - (y - len) * 0.35, y - len);
            x.lineTo(px - y * 0.35, y);
            x.stroke();
        }
    },
    Silk(x, w, h, t, c, d) {
        shade(
            x,
            w,
            h,
            t,
            c,
            d,
            `
    vec2 q=mat2(.82,.57,-.57,.82)*p*(.7+D*.4);vec2 e=vec2(.004,0.);
    float z=F(q,T);vec2 g=vec2(F(q+e.xy,T)-z,F(q+e.yx,T)-z)/e.x;
    vec3 n=normalize(vec3(-g,1.)),l=normalize(vec3(-.65,.35,.6)),hv=normalize(l+vec3(0,0,1));
    float dif=clamp(dot(n,l)*.75+.25,0.,1.),sp=max(dot(n,hv),0.);
    col=mix(C0,C1,smoothstep(.05,.7,dif));col=mix(col,C2,smoothstep(.55,1.,dif));
    col+=C3*(pow(sp,9.)*.28+pow(sp,48.)*.5);col*=.82+.9*clamp(z+.1,0.,.22);
    `,
            `
    float F(vec2 q,float T){float a=q.y+.22*sin(q.x*1.6+T)+.1*sin(q.x*3.1-q.y*1.3-T);
    float f=sin(a*8.+1.3*sin(q.x*1.9+a*2.));float z=.075*(f+.35*sin(a*16.+q.x*2.))*(.55+.45*sin(q.x*2.2+a*3.+T));
    return z+.035*sin(a*3.+q.x*2.7-T)+.008*sin(a*31.+4.*sin(q.x*2.3+T))*smoothstep(.2,1.,sin(q.x*1.4-a*2.));}`,
        );
    },
    Painterly(x, w, h, t, c, d, r) {
        const m = Math.min(w, h),
            V = [
                [0.25, 0.3, 1],
                [0.62, 0.45, -1],
                [0.85, 0.2, 1],
            ],
            s = m / (34 * Math.sqrt(d));
        x.lineCap = 'round';
        x.lineWidth = s * 0.55;
        for (let b = 0; b < h + s; b += s)
            for (let a = 0; a < w + s; a += s) {
                const px = a + (r() - 0.5) * s,
                    py = b + (r() - 0.5) * s,
                    p = r();
                let vx = 1,
                    vy = Math.sin((px / m) * 5) * 0.5,
                    near = 9;
                for (const [u, v, q] of V) {
                    const dx = (px - u * w) / m,
                        dy = (py - v * h) / m,
                        e = Math.hypot(dx, dy),
                        f = Math.exp(-e * e * 18) * 9;
                    vx += (-dy / (e + 0.01)) * q * f;
                    vy += (dx / (e + 0.01)) * q * f;
                    near = Math.min(near, e);
                }
                const l = Math.hypot(vx, vy),
                    ux = vx / l,
                    uy = vy / l,
                    g = (t + p) % 1,
                    o = (g - 0.5) * s * 3;
                x.globalAlpha = 0.35 + 0.65 * Math.sin(3.1416 * g);
                x.strokeStyle = near < 0.05 || (near > 0.09 && near < 0.12 && p > 0.4) ? c[3] : c[p > 0.6 ? 2 : 1];
                x.beginPath();
                x.moveTo(px + ux * (o - s * 0.7), py + uy * (o - s * 0.7));
                x.lineTo(px + ux * (o + s * 0.7), py + uy * (o + s * 0.7));
                x.stroke();
            }
    },
    Orbits(x, w, h, t, c, d, r) {
        const R = Math.hypot(w, h) / 2,
            m = Math.min(w, h),
            n = Math.round(36 * d);
        for (let i = 0; i < 300; i++) {
            x.globalAlpha = r() * 0.7;
            x.fillStyle = '#fff';
            x.fillRect(r() * w, r() * h, m / 500, m / 500);
        }
        for (let i = 0; i < n; i++) {
            const q = (R * (i + 1)) / n,
                a = r() * 7 + t * 6.2832 * (i % 2 ? 1 : -1),
                len = 1 + r() * 4;
            x.strokeStyle = x.fillStyle = c[1 + (i % 3)];
            x.lineWidth = m * (0.001 + r() * 0.004);
            x.globalAlpha = 0.25;
            x.beginPath();
            x.arc(w / 2, h / 2, q, 0, 7);
            x.stroke();
            x.globalAlpha = 0.9;
            x.beginPath();
            x.arc(w / 2, h / 2, q, a, a + len);
            x.stroke();
            x.beginPath();
            x.arc(w / 2 + Math.cos(a + len) * q, h / 2 + Math.sin(a + len) * q, x.lineWidth * 1.8, 0, 7);
            x.fill();
        }
    },
    Globe(x, w, h, t, c, d) {
        shade(
            x,
            w,
            h,
            t,
            c,
            d,
            `
    vec2 q=(p-vec2(asp*.5,.5))/.36;q.y=-q.y;float r=length(q);vec3 l=normalize(vec3(-.6,.45,.6));
    col=C0+vec3(step(.997,H(floor(gl_FragCoord.xy/2.))))*.6*H(floor(gl_FragCoord.xy/2.)+3.);
    col+=C1*exp(-max(r-1.,0.)*9.)*.75*(.4+.6*smoothstep(-.8,.8,dot(q/max(r,.01),l.xy)));
    if(r<1.){vec3 n=vec3(q,sqrt(1.-r*r));vec3 m=vec3(n.x*cos(T)-n.z*sin(T),n.y,n.x*sin(T)+n.z*cos(T));
    float f=0.,a=.55;vec3 s=m*(1.3+D);for(int i=0;i<5;i++){f+=a*V(s);s*=2.1;a*=.5;}
    float land=smoothstep(.52,.56,f),day=smoothstep(-.15,.55,dot(n,l));
    vec3 sea=mix(C0,C1,.65),gr=mix(C2*.55,C2,smoothstep(.55,.72,f));
    vec3 sur=mix(sea,gr,land)*(.1+.95*day);
    float cl=smoothstep(.5,.8,V(m*3.5+4.)*.65+V(m*9.)*.35);sur=mix(sur,C3*(.15+.9*day),cl*.55);
    sur+=vec3(1.,.75,.35)*step(.86,V(m*38.))*land*(1.-day)*.8;
    sur+=C1*pow(1.-n.z,2.5)*(.3+day);col=mix(col,sur,smoothstep(1.,.992,r));}`,
            `
    float h3(vec3 p){p=fract(p*.3183+.1)*17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float V(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`,
        );
    },
    Glass(x, w, h, t, c, d) {
        shade(
            x,
            w,
            h,
            t,
            c,
            d,
            `
    float n=floor(9.*D)+3.;float fx=fract(uv.x*n);vec2 q=p+vec2((fx-.5)*.22,0.);
    col=C0;for(int i=0;i<3;i++){float k=float(i);vec2 o=vec2(asp*(.25+.25*k),.5)+.22*vec2(cos(T+k*2.1),sin(T+k*2.1));
    vec3 cc=i==0?C1:i==1?C2:C3;col=mix(col,cc,smoothstep(.55,0.,length(q-o)));}
    col*=.86+.2*sin(fx*3.1416);col+=.22*pow(1.-fx,14.)+.08*pow(fx,8.);col+=(H(gl_FragCoord.xy)-.5)*.045;`,
        );
    },
    Torch() { },
    DotGrid(x, w, h, t, c, d, r, o) {
        const m = Math.min(w, h),
            gap = m / (30 * d),
            z = Math.max(1, gap * 0.09),
            shape = o.shape || 'dot',
            L: [number, number, number, number][] = [];
        for (let i = 0; i < 8; i++) {
            const px = r() * w,
                py = r() * h,
                p = r(),
                v = Math.max(0, Math.sin(6.2832 * (t + p)));
            L.push([px, py, m * 0.2, v]);
        }
        if (o.ptr) L.push([o.ptr[0] * w, o.ptr[1] * h, m * 0.22, 1]);
        const mark = (a: number, b: number, s: number) => {
            if (shape === 'square') x.fillRect(a - s, b - s, s * 2, s * 2);
            else if (shape === 'cross') {
                x.fillRect(a - s * 2.6, b - s * 0.4, s * 5.2, s * 0.8);
                x.fillRect(a - s * 0.4, b - s * 2.6, s * 0.8, s * 5.2);
            } else {
                x.beginPath();
                x.arc(a, b, s * 1.15, 0, 7);
                x.fill();
            }
        };
        for (let a = (w % gap) / 2; a <= w; a += gap)
            for (let b = (h % gap) / 2; b <= h; b += gap) {
                let v = 0;
                for (const [px, py, R, k] of L) {
                    const e = Math.hypot(a - px, b - py) / R;
                    if (e < 1) v = Math.max(v, (1 - e * e) * k);
                }
                x.fillStyle = c[1];
                x.globalAlpha = 1;
                mark(a, b, z);
                if (v > 0.02) {
                    x.fillStyle = c[2];
                    x.globalAlpha = v * 0.25;
                    mark(a, b, z * 2.6);
                    x.globalAlpha = v;
                    mark(a, b, z * 1.15);
                }
            }
    },
    // every scene exported from extraStyles.ts is registered here automatically
    ...EXTRA_STYLES,
};
