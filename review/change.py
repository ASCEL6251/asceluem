from pathlib import Path
root=Path("asceluem/dist")
file=root/"tour.js"
old=file.read_text(encoding='utf8')
s=old[:old.index('const chapters')]+'''const chapters = [
  ['Overview', 'UEM', 'Jaipur', 'University of Engineering & Management'],
  ['Main building', 'Main', 'building', 'The academic block faces the Jaipur–Sikar road.'],
  ['Courtyard', 'Campus', 'courtyard', 'Students gather here for the morning assembly.'],
  ['Residences', 'Student', 'residences', 'The campus has separate hostels for men and women.'],
  ['Sports', 'Sports', 'grounds', 'Outdoor courts and playing fields sit beside the hostels.'],
  ['Panorama', 'Campus', 'panorama', 'The 32-acre campus stretches back from the highway.']
];
const canvas = $('#scene'), backdrop = $('#backdrop');
const end = chapters.length;
const stop = part => part ? part + .5 : 0;
'''+old[old.index('const menu ='):old.index('// Eight consecutive')]
s=s.replace("let type = 'w', distance, progress, target, active, raf, last, direction = 1;",'let distance, progress, target, active, raf, last, draw, posterKey;').replace('target = 4 *','target = end *').replace('(part ? part + .105 : 0) / 4','stop(part) / end').replace("  still.onload = wake;","  still.loading = 'lazy';").replace("'media/still'","'media/view'").replace('    pump();','    wake();')
s+='''
async function initialize(){
  try {
    const {startFlight}=await import('./flight.js');
    draw=await startFlight(canvas);
    wake();
  } catch(error) {
    console.info('Using illustrated chapter views.', error);
  }
}
canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  canvas.style.visibility='hidden';
  draw=null;
  posterKey=null;
  wake();
});
canvas.addEventListener('webglcontextrestored',initialize);

function resize(){
  const w=canvas.clientWidth, h=canvas.clientHeight;
  const scale=Math.min(devicePixelRatio,2,Math.sqrt(1850000/(w*h)));
  const width=Math.round(w*scale),height=Math.round(h*scale);
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;
  const before=distance;
  distance=Math.max(1,$('#distance').offsetHeight);
  if(before && distance!==before)scrollTo(0,target*distance/end);
  readScroll();
  if(before!==distance)progress=target;
}

function render(now) {
  raf=0;
  const dt=Math.min(now-last || 16,32);
  last=now;
  const delta=target-progress;
  if(Math.abs(delta)>.00006 && !motion.matches){
    progress+=delta*(1-Math.exp(-dt/125));
    wake();
  } else progress=target;
  const part=Math.min(end-1,Math.floor(progress)), local=progress-part;
  const [,name,italic,description]=chapters[part];
  if(draw){
    draw(motion.matches ? stop(part) : progress);
    canvas.style.visibility='visible';
  } else {
    const key=(canvas.width<canvas.height?'portrait':'view')+part;
    if(posterKey!==key){
      posterKey=key;
      const img=new Image();
      img.onload=()=>{
        if(posterKey===key)backdrop.style.backgroundImage='url("'+img.src+'")';
      };
      img.src='media/'+key+'.webp';
    }
    backdrop.style.transform=motion.matches?'none':'scale('+(1+local*.08)+')';
  }
''' + old[old.index('  if(active!==part)'):old.index('  const opacity=blend')]
s+='''  const arrival=part ? smooth(local/.19) : 1;
  const departure=part===end-1 ? 1 : smooth((1-local)/.19);
  copy.style.opacity=motion.matches ? 1 : arrival*departure;
  copy.style.transform=motion.matches ? 'none' : 'translateY('+((departure-arrival)*38)+'px)';
  const done=progress>=end-.04;
  $('#hint').hidden=done;
  $('#replay').hidden=!done;
}
addEventListener('scroll',readScroll,{passive:true});
addEventListener('resize',resize);
motion.addEventListener('change',resize);
resize();
initialize();
'''
file.write_text(s,encoding='utf8')
file=root/'index.html'
s=file.read_text(encoding='utf8').replace('an aerial tour','an animated 3D tour').replace('  <link rel="preload" href="media/still0.webp" as="image">','  <link rel="modulepreload" href="flight.js">').replace('  <canvas','  <div id="backdrop" aria-hidden="true"></div>\n  <canvas').replace('Footage by Arijit Officials','Illustrated campus tour based on the film by Arijit Officials')
file.write_text(s,encoding='utf8')
file=root/'tour.css'
s=file.read_text(encoding='utf8').replace('800vh;height:800svh','1440vh;height:1440svh').replace('300vh;height:300svh','500vh;height:500svh').replace('background:url(media/still0.webp) 55% 20% / cover','overflow:hidden;background:#0a1a22').replace('#scene,main:before','#scene,#backdrop,main:before')
s=s.replace('main:before{content:', '#scene{visibility:hidden;height:100lvh}\n#backdrop{z-index:-3;background:center / cover url(media/view0.webp)}\nmain:before{content:')
a=s.index('@media(orientation:portrait)')
b=s.index('@media(max-width:800px) and (orientation:portrait)')
s=s[:a]+'''@media(orientation:portrait){
 #backdrop{background-image:url(media/portrait0.webp)}
 #scene,#backdrop{height:88lvh}
 main:before{background:linear-gradient(180deg,#061c31ad,transparent 24%,transparent 39%,#0a1a2266 51%,#0a1a22d6 72%,#0a1a22 86%)}
}
'''+s[b:]
s=s.replace(' main{--top:calc(36svh - var(--shot) / 2)}','').replace('data-part="2"','data-part="3"').replace('width:min(73%,1050px)','width:min(80%,1280px)').replace('clamp(14px,2vw,40px)','clamp(13px,1.35vw,26px)').replace('@media(max-width:980px)','@media(max-width:1200px)').replace('@media(max-width:800px){','@media(max-width:980px){').replace('padding:2.7vh 0','padding:1.4vh 0').replace('margin-left:auto;width:26%','margin-left:auto;width:min(26%,12vh);aspect-ratio:16/9').replace('#menu a{margin-top:auto}', '#menu a{margin-top:auto} #menu .bar{flex-shrink:0}')
file.write_text(s,encoding='utf8')
