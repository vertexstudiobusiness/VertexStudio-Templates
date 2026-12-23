// A fluted glass ring around the studio. Orthographic projection gives each
// visible fragment a tube normal without a mesh or a full-screen ray march.
(() => {
  const canvas = $('.halo canvas');
  const hero = $('.hero');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const desk = $('.desk');
  const vertex = `#version 300 es
  out vec2 coord;
  void main() {
    coord = vec2(gl_VertexID==1 ? 3. : -1., gl_VertexID==2 ? 3. : -1.);
    gl_Position = vec4(coord,0.,1.);
  }`;
  const fragment = `#version 300 es
  precision highp float;
  in vec2 coord;
  uniform vec2 turn;
  out vec4 color;
  void main(){
    vec2 p = coord;
    float a = atan(p.y,p.x);
    float wave = 3.*a+turn.x;
    float tube = .125+.041*cos(wave);
    float x = (length(p)-.79-.033*sin(wave))/tube;
    float aa = fwidth(x);
    if(abs(x)>1.) discard;
    float z = sqrt(1.-x*x);
    float ribs = 12.*a+28.*asin(clamp(x,-1.,1.))+3.*turn.x;
    float k = .13*sin(ribs)*(1.-smoothstep(1.,3.,fwidth(ribs)));
    vec2 axis=normalize(p);
    vec3 n = normalize(vec3(axis*x+vec2(-axis.y,axis.x)*k,z));
    vec3 r = reflect(vec3(0,0,-1),n);
    float light = dot(r,normalize(vec3(-.6+turn.y,.9,.35)));
    float glint = pow(max(0.,1.-abs(light-.48)),18.);
    vec3 base = mix(vec3(.015,.18,.17),vec3(.32,.85,.70),.5+.47*sin(8.*light+.8*wave));
    base += .35*pow(1.-z,2.)+.06*z+.38*k;
    base += vec3(1.,.8,.44)*pow(max(0.,1.-abs(x+.78)),30.);
    base += vec3(.8,1.,1.)*glint;
    float alpha = (1.-smoothstep(1.-aa,1.,abs(x)))*.93;
    color = vec4(clamp(base,0.,1.)*alpha,alpha);
  }`;

  function renderer() {
    const gl = canvas.getContext('webgl2',{depth:false, antialias:false});
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    const turn = gl.getUniformLocation(program,'turn');
    return (angle,light) => {
      const size = Math.min(1000,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.5)));
      if (canvas.width!==size) canvas.width=canvas.height=size;
      gl.viewport(0,0,size,size);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(turn,angle,light);
      gl.drawArrays(gl.TRIANGLES,0,3);
    };
  }

  let draw, visible=false, frame=0;
  const state = {angle:0,light:0};
  function schedule(){
    if (!frame && visible && !document.hidden && !reduce.matches && !navigator.connection?.saveData)
      frame=requestAnimationFrame(paint);
  }
  function paint(){
    frame=0;
    if (!visible || reduce.matches || document.hidden) return;
    if (draw===undefined) draw=renderer();
    if (!draw) return;
    const rect=hero.getBoundingClientRect();
    const travel=Math.max(0,-rect.top/rect.height);
    draw(state.angle+travel*3,state.light);
    canvas.parentElement.classList.add('lit');
  }
  canvas.addEventListener('webglcontextlost',()=>{
    draw=null;
    canvas.parentElement.classList.remove('lit');
  });
  if (!('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    schedule();
  }).observe(hero);
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  document.addEventListener('visibilitychange',schedule);
  reduce.addEventListener('change',schedule);
  new MutationObserver(()=>{
    state.light=(parseFloat($('#screen').style.top)-25.6)*.18 || 0;
    schedule();
  }).observe($('#computer'),{attributes:true,attributeFilter:['src']});

  if (!window.gsap) return;
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
    if (scrollY || location.hash) return;
    gsap.from('.bar > *, nav button',{y:-18,opacity:.2,stagger:.08,duration:1.1,ease:'power3.out'});
    gsap.from('.desk',{rotationY:-24,y:30,scale:.84,duration:1.65,ease:'power3.out'});
    gsap.from(state,{angle:-3.4,duration:2,ease:'power2.out',onUpdate:schedule});
  });
})();
