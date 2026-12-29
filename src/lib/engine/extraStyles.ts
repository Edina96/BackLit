import { shade } from './shader';
import type { StyleRenderer } from '../types';

// t runs 0..1 and every motion uses whole turns of it, so each loop is seamless.
export const LiquidMetal: StyleRenderer = (x, w, h, t, c, d) => {
  shade(x, w, h, t, c, d, `
    vec2 q=(uv-.5)*vec2(asp,1.);
    float e=.004;
    float z=fold(q,T);
    vec3 n=normalize(vec3((z-fold(q+vec2(e,0.),T))/e,(z-fold(q+vec2(0.,e),T))/e,1.));
    vec3 rf=reflect(vec3(0.,0.,-1.),n);
    float cool=exp(-pow((rf.y+.55)*4.2,2.))+.6*exp(-pow((rf.y-.72)*7.,2.));
    float warm=exp(-pow((rf.y+.82)*9.,2.))+.55*exp(-pow((rf.x-.66)*8.,2.));
    float soft=.5+.5*rf.y;
    col=mix(C0,C1,soft*.35);
    col+=mix(C2,vec3(.62,.72,.92),.4)*cool*.8;
    col+=mix(C3,vec3(1.,.8,.52),.65)*warm*.95;
    col+=C3*pow(max(dot(rf,normalize(vec3(-.3,-.75,.6))),0.),40.)*.6;`, `
    float fold(vec2 q,float T){
      vec2 r=vec2(q.x*.87+q.y*.5,q.y*.87-q.x*.5);
      r.y+=.17*sin(r.x*2.6+T)+.07*sin(r.x*5.3-T+1.7);
      r.x+=.12*sin(r.y*3.1-T);
      return .085*sin(r.y*9.+1.4*sin(r.x*1.8+T))+.028*sin(r.y*17.-r.x*3.+T)+.04*sin(r.x*2.3+r.y*4.-T);
    }`);
};

export const GlitchArt: StyleRenderer = (x, w, h, t, c, d) => {
  shade(
    x,
    w,
    h,
    t,
    c,
    d,
    `
      float q = (T / 6.2831853) * 16.0;
      float k = mod(floor(q), 16.0);
      float f = smoothstep(0.6, 1.0, fract(q));
      col = mix(glitchAt(uv, asp, k), glitchAt(uv, asp, mod(k + 1.0, 16.0)), f);
    `,
    `
      float glitchMask(vec2 pos, float bands, float stepT, float shapeMask, float dens) {
        float b = floor(pos.y * bands);
        float n = N(vec2(pos.x * 4.5 + H(vec2(b, stepT)) * 3.0, b * 0.8));
        float stripe = step(0.52, fract(pos.y * (26.0 + 12.0 * dens) + H(vec2(b, 2.1))));
        return clamp(shapeMask * (0.55 + 0.45 * n) * (0.45 + 0.55 * stripe), 0.0, 1.0);
      }
      vec3 glitchAt(vec2 uv, float asp, float stepT) {
      float bands = 18.0 + 14.0 * D;
      float row = floor(uv.y * bands);
      float rSeed = H(vec2(row, stepT));

      float tear = step(0.72, rSeed) * (H(vec2(stepT * 1.7, row)) - 0.5) * 0.22;
      float shift = 0.022 + abs(tear) * 0.35;

      vec2 q = (uv - 0.5) * vec2(asp, 1.0);
      float angle = atan(q.y, q.x);
      float shapeMask = smoothstep(0.36, 0.33, length(q + vec2(tear * 0.6, 0.0)) + 0.04 * sin(angle * 6.0 + T));

      vec3 cyan = C2;
      vec3 magenta = C1;
      vec3 darkBg = C0;

      float mR = glitchMask(vec2(uv.x + tear + shift, uv.y), bands, stepT, shapeMask, D);
      float mG = glitchMask(vec2(uv.x + tear, uv.y), bands, stepT, shapeMask, D);
      float mB = glitchMask(vec2(uv.x + tear - shift, uv.y), bands, stepT, shapeMask, D);

      vec3 glitchMix =
        magenta * mR * 0.85 +
        cyan * mB * 0.85 +
        C3 * mG * 0.35;

      vec2 dotGrid = fract(uv * vec2(36.0, 24.0));
      float dotMask = step(0.78, H(floor(uv * vec2(36.0, 24.0)) + stepT * 0.37)) *
        smoothstep(0.32, 0.12, length(dotGrid - 0.5));
      float barStrip = step(0.94, H(vec2(floor(uv.y * 54.0), stepT))) *
        step(0.45, fract(uv.x * 2.5 + rSeed));

      vec3 col = darkBg + glitchMix;
      col += mix(cyan, magenta, step(0.5, fract(uv.y * 6.0))) * (dotMask * 0.65 + barStrip * 0.7);
      col *= 0.88 + 0.12 * sin(uv.y * R.y * 1.35);
      return col;
      }

    `,
  );
};

export const SparkleWave: StyleRenderer = (x, w, h, t, c, d) => {
  shade(x, w, h, t, c, d, `
    vec2 q=(uv-.5)*vec2(asp,1.);
    col=C0+.05*(1.-uv.y);
    for(int i=0;i<7;i++){
      float f=float(i);
      float y=-.3+f*.13-q.x*.3+.085*sin(q.x*3.-T+f*.35)+.022*sin(q.x*5.5-T+f*.6);
      float wd=.078+.022*sin(q.x*2.6+f*2.);
      float v=(q.y-y)/wd;
      float inside=smoothstep(0.,.04,v)*smoothstep(1.,.96,v);
      vec3 base=(i==0||i==2||i==5)?C1:(i==3?C2:C0+.035);
      float lit=.18+.95*pow(sin(clamp(v,0.,1.)*2.6+.25),3.)*(.75+.25*sin(q.x*4.-T+f));
      col*=1.-.55*exp(-abs(v-1.05)*3.)*step(1.,v);
      col=mix(col,base*lit,inside);
      col+=mix(C2,C3,.5)*exp(-abs(q.y-y)*420.)*(.65+.35*sin(q.x*3.-T+f*2.));
      float dust=exp(-pow((v-1.25)*1.3,2.))*((i==1||i==3||i==6)?1.:.25);
      vec2 g=vec2(q.x,q.y-y)*(95.+35.*D);
      col+=C3*glint(g,f*17.,.87,T)*dust*1.2;
      col+=mix(C2,C3,.4)*glint(g*.42,f*31.+5.,.9,T)*dust;
    }`, `
    float glint(vec2 g,float s,float cut,float T){
      vec2 i=floor(g),l=fract(g)-.5;
      float a=H(i+s),b=H(i+s+7.3);
      l+=(vec2(H(i+s+2.1),b)-.5)*.6;
      return step(cut,a)*smoothstep(.34,0.,length(l))*(.8+.2*sin(T+a*60.));
    }`);
};

export const SpectrumRibbon: StyleRenderer = (x, w, h, t, c, d) => {
  shade(
    x,
    w,
    h,
    t,
    c,
    d,
    `
      vec2 q = (uv - 0.5) * vec2(asp, 1.0);
      vec3 colAcc = vec3(0.0);

      // Stacked thin wave filaments that twist and fold over each other
      float count = 18.0 + 14.0 * D;
      for (int i = 0; i < 32; i++) {
        float fi = float(i);
        if (fi >= count) break;
        float f = fi / count;

        // Overlapping ribbon crest & fold motion (seamless over T = 0..2pi)
        float phase = T + f * 2.4;
        float env = sin(f * 3.1415926);
        float waveY =
          0.32 * sin(q.x * (1.85 + f * 0.55) + phase) * (0.65 + 0.35 * env) +
          0.14 * cos(q.x * 3.4 - T + f * 4.2) +
          0.18 * (f - 0.5) * sin(q.x * 2.2 - T - f * 1.2);

        float dist = abs(q.y - waveY);

        // Crisp luminous filament core + soft silky halo
        float core = exp(-dist * 120.0);
        float glow = exp(-dist * 24.0) * 0.16;

        // Smooth rainbow sweep along X and filament index
        float hue = fract(q.x * 0.42 + f * 0.55 + 0.52);
        vec3 spectrum = 0.5 + 0.5 * cos(6.2831853 * (hue + vec3(0.0, 0.33, 0.67)));

        colAcc += spectrum * (core * 0.32 + glow) * (0.35 + 0.65 * env);
      }

      // Deep black base with subtle vignette so the ribbons glow cleanly
      vec2 vUv = uv * 2.0 - 1.0;
      float vig = clamp(1.0 - 0.18 * dot(vUv, vUv), 0.72, 1.0);
      col = clamp(colAcc * vig, 0.0, 1.0);
    `,
  );
};

export const AzureFlow: StyleRenderer = (x, w, h, t, c, d) => {
  shade(x, w, h, t, c, d, `
    vec2 q=(uv-.5)*vec2(asp,1.);
    col=C0;
    for(int i=0;i<5;i++){
      float f=float(i);
      float mid=.05-.07*q.x+.17*sin(q.x*3.1-T+f*.5)+.05*sin(q.x*5.7+T+f*1.9);
      float wd=.01+.065*abs(sin(q.x*2.2+f*1.4-T));
      float a=q.y-(mid-wd),b=q.y-(mid+wd);
      float body=smoothstep(-.004,.004,a)*smoothstep(.004,-.004,b);
      vec3 tint=mix(C1,C2,fract(f*.37));
      col+=tint*body*(.08+.22*pow(abs(q.y-mid)/wd,3.));
      col+=mix(C2,C3,.35)*(exp(-abs(a)*330.)*.6+exp(-abs(b)*520.)*.3);
    }
    float near=exp(-pow((q.y-.02+.07*q.x-.15*sin(q.x*3.1-T+1.))*6.5,2.))*smoothstep(.95,.3,abs(q.x));
    for(int k=0;k<2;k++){
      float sc=k==0?70.+30.*D:22.;
      vec2 g=q*sc,i=floor(g),l=fract(g)-.5;
      float r=H(i+float(k)*19.);
      l+=(vec2(H(i+3.),H(i+9.))-.5)*.5;
      float dt=smoothstep(k==0?.25:.4,0.,length(l))*step(k==0?.86:.9,r);
      col+=mix(C2,C3,H(i+1.))*dt*near*(.65+.35*sin(T*2.+r*70.))*1.3;
    }`);
};
