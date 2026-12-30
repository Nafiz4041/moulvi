// The stitched letter: light crosses the satin thread, from the pointer on a computer, from the scroll on a phone.
// One photo, one small shader. Without WebGL the plain photo stays.
const box = document.querySelector('[data-thread]'), cv = box?.querySelector('canvas'), img = box?.querySelector('img');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl = !still && cv?.getContext('webgl', { antialias: false, powerPreference: 'low-power' });

if (gl) start();
async function start() {
  const pic = new Image(); pic.src = img.src.replace(/-\d+\.webp/, innerWidth < 760 ? '-1100.webp' : '-1672.webp'); await pic.decode();
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec4 fit;uniform vec2 px,l;uniform float asp,on;
  float lum(vec2 u){return dot(texture2D(t,u).rgb,vec3(.3,.59,.11));}
  void main(){
    vec2 u=vec2(v.x,1.-v.y)*fit.xy+fit.zw; vec3 c=texture2D(t,u).rgb;
    vec2 e=px*1.4;
    float gx=lum(u+vec2(e.x,0.))-lum(u-vec2(e.x,0.)), gy=lum(u+vec2(0.,e.y))-lum(u-vec2(0.,e.y));
    float wide=lum(u+vec2(e.x*7.,0.))-lum(u-vec2(e.x*7.,0.)), high=lum(u+vec2(0.,e.y*7.))-lum(u-vec2(0.,e.y*7.));
    vec2 slope=vec2(gx,gy)*2.6+vec2(wide,high)*.55;
    float thread=smoothstep(.34,.62,lum(u))*smoothstep(.02,.16,c.g-c.r*.42);       // ivory thread, not skin or cloth
    vec2 d=(l-u)*vec2(asp,1.); float r=length(d);
    vec3 L=normalize(vec3(d,.34)), N=normalize(vec3(-slope*(1.+thread),1.));
    vec3 L0=normalize(vec3(-.5,-.35,.8));                                          // where the sun stood in the photo
    float now=max(dot(N,L),0.), was=max(dot(N,L0),.18);
    float pool=exp(-r*r*2.6);
    float gleam=pow(max(dot(reflect(-L,N),vec3(0.,0.,1.)),0.),14.)*thread*pool;
    vec3 lit=c*(.55+.8*pool*min(now/was,1.7))+vec3(1.,.86,.62)*gleam*.34;
    lit=clamp(lit,0.,1.); lit=mix(lit,lit*lit*(3.-2.*lit),.18);
    gl_FragColor=vec4(clamp(mix(c,lit,on),0.,1.),1.);
  }`));
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pic);
  for (const [k, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, w);
  const U = (n) => gl.getUniformLocation(p, n), u = { fit: U('fit'), px: U('px'), l: U('l'), asp: U('asp'), on: U('on') };
  const A = pic.width / pic.height; gl.uniform2f(u.px, 1 / pic.width, 1 / pic.height); gl.uniform1f(u.asp, A);

  let fit = [1, 1, 0, 0], want = [.3, .3], at = [.05, .2], on = 0, seen = true, run = false, moved = 0;
  const size = () => {
    const r = cv.getBoundingClientRect(), k = Math.min(devicePixelRatio, innerWidth < 760 ? 1.5 : 1.75);
    cv.width = r.width * k; cv.height = r.height * k; gl.viewport(0, 0, cv.width, cv.height);
    const [ox, oy] = getComputedStyle(img).objectPosition.split(' ').map((s) => parseFloat(s) / 100), a = r.width / r.height;
    fit = a > A ? [1, A / a, 0, (1 - A / a) * oy] : [a / A, 1, (1 - a / A) * ox, 0];
    gl.uniform4f(u.fit, ...fit); go();
  };
  const frame = () => {
    const k = .07; at[0] += (want[0] - at[0]) * k; at[1] += (want[1] - at[1]) * k; on += (1 - on) * .05;
    gl.uniform2f(u.l, ...at); gl.uniform1f(u.on, on); gl.drawArrays(gl.TRIANGLES, 0, 3); cv.classList.add('on');
    run = seen && (Math.abs(want[0] - at[0]) + Math.abs(want[1] - at[1]) + 1 - on > .002);
    if (run) requestAnimationFrame(frame);
  };
  const go = () => { if (!run && seen) { run = true; requestAnimationFrame(frame); } };
  box.addEventListener('pointermove', (e) => {
    const r = cv.getBoundingClientRect(); moved = 1;
    want = [(e.clientX - r.left) / r.width * fit[0] + fit[2], (e.clientY - r.top) / r.height * fit[1] + fit[3]]; go();
  });
  addEventListener('scroll', () => { if (moved && matchMedia('(hover:hover)').matches) return; const q = Math.min(1, scrollY / innerHeight); want = [.42 + q * .5, .3 + q * .3]; go(); }, { passive: true });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }).observe(box);
  let w = 0; new ResizeObserver(() => { if (cv.clientWidth !== w || Math.abs(cv.clientHeight - cv.height / Math.min(devicePixelRatio, 1.75)) > 90) { w = cv.clientWidth; size(); } }).observe(cv);
  want = [.55, .3];
}
