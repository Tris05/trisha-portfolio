"use client";
import { useEffect, useRef, type MutableRefObject } from "react";

const SECONDS_PER_TURN = 60;

// nudge: radians to turn on the next frame. velocity: extra radians per second, which fades out.
export type MoonDrive = { nudge: number; velocity: number };

const VERTEX = `attribute vec2 position;varying vec2 p;void main(){p=position;gl_Position=vec4(position,0.,1.);}`;
const FRAGMENT = `precision highp float;
varying vec2 p;uniform sampler2D map;uniform float spin;uniform float px;
const float PI=3.14159265;
float tone(vec2 uv){return texture2D(map,uv).r;}
void main(){
  float r=length(p);
  float edge=1.-smoothstep(1.-2.*px,1.,r);
  if(edge<=0.){gl_FragColor=vec4(0.);return;}
  vec3 n=vec3(p,sqrt(max(1.-r*r,0.)));
  vec2 uv=vec2(fract((atan(n.x,n.z)+spin)/(2.*PI)+.5),.5-asin(clamp(n.y,-1.,1.))/PI);
  float gx=tone(uv+vec2(.0007,0.))-tone(uv-vec2(.0007,0.));
  float gy=tone(uv-vec2(0.,.0013))-tone(uv+vec2(0.,.0013));
  vec3 l=normalize(vec3(-.55,.38,.74));
  float mu=clamp(dot(n,l)-(gx*l.x+gy*l.y)*1.6,0.,1.);
  float lit=.55*(2.*mu/(mu+n.z+.000001))+.45*mu;
  float albedo=clamp((tone(uv)-.45)*1.25+.47,0.,1.);
  float v=clamp(albedo*(lit*1.12+.025),0.,1.);
  float away=smoothstep(-.1,1.,dot(p,vec2(.8,-.6)));
  float rim=pow(1.-n.z,2.)*away;
  vec3 color=v*vec3(1.02,.985,.975)+vec3(1.,.45,.74)*rim*.8;
  gl_FragColor=vec4(min(color,vec3(1.))*edge,edge);
}`;

export default function RotatingMoon({ className = "", drive }: { className?: string; drive?: MutableRefObject<MoonDrive> }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl");
    if (!gl) { canvas.style.background = "url(/moon.webp) center / contain no-repeat"; return; }

    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const spin = gl.getUniformLocation(program, "spin");
    const px = gl.getUniformLocation(program, "px");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, ready = false, visible = true, angle = 0, last = 0;

    const draw = () => {
      const size = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
      if (!ready || !size) return;
      if (canvas.width !== size) { canvas.width = canvas.height = size; gl.viewport(0, 0, size, size); }
      gl.uniform1f(spin, angle);
      gl.uniform1f(px, 1 / size);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = (time: number) => {
      if (last) {
        const seconds = Math.min((time - last) / 1000, 0.1);
        angle += seconds * (2 * Math.PI / SECONDS_PER_TURN);
        if (drive) {
          angle += drive.current.nudge + drive.current.velocity * seconds;
          drive.current.nudge = 0;
          drive.current.velocity *= Math.exp(-2 * seconds);
        }
        angle %= 2 * Math.PI;
      }
      last = time;
      draw();
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (ready && visible && !still) frame = requestAnimationFrame(tick);
      else draw();
    };

    const image = new Image();
    image.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      // The map must have power-of-two sides (1024x512, 2048x1024) to wrap.
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      ready = true;
      update();
    };
    image.src = "/moon-map.jpg";

    // Stop animating once the hero scrolls out of view.
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    observer.observe(canvas);
    window.addEventListener("resize", draw);
    return () => {
      image.onload = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", draw);
    };
  }, [drive]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
