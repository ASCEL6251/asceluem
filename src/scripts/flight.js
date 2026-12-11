var e = [
  [-34, 31, 98, -7, 12, 0, 0.7, 1.13],
  [-15, 28, 92, -5, 12, 2, 0.71, 1.13],
  [-3, 15.8, 36, 0, 11, 13, 0.66, 1.04],
  [1, 18.5, 47, 0, 9.6, 13, 0.72, 0.99],
  [-6, 36, 21, -7, 6, -14, 0.84, 1.08],
  [-13, 59, -21, -11, 1, -32, 0.72, 0.89],
  [-30, 46, -50, -8, 6, -84, 0.84, 1.04],
  [-44, 53, -102, 0, 3, -151, 0.82, 1.11],
  [-22, 37, -103, 4, 4, -146, 0.92, 1.18],
  [47, 23, -102, 20, 1, -108, 0.84, 1.03],
  [118, 50, -43, 2, 7, -79, 0.84, 1.12],
  [150, 49, 39, -21, 14, -19, 0.74, 1.19],
  [220, 104, 83, -15, 16, -31, 0.8, 1.19],
];
function t(t) {
  let n = Math.min(e.length - 2, Math.floor(t * 2)),
    r = t * 2 - n,
    i = e[Math.max(0, n - 1)],
    a = e[n],
    o = e[n + 1],
    s = e[Math.min(n + 2, e.length - 1)];
  return a.map(
    (e, t) =>
      e +
      (o[t] - e) * r * r * (3 - 2 * r) +
      0.5 * r * (1 - r) * ((o[t] - i[t]) * (1 - r) - (s[t] - e) * r),
  );
}
var n = (e) => {
    let t = Math.hypot(...e);
    return e.map((e) => e / t);
  },
  r = `float roadCenter(float x){ return 54.-63.*smoothstep(155.,535.,-x); }`,
  i = `
in vec3 position, color, style;
in vec2 leafOffset;
uniform vec3 eye, right, up, ahead;
uniform vec2 lens;
uniform float offsetY, progress;
out float elmPitch;
out vec3 base, point, coord, shadowUV;
vec3 lightProjection(vec3 p) {
  return vec3((p.x-p.y*.39)/150., (p.z-p.y*.54+79.)/161., .8-p.y/33.);
}
${r}
void main(){
  point=position; coord=style; base=color;
  elmPitch=0.;
  if(style.x==11. || style.x==17.){
#ifdef SHADOW
    vec3 facing=normalize(vec3(.39,1.,.54));
#else
    vec3 facing=normalize(eye-position);
#endif
    vec3 across=normalize(vec3(facing.z,0.,-facing.x)+vec3(.00001,0.,0.));
    if(style.x==17.)elmPitch=asin(clamp(facing.y,0.,1.))*1.27323954;
    vec3 above=cross(facing,across);
    point+=across*leafOffset.x+above*leafOffset.y;
  }
  if(style.x==8.){
    float center=roadCenter(point.x);
    point.x+=progress*(point.z<center?42.:-39.);
    point.z+=roadCenter(point.x)-center;
  }
  if(style.x==9.){
    point.x-=progress*27.;
    point.z-=progress*15.;
    point.y+=sin(progress*2.)*4.+style.y*.45*sin(progress*32.+style.z);
  }
  if(style.x==10.){
    float t=clamp((progress-4.2)*2.5,0.,1.);
    float fall=clamp((progress-4.6)*7.,0.,1.);
    point+=vec3(t*5.49,t*1.1+7.9*t*(1.-t)-fall*(2.+.8*fall),-3.*t);
  }
  shadowUV=lightProjection(point);
#ifdef SHADOW
  gl_Position=vec4(shadowUV,1.);
#else
  vec3 p=point-eye;
  float z=dot(p,ahead);
  vec2 xy=vec2(dot(p,right),dot(p,up))*lens;
  gl_Position=vec4(xy.x,xy.y+offsetY*z,1.001*z-3.6,z);
#endif
}`,
  a = `
in float elmPitch;
uniform sampler2D elms;
vec4 sampleElm(vec2 uv){
  float row=min(floor(elmPitch),1.);
  vec2 at=vec2(uv.x,(uv.y+row)/3.);
  vec4 a=texture(elms,at), b=texture(elms,at+vec2(0.,1./3.));
  return mix(a,b,smoothstep(row,row+1.,elmPitch));
}`,
  o = `
in vec3 base, point, coord, shadowUV;
${a}
uniform sampler2D brush, atlas, foliage;
uniform highp sampler2DShadow shadows;
uniform vec3 eye;
out vec4 pixel;
${r}
void main(){
  int kind=int(coord.x+.5);
  vec3 c=base;
  vec2 p=point.xz+point.y*vec2(.56,.85);
  float grain=texture(brush,p*.071).r-.5;
  if(kind==17){
    vec4 elm=sampleElm(coord.yz);
    if(elm.a<.4)discard;
    c*=elm.rgb;
  }else if(kind==11){
    vec4 leaf=texture(foliage,coord.yz);
    if(leaf.a<.39)discard;
    c*=leaf.rgb;
  }else if(kind==1){
    float mottling=texture(brush,p*.26).r-.5;
    c*=1.+grain*.52+mottling*.64;
  }else if(kind==2)c*=1.+grain*.17;
  else if(kind==3){
    float rib=point.x*2.8;
    float seams=pow(.5+.5*cos(point.x*3.1),18.)*(1.-smoothstep(.1,.46,fwidth(rib)));
    c*=1.+.10*sin(6.283*rib)*(1.-smoothstep(.15,.48,fwidth(rib)))-seams*.064+grain*.09;
    c=mix(c,vec3(.45,.65,.75),.09+grain*.1);
  }else if(kind>=4 && kind<=6){
    vec2 uv=coord.yz;
    if(kind==4)uv.y=uv.y*.125;
    if(kind==5)uv.y=.125+uv.y*.125;
    if(kind==6)uv.y=.25+uv.y*.75;
    c=texture(atlas,uv).rgb;
  }else if(kind==7){
    float tile=texture(brush,(floor(p/vec2(53.,35.))+.5)*.071).r;
    c=mix(vec3(.39,.44,.21),vec3(.82,.68,.47),smoothstep(.25,.75,tile));
    c*=.81+texture(brush,p*.008).r*.37+grain*.28;
  }else if(kind==12){
    float coarse=texture(brush,vec2(p.x*.17,p.y*.13)).r-.5;
    float runoff=texture(brush,vec2((point.x+point.z)*.55,point.y*.043)).r-.5;
    float soil=.14*(1.-smoothstep(.12,1.4,point.y));
    c*=(1.-soil+grain*.10+coarse*.10+runoff*.19);
  }else if(kind==13){
    float pane=smoothstep(.08,.79,coord.z);
    float reflection=.5+.5*sin((point.x+point.z)*.35+eye.x*.018);
    c+=vec3(.12,.18,.21)*pane*(.32+.44*reflection);
  }else if(kind==14){
    vec2 tile=vec2(point.x*3.4,point.z*6.7);
    tile.x+=mod(floor(tile.y),2.)*.5;
    vec2 seam=abs(fract(tile)-.5);
    float joint=smoothstep(.43,.49,max(seam.x,seam.y));
    joint*=1.-smoothstep(.18,.73,max(fwidth(tile.x),fwidth(tile.y)));
    c*=.95+grain*.23-joint*.17;
  }else if(kind==15){
    float wear=texture(brush,point.xz*.09).r-.5;
    float wheel=smoothstep(.09,1.85,abs(mod((point.z-roadCenter(point.x)),4.85)-2.425));
    c*=1.+grain*.14+wear*.35+wheel*.11;
  }else if(kind==16)c=texture(atlas,vec2(coord.y, .225+coord.z*.025)).rgb;
  else c*=1.+grain*.055;
  vec3 sampleAt=shadowUV*.5+.5;
  if(all(lessThan(abs(shadowUV.xy),vec2(.998)))){
    sampleAt.z-=.0025+min(.0025,fwidth(sampleAt.z));
    float sun=texture(shadows,sampleAt);
    sun+=texture(shadows,sampleAt+vec3(.00072,.0006,0.));
    sun+=texture(shadows,sampleAt+vec3(-.00066,.00049,0.));
    sun+=texture(shadows,sampleAt+vec3(-.00012,-.00079,0.));
    vec3 ambient=c*vec3(.53,.59,.66)+vec3(.012,.019,.022);
    if(kind==11 || kind==17)ambient=c*vec3(.61,.66,.65);
    c=mix(ambient,c*vec3(1.025,1.01,.965),sun*.25);
  }
  float dist=distance(point,eye);
  float mist=1.-exp(-dist*.00018-max(dist-215.,0.)*.00157);
  vec3 haze=vec3(.695,.774,.815);
  pixel=vec4(mix(c,haze,mist),1.);
}`,
  s = `
uniform vec3 right, up, ahead;
uniform vec2 lens;
uniform float offsetY;
out vec3 ray;
void main(){
  vec2 p=gl_VertexID==0?vec2(-1.,-1.):gl_VertexID==1?vec2(3.,-1.):vec2(-1.,3.);
  ray=ahead+p.x/lens.x*right+(p.y-offsetY)/lens.y*up;
  gl_Position=vec4(p,.9999999,1.);
}`,
  c = `
in vec3 ray;
uniform sampler2D panorama;
out vec4 pixel;
void main(){
  vec3 r=normalize(ray);
  pixel=texture(panorama,vec2(.53+atan(r.x,-r.z)*.38,clamp(1.-r.y*1.36,.002,.998)));
}`;
function l() {
  let e = document.createElement(`canvas`);
  e.width = e.height = 1024;
  let t = e.getContext(`2d`);
  function n(e, n, r, i, a) {
    ((t.fillStyle = a), t.fillRect(e, n, r, i));
  }
  ((t.textAlign = `center`),
    (t.textBaseline = `middle`),
    n(0, 0, 1024, 128, `#b63739`),
    (t.font = `bold 88px Arial`),
    (t.fillStyle = `white`),
    t.fillText(`UNIVERSITY OF ENGINEERING & MANAGEMENT (UEM)`, 512, 70, 986),
    n(0, 128, 1024, 128, `#19407a`),
    (t.font = `900 134px Arial`),
    (t.fillStyle = `white`),
    t.save(),
    t.scale(2.75, 1),
    t.fillText(`UEM`, 512 / 2.75, 199),
    t.restore(),
    n(0, 230, 1024, 26, `#19407a`),
    n(70, 234, 884, 18, `#152e2d`),
    (t.fillStyle = `#dac7a5`),
    t.fillRect(295, 237, 434, 2),
    t.fillRect(342, 247, 340, 2),
    t.translate(512, 640),
    t.scale(1024 / 34, 38.4),
    n(-17, -10, 34, 20, `#619c91`),
    n(-14, -7.5, 28, 15, `#568fbc`),
    (t.strokeStyle = `#fff6d7`),
    (t.lineWidth = 0.11));
  function r(e, n, r = 0, i = Math.PI * 2) {
    (t.beginPath(), t.arc(e, 0, n, r, i), t.stroke());
  }
  for (let e = 0; e < 2; e++) {
    (n(-14, -2.45, 5.8, 4.9, `#ae6453`),
      t.strokeRect(-14, -2.45, 5.8, 4.9),
      r(-8.2, 1.8),
      r(-12.43, 6.75, -Math.PI / 2, Math.PI / 2));
    for (let e of [-6.75, 6.75]) n(-14, e, 1.57, 0.11, `white`);
    t.rotate(Math.PI);
  }
  return (
    n(-0.05, -7.5, 0.1, 15, `white`),
    r(0, 1.8),
    t.strokeRect(-14, -7.5, 28, 15),
    e
  );
}
async function u(e) {
  let r = e.getContext(`webgl2`, { alpha: !1, antialias: !0 });
  if (!r) throw Error(`WebGL unavailable`);
  function u(e, t) {
    let n = r.createProgram();
    for (let [i, a] of [
      [r.VERTEX_SHADER, e],
      [r.FRAGMENT_SHADER, t],
    ]) {
      let e = r.createShader(i);
      if (
        (r.shaderSource(
          e,
          `#version 300 es
precision highp float;
` + a,
        ),
        r.compileShader(e),
        !r.getShaderParameter(e, r.COMPILE_STATUS))
      ) {
        let t = r.getShaderInfoLog(e);
        throw (r.deleteShader(e), r.deleteProgram(n), Error(t));
      }
      (r.attachShader(n, e), r.deleteShader(e));
    }
    return (
      [`position`, `color`, `style`, `leafOffset`].forEach((e, t) =>
        r.bindAttribLocation(n, t, e),
      ),
      r.linkProgram(n),
      { handle: n, uniforms: {} }
    );
  }
  let d = u(i, o),
    f = u(
      `#define SHADOW
` + i,
      `
    ${a}
    in vec3 coord;
    uniform sampler2D foliage;
    void main(){
      if(coord.x==17. && sampleElm(coord.yz).a<.4)discard;
      if(coord.x==11. && texture(foliage,coord.yz).a<.42)discard;
    }`,
    ),
    p = u(s, c),
    m = new Promise((e, t) => {
      let n = new Worker(new URL("./model.js", import.meta.url), {
        type: `module`,
      });
      ((n.onerror = t), (n.onmessage = (t) => e(t.data)));
    });
  function h(e, t) {
    r.activeTexture(r.TEXTURE0 + e);
    let n = r.createTexture();
    return (
      r.bindTexture(r.TEXTURE_2D, n),
      t &&
        (r.texImage2D(r.TEXTURE_2D, 0, r.RGBA, r.RGBA, r.UNSIGNED_BYTE, t),
        r.generateMipmap(r.TEXTURE_2D),
        r.texParameteri(
          r.TEXTURE_2D,
          r.TEXTURE_MIN_FILTER,
          r.LINEAR_MIPMAP_LINEAR,
        )),
      n
    );
  }
  async function g(e, t) {
    let n = new Image();
    ((n.src = `media/` + e), await n.decode(), h(t, n));
  }
  let [_] = await Promise.all([
    m,
    g(`brush.png`, 0),
    g(`sky.webp`, 1),
    g(`foliage.webp`, 4),
    g(`elm.webp`, 5),
  ]);
  h(2, l());
  for (let { handle: e, uniforms: t } of [d, p, f]) {
    if (!r.getProgramParameter(e, r.LINK_STATUS))
      throw Error(r.getProgramInfoLog(e));
    (r.useProgram(e),
      [`brush`, `panorama`, `atlas`, `shadows`, `foliage`, `elms`].forEach(
        (t, n) => r.uniform1i(r.getUniformLocation(e, t), n),
      ));
    for (let n of [
      `eye`,
      `right`,
      `up`,
      `ahead`,
      `lens`,
      `offsetY`,
      `progress`,
    ])
      t[n] = r.getUniformLocation(e, n);
  }
  let v = r.createBuffer(),
    y = _.vertices.length / 11;
  (r.bindBuffer(r.ARRAY_BUFFER, v),
    r.bufferData(r.ARRAY_BUFFER, _.vertices, r.STATIC_DRAW),
    (_.vertices = null));
  for (let e = 0; e < 4; e++)
    (r.enableVertexAttribArray(e),
      r.vertexAttribPointer(e, e === 3 ? 2 : 3, r.FLOAT, !1, 44, e * 12));
  let b = h(3),
    x = 2048;
  (r.texStorage2D(r.TEXTURE_2D, 1, r.DEPTH_COMPONENT24, x, x),
    r.texParameteri(
      r.TEXTURE_2D,
      r.TEXTURE_COMPARE_MODE,
      r.COMPARE_REF_TO_TEXTURE,
    ),
    r.texParameteri(r.TEXTURE_2D, r.TEXTURE_MIN_FILTER, r.LINEAR));
  let S = r.createFramebuffer();
  return (
    r.bindFramebuffer(r.FRAMEBUFFER, S),
    r.framebufferTexture2D(
      r.FRAMEBUFFER,
      r.DEPTH_ATTACHMENT,
      r.TEXTURE_2D,
      b,
      0,
    ),
    r.viewport(0, 0, x, x),
    r.enable(r.DEPTH_TEST),
    r.clear(r.DEPTH_BUFFER_BIT),
    r.useProgram(f.handle),
    r.enable(r.POLYGON_OFFSET_FILL),
    r.polygonOffset(1.3, 1),
    r.drawArrays(r.TRIANGLES, 0, _.staticCount),
    r.disable(r.POLYGON_OFFSET_FILL),
    r.bindFramebuffer(r.FRAMEBUFFER, null),
    r.deleteFramebuffer(S),
    function (i) {
      let [a, o, s, c, l, u, f, m] = t(i),
        h = [a, o, s],
        g = n([c - a, l - o, u - s]),
        _ = n([-g[2], 0, g[0]]),
        v = [-_[2] * g[1], Math.hypot(g[0], g[2]), _[0] * g[1]],
        b = e.width / e.height,
        x = Math.max(m, Math.min(1.68, f * b));
      (r.viewport(0, 0, e.width, e.height), r.clear(r.DEPTH_BUFFER_BIT));
      for (let { handle: e, uniforms: t } of [d, p]) {
        (r.useProgram(e),
          r.uniform3fv(t.eye, h),
          r.uniform3fv(t.ahead, g),
          r.uniform3fv(t.up, v),
          r.uniform3fv(t.right, _),
          r.uniform2f(t.lens, 2 / x, (b * 2) / x));
        let n = Math.max(0, 1 - i / 1.5) * 0.14;
        (r.uniform1f(t.offsetY, b < 1 ? 0.24 : 0.01 + n),
          r.uniform1f(t.progress, i),
          r.drawArrays(r.TRIANGLES, 0, e === d.handle ? y : 3));
      }
    }
  );
}
export { u as startFlight };
