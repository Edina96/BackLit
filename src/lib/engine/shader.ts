interface ShaderCache {
  cv: HTMLCanvasElement;
  g: WebGLRenderingContext;
  programs: Map<string, WebGLProgram>;
}

let cache: ShaderCache | null = null;

function getCache(): ShaderCache | null {
  if (typeof document === 'undefined') return null;
  if (cache) return cache;

  const cv = document.createElement('canvas');
  const g = cv.getContext('webgl', { preserveDrawingBuffer: true });
  if (!g) return null;

  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);

  cache = { cv, g, programs: new Map() };
  return cache;
}

export function shade(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  colors: [string, string, string, string],
  density: number,
  main: string,
  lib = '',
                      ): void {
                          const s = getCache();
                          if (!s) return;
                          
                          const { cv, g, programs } = s;
                          const key = main + lib;
                          let program = programs.get(key);
                          
                          if (!program) {
                              program = g.createProgram();
                              if (!program) return;
                              
                              const addShader = (type: number, source: string) => {
                                  const shader = g.createShader(type);
                                  if (!shader) return;
                                  g.shaderSource(shader, source);
                                  g.compileShader(shader);
                                  if (!g.getShaderParameter(shader, g.COMPILE_STATUS)) {
                                      throw new Error('Shader: ' + g.getShaderInfoLog(shader));
                                  }
                                  g.attachShader(program!, shader);
                              };
                              
                              addShader(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}');
                              addShader(
                                        g.FRAGMENT_SHADER,
                                        `precision highp float;uniform vec2 R;uniform float T,D;uniform vec3 C0,C1,C2,C3;float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}${lib}void main(){vec2 uv=gl_FragCoord.xy/R;uv.y=1.-uv.y;float asp=R.x/R.y;vec2 p=uv*vec2(asp,1.),L=vec2(cos(T),sin(T));vec3 col=C0;${main}gl_FragColor=vec4(col,1.);}`,
                                        );
                              g.linkProgram(program);
                              programs.set(key, program);
                          }
                          
                          const rawDpr = typeof window === 'undefined' ? 1 : Math.max(1, window.devicePixelRatio || 1);
                          const scaleX = ctx.getTransform?.().a || rawDpr;
                          const dpr = Math.max(1, scaleX);
                          const pw = Math.max(1, Math.round(w * dpr));
                          const ph = Math.max(1, Math.round(h * dpr));
                          
                          if (cv.width !== pw || cv.height !== ph) {
                              cv.width = pw;
                              cv.height = ph;
                          }
                          
                          g.viewport(0, 0, pw, ph);
                          g.useProgram(program);
                          
                          const attr = g.getAttribLocation(program, 'a');
                          g.enableVertexAttribArray(attr);
                          g.vertexAttribPointer(attr, 2, g.FLOAT, false, 0, 0);
                          
                          const uniform = (name: string) => g.getUniformLocation(program!, name);
                          g.uniform2f(uniform('R'), pw, ph);
                          g.uniform1f(uniform('T'), t * 6.2831853);
                          g.uniform1f(uniform('D'), density);
                          
                          colors.forEach((hex, idx) => {
                              g.uniform3f(
                                          uniform('C' + idx),
                                          parseInt(hex.slice(1, 3), 16) / 255,
                                          parseInt(hex.slice(3, 5), 16) / 255,
                                          parseInt(hex.slice(5, 7), 16) / 255,
                                          );
                          });
                          
                          g.drawArrays(g.TRIANGLES, 0, 3);
                          const prevSmooth = ctx.imageSmoothingEnabled;
                          ctx.imageSmoothingEnabled = false;
                          ctx.drawImage(cv, 0, 0, w, h);
                          ctx.imageSmoothingEnabled = prevSmooth;
                      }
