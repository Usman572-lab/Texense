"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Pause, Play, RotateCcw } from "lucide-react";
import { Component, useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { services } from "@/lib/content";
import { SectionLabel } from "./Chrome";
import type { CoreInput } from "./three/types";

const Scene = dynamic(() => import("./three/Scene"), { ssr: false, loading: () => null });
const states = ["Assembly", "Product engineering", "Cloud platforms", "AI & automation", "Experience engineering"];

class SceneBoundary extends Component<{ children: React.ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function SystemStory() {
  const story = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const input = useRef<CoreInput>({ progress: 0, focus: null, pointerX: 0, pointerY: 0, dragX: 0, dragY: 0, paused: false });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [state, setState] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [available, setAvailable] = useState(true);
  const [ready, setReady] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const [rotated, setRotated] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      input.current.paused = media.matches;
      setPaused(media.matches);
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!story.current || !stage.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: story.current, start: "top top", end: "bottom top",
      onUpdate: self => {
        input.current.progress = self.progress;
        if (input.current.focus === null) setState(Math.min(4, Math.floor(self.progress * 5)));
      },
    });
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "100px" });
    observer.observe(stage.current);
    const canvasCheck = document.createElement("canvas");
    try {
      const gl = canvasCheck.getContext("webgl2");
      if (!gl) setAvailable(false);
      else gl.getExtension("WEBGL_lose_context")?.loseContext();
    } catch { setAvailable(false); }
    setReady(true);
    return () => { trigger.kill(); observer.disconnect(); };
  }, []);

  const focus = useCallback((index: number | null) => {
    input.current.focus = index;
    setState(index === null ? Math.min(4, Math.floor(input.current.progress * 5)) : index + 1);
  }, []);
  const toggleMotion = () => {
    const next = !input.current.paused;
    input.current.paused = next;
    input.current.pointerX = 0; input.current.pointerY = 0;
    setPaused(next);
  };
  const reset = () => {
    input.current.dragX = 0; input.current.dragY = 0;
    input.current.pointerX = 0; input.current.pointerY = 0;
    setRotated(false);
  };
  return <section className="system-story page-width" ref={story} aria-label="Texense system in motion">
    <div className="hero-copy">
      <div className="eyebrow"><span className="signal-line"/> Digital systems studio</div>
      <h1>We engineer digital systems that move businesses forward<span className="headline-period">.</span></h1>
      <p>From digital products to intelligent platforms, Texense turns complex technology into systems people can actually use.</p>
      <div className="hero-actions">
        <Link href="#work" className="button button-signal">Explore our work <ArrowUpRight size={19}/></Link>
        <Link href="#capabilities" className="text-link">What we build <ArrowDown size={16}/></Link>
      </div>
      <div className="hero-scroll"><span className="scroll-stem"/> Scroll to explore</div>
    </div>
    <div className="core-stage" ref={stage}>
      <div className="stage-top"><span><i/> System core</span><span className="stage-id">TX / 01</span></div>
      <div className="stage-viewport"
        onPointerDown={e => {
          if (paused || !available) return;
          drag.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={e => {
          if (paused) return;
          const rect = e.currentTarget.getBoundingClientRect();
          input.current.pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          input.current.pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          if (drag.current) {
            input.current.dragX += (e.clientX - drag.current.x) * 0.008;
            input.current.dragY = Math.max(-1.1, Math.min(1.1, input.current.dragY + (e.clientY - drag.current.y) * 0.008));
            drag.current = { x: e.clientX, y: e.clientY };
            setRotated(true);
          }
        }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
        onPointerLeave={() => { input.current.pointerX = 0; input.current.pointerY = 0; }}>
        <div className="stage-grid" aria-hidden="true"/>
        <div className={sceneReady && available && !paused ? "poster poster-hidden" : "poster"} aria-hidden="true"><img src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/system-core.png`} alt=""/></div>
        {ready && available && !paused && <div className="canvas-layer" aria-hidden="true">
          <SceneBoundary onError={() => setAvailable(false)}>
            <Scene input={input} onUnavailable={() => setAvailable(false)} onReady={() => setSceneReady(true)} visible={visible}/>
          </SceneBoundary>
        </div>}
      </div>
      <div className="stage-bottom">
        <div className="stage-state"><span className="state-bars">{states.map((_, i) => <b key={i} className={state === i ? "lit" : ""}/>)}</span><span>{available ? states[state] : "Static view"}</span></div>
        <div className="stage-controls">
          {available && !paused && <span className="drag-hint">Drag to rotate</span>}
          {rotated && <button onClick={reset} aria-label="Reset model rotation" title="Reset rotation"><RotateCcw size={16}/></button>}
          {available && <button onClick={toggleMotion} aria-label={paused ? "Enable 3D motion" : "Pause 3D motion"} title={paused ? "Enable motion" : "Pause motion"}>{paused ? <Play size={16}/> : <Pause size={16}/>}</button>}
        </div>
      </div>
    </div>
    <div className="capability-intro" id="capabilities">
      <SectionLabel index="01">Capabilities</SectionLabel>
      <h2>One technology partner across the product lifecycle.</h2>
      <p>Complex products rarely have a single technology problem. Explore the proposed disciplines behind the system.</p>
      <div className="capability-picker" onMouseLeave={() => focus(selected)}>
        {services.map((service, index) => <button key={service.slug}
          onMouseEnter={() => focus(index)} onFocus={() => focus(index)}
          onBlur={() => focus(selected)}
          onClick={() => { const next = selected === index ? null : index; setSelected(next); focus(next); }}
          aria-pressed={selected === index}>
          <span>{service.name}</span><span className="picker-index">{service.number}</span>
        </button>)}
      </div>
      <Link className="text-link" href="/services">Explore services <ArrowRight size={17}/></Link>
    </div>
  </section>;
}
