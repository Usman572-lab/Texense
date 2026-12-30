import * as THREE from "three";
import { createSystemCore, disposeModel } from "../src/components/three/model";
import { services, stages } from "../src/lib/content";

declare const TX_CONTACT_EMAIL: string;
declare global { interface Window { TX_PAGES: Record<string, string>; TX_POSTER: string } }
const root = document.querySelector<HTMLElement>("#preview-root")!;
let cleanup = () => {};
let selected: number | null = null;
let focused: number | null = null;
let progress = 0;
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
const stateNames = ["Assembly", "Product engineering", "Cloud platforms", "AI & automation", "Experience engineering"];
const icons = {
  pause: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 5v14M16 5v14"/></svg>',
  play: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m7 4 14 8-14 8z"/></svg>',
};
function links() {
  document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]').forEach(a => {
    const href = a.getAttribute("href")!;
    a.setAttribute("href", "#"+href);
  });
}
function updateState() {
  const index = focused === null ? Math.min(4, Math.floor(progress * 5)) : focused + 1;
  const label = root.querySelector(".stage-state > span:last-child");
  if (label && label.textContent !== "Static view") label.textContent = stateNames[index];
  root.querySelectorAll(".state-bars b").forEach((b, i) => b.classList.toggle("lit", i === index));
}
function mountCore() {
  const stage = root.querySelector<HTMLElement>(".core-stage");
  const viewport = root.querySelector<HTMLElement>(".stage-viewport");
  const story = root.querySelector<HTMLElement>(".system-story");
  if (!stage || !viewport || !story) return () => {};
  const poster = viewport.querySelector<HTMLElement>(".poster")!;
  const abort = new AbortController();
  const signal = abort.signal;
  let renderer: THREE.WebGLRenderer | null = null;
  let model: ReturnType<typeof createSystemCore> | null = null;
  let scene: THREE.Scene | null = null;
  let environment: THREE.WebGLRenderTarget | null = null;
  let texture: THREE.CanvasTexture | null = null;
  let camera: THREE.PerspectiveCamera | null = null;
  let frame = 0, visible = true, last = 0;
  let px = 0, py = 0, dx = 0, dy = 0;
  let drag: {x:number;y:number} | null = null;
  let x = .42, y = -.55, z = -.18;
  const layer = document.createElement("div");
  layer.className = "canvas-layer";
  layer.setAttribute("aria-hidden", "true");
  const resize = () => {
    if (!renderer || !camera) return;
    const {width, height} = viewport.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height; camera.updateProjectionMatrix();
  };
  const scroll = () => {
    const rect = story.getBoundingClientRect();
    progress = Math.max(0, Math.min(1, -rect.top / rect.height));
    updateState();
  };
  const draw = (time: number) => {
    frame = 0;
    if (!renderer || !scene || !camera || !model || paused || !visible) return;
    const t = 1 - Math.exp(-Math.min(.05, (time-last)/1000 || .016)*5); last = time;
    const p = Math.min(.9, focused === null ? progress : [.2,.4,.6,.78][focused]);
    const keys = [[0,0,0,0,0,0],[.18,.72,.12,.04,-.08,0],[.36,.66,.48,.14,-.24,0],[.54,.58,.34,.54,-.38,0],[.72,.4,.22,.34,-.16,.14],[.9,0,0,0,0,0]];
    const end = Math.max(1, keys.findIndex(k => k[0] >= p));
    const a = keys[end-1], b = keys[end], f = (p-a[0])/(b[0]-a[0]);
    const val = (i:number) => a[i]+(b[i]-a[i])*f;
    x += (.42 + py*.1 + dy-x)*t; y += (-.55+px*.12+dx+val(1)*.18-y)*t; z += (-.18+val(1)*.12-z)*t;
    model.root.rotation.set(x,y,z);
    model.front.position.z += (val(1)-model.front.position.z)*t;
    model.frame.position.z += (val(2)-model.frame.position.z)*t;
    model.inner.position.z += (val(3)-model.inner.position.z)*t;
    model.rear.position.z += (val(4)-model.rear.position.z)*t;
    model.front.rotation.z += (val(5)-model.front.rotation.z)*t;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  };
  const start = () => {
    if (!renderer || paused || !visible) return;
    if (!layer.isConnected) viewport.append(layer);
    poster.classList.add("poster-hidden");
    if (!frame) { last = 0; frame = requestAnimationFrame(draw); }
  };
  const stop = () => { cancelAnimationFrame(frame); frame = 0; };
  const unavailable = () => {
    stop(); poster.classList.remove("poster-hidden"); layer.remove();
    const label = stage.querySelector(".stage-state > span:last-child");
    if (label) label.textContent = "Static view";
    stage.querySelector('[aria-label="Pause 3D motion"], [aria-label="Enable 3D motion"]')?.remove();
  };
  const motionButton = stage.querySelector<HTMLButtonElement>(".stage-controls button");
  const syncMotion = () => {
    if (motionButton) {
      motionButton.setAttribute("aria-label", paused ? "Enable 3D motion" : "Pause 3D motion");
      motionButton.title = paused ? "Enable motion" : "Pause motion";
      motionButton.innerHTML = paused ? icons.play : icons.pause;
    }
    if (paused) { stop(); poster.classList.remove("poster-hidden"); layer.remove(); }
    else start();
  };
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setClearColor(0,0);
    layer.append(renderer.domElement);
    renderer.domElement.addEventListener("webglcontextlost", e => { e.preventDefault(); unavailable(); }, {signal});
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(38,1,.1,60); camera.position.z = 8.6;
    scene.add(new THREE.AmbientLight(0xffffff,.55));
    for (const [color, intensity, pos] of [
      [0xf5f3eb,3.2,[-3,5,5]], [0xc3cbd0,2.2,[4,1,-3]], [0xe1e1da,.65,[-4,-2,1]]
    ] as [number,number,number[]][]) {
      const light = new THREE.DirectionalLight(color,intensity);
      light.position.set(pos[0],pos[1],pos[2]); scene.add(light);
    }
    const c = document.createElement("canvas"); c.width=512; c.height=256;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle="#252627"; ctx.fillRect(0,0,512,256);
    const gradient=ctx.createLinearGradient(0,0,0,180);
    gradient.addColorStop(0,"#bfc2c1");gradient.addColorStop(.42,"#737675");gradient.addColorStop(1,"#252627");
    ctx.fillStyle=gradient;ctx.fillRect(0,0,512,180);
    ctx.fillStyle="#eeeeea";ctx.fillRect(35,32,130,52);
    ctx.fillStyle="#a7afaf";ctx.fillRect(320,48,76,104);
    texture = new THREE.CanvasTexture(c);texture.mapping=THREE.EquirectangularReflectionMapping;texture.colorSpace=THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(renderer);
    environment=pmrem.fromEquirectangular(texture); pmrem.dispose();
    scene.environment=environment.texture;scene.environmentIntensity=.85;
    model=createSystemCore();scene.add(model.root);
    resize();
    motionButton?.addEventListener("click", () => { paused=!paused; syncMotion(); }, {signal});
    syncMotion();
  } catch { unavailable(); }
  const observer = new IntersectionObserver(([entry]) => {
    visible=entry.isIntersecting;
    if (visible) start(); else stop();
  }, {rootMargin:"100px"});
  observer.observe(stage);
  const sizeObserver = new ResizeObserver(resize); sizeObserver.observe(viewport);
  viewport.addEventListener("pointerdown", e => {
    if (paused || !renderer) return;
    drag={x:e.clientX,y:e.clientY};viewport.setPointerCapture(e.pointerId);
  }, {signal});
  viewport.addEventListener("pointermove", e => {
    if (paused) return;
    const r=viewport.getBoundingClientRect();
    px=((e.clientX-r.left)/r.width-.5)*2;py=((e.clientY-r.top)/r.height-.5)*2;
    if(drag){dx+=(e.clientX-drag.x)*.008;dy=Math.max(-1.1,Math.min(1.1,dy+(e.clientY-drag.y)*.008));drag={x:e.clientX,y:e.clientY};}
  }, {signal});
  for(const event of ["pointerup","pointercancel"]) viewport.addEventListener(event,()=>{drag=null;},{signal});
  viewport.addEventListener("pointerleave",()=>{px=0;py=0;},{signal});
  window.addEventListener("scroll",scroll,{passive:true,signal});
  window.addEventListener("resize",resize,{signal});
  stage.addEventListener("click",e=>{
    const button=(e.target as Element).closest('[aria-label="Reset model rotation"]');
    if(button){dx=0;dy=0;px=0;py=0;button.remove();}
  },{signal});
  viewport.addEventListener("pointerup",()=>{
    if((dx||dy) && !stage.querySelector('[aria-label="Reset model rotation"]')){
      const b=document.createElement("button");b.setAttribute("aria-label","Reset model rotation");b.title="Reset rotation";
      b.innerHTML="↺";stage.querySelector(".stage-controls")?.prepend(b);
    }
  },{signal});
  scroll();
  return () => {
    abort.abort();stop();observer.disconnect();sizeObserver.disconnect();
    if(model)disposeModel(model.root);environment?.dispose();texture?.dispose();renderer?.dispose();renderer?.forceContextLoss();layer.remove();
  };
}
function render() {
  cleanup();selected=null;focused=null;progress=0;
  const route = location.hash.startsWith("#/") ? location.hash.slice(1) : "/";
  root.innerHTML=(window.TX_PAGES[route] ?? window.TX_PAGES["/"]).replaceAll("__TX_POSTER__",window.TX_POSTER);
  links();
  document.querySelector(".main-nav")?.classList.remove("is-open");
  document.querySelector(".menu-toggle")?.setAttribute("aria-expanded","false");
  cleanup=mountCore();
  window.scrollTo(0,0);
}
document.addEventListener("click", e => {
  const target=e.target as Element;
  const menu=target.closest(".menu-toggle");
  if(menu){
    const nav=document.querySelector(".main-nav")!;
    const open=nav.classList.toggle("is-open");
    menu.setAttribute("aria-expanded",String(open));return;
  }
  const picker=target.closest<HTMLButtonElement>(".capability-picker button");
  if(picker){
    const buttons=[...root.querySelectorAll(".capability-picker button")];
    const i=buttons.indexOf(picker);selected=selected===i?null:i;focused=selected;
    buttons.forEach((b,n)=>b.setAttribute("aria-pressed",String(n===selected)));updateState();return;
  }
  const process=target.closest<HTMLButtonElement>(".process-track button");
  if(process){
    const buttons=[...root.querySelectorAll(".process-track button")];const i=buttons.indexOf(process);
    buttons.forEach((b,n)=>{b.classList.toggle("active",n===i);b.setAttribute("aria-pressed",String(n===i));});
    const desc=root.querySelector(".process-description");if(desc)desc.textContent=stages[i].description;return;
  }
  const cap=target.closest<HTMLButtonElement>(".cap-row > button");
  if(cap){
    const row=cap.parentElement!;
    const rows=[...root.querySelectorAll(".cap-row")]; const i=rows.indexOf(row);
    const wasOpen=cap.getAttribute("aria-expanded")==="true";
    const template=root.querySelector(".cap-panel")?.cloneNode(true) as HTMLElement | undefined;
    rows.forEach(r=>{r.classList.remove("active");r.querySelector(".cap-panel")?.remove();r.querySelector("button")?.setAttribute("aria-expanded","false");});
    if(!wasOpen && template){
      row.classList.add("active");cap.setAttribute("aria-expanded","true");
      template.id="cap-panel-"+i;
      template.querySelector("p")!.textContent=services[i].short;
      template.querySelector("a")!.setAttribute("href","#/services/"+services[i].slug+"/");
      template.querySelectorAll("svg rect").forEach((r,n)=>{
        r.setAttribute("y",n===i?"16":"26");r.setAttribute("height",n===i?"48":"28");
        r.setAttribute("fill",n===i?"#ff4d24":"#30302e");r.setAttribute("stroke",n===i?"#ff4d24":"#6c6c67");
      });
      row.append(template);
    }
    rows.forEach(r=>{const b=r.querySelector("button")!;const icon=b.querySelector("svg");if(icon){
      const active=b.getAttribute("aria-expanded")==="true";
      icon.innerHTML=active?'<path d="M5 12h14"/>':'<path d="M5 12h14M12 5v14"/>';
    }});
    return;
  }
  const copy=target.closest<HTMLButtonElement>(".contact-form button[type=button]");
  if(copy){
    const form=copy.closest("form")!;const inputs=form.querySelectorAll("input");
    const body="Name: "+inputs[0].value+"\nReply email: "+inputs[1].value+"\nProject area: "+form.querySelector("select")!.value+"\n\n"+form.querySelector("textarea")!.value;
    navigator.clipboard?.writeText(body).then(()=>{copy.textContent="Copied";}).catch(()=>{form.querySelector(".form-note")!.textContent="Copy is unavailable. Select and copy your text above.";});
  }
});
document.addEventListener("submit",e=>{
  const form=e.target as HTMLFormElement;
  if(!form.matches(".contact-form"))return;
  e.preventDefault();
  const inputs=form.querySelectorAll("input"), topic=form.querySelector("select")!.value;
  const body="Name: "+inputs[0].value+"\nReply email: "+inputs[1].value+"\nProject area: "+topic+"\n\n"+form.querySelector("textarea")!.value;
  location.href="mailto:"+TX_CONTACT_EMAIL+"?subject="+encodeURIComponent("Project inquiry: "+topic)+"&body="+encodeURIComponent(body);
});
document.addEventListener("pointerover",e=>{
  const b=(e.target as Element).closest(".capability-picker button");
  if(b){focused=[...root.querySelectorAll(".capability-picker button")].indexOf(b);updateState();}
});
document.addEventListener("pointerout",e=>{
  if((e.target as Element).closest(".capability-picker")){focused=selected;updateState();}
});
document.addEventListener("focusin",e=>{
  const b=(e.target as Element).closest(".capability-picker button");
  if(b){focused=[...root.querySelectorAll(".capability-picker button")].indexOf(b);updateState();}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){document.querySelector(".main-nav")?.classList.remove("is-open");document.querySelector(".menu-toggle")?.setAttribute("aria-expanded","false");}});
window.addEventListener("hashchange",()=>{if(location.hash.startsWith("#/"))render();});
render();
