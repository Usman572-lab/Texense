"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createSystemCore, disposeModel } from "./model";
import type { CoreInput } from "./types";

function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#252627";
    ctx.fillRect(0, 0, 512, 256);
    // Broad studio softboxes reflected in the machined surfaces.
    const light = ctx.createLinearGradient(0, 0, 0, 180);
    light.addColorStop(0, "#bfc2c1");
    light.addColorStop(0.42, "#737675");
    light.addColorStop(1, "#252627");
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, 512, 180);
    ctx.fillStyle = "#eeeeea";
    ctx.fillRect(35, 32, 130, 52);
    ctx.fillStyle = "#a7afaf";
    ctx.fillRect(320, 48, 76, 104);
    const texture = new THREE.CanvasTexture(canvas);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromEquirectangular(texture);
    scene.environment = target.texture;
    scene.environmentIntensity = 0.85;
    return () => {
      scene.environment = null;
      target.dispose(); texture.dispose(); pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function ContextGuard({ onUnavailable }: { onUnavailable: () => void }) {
  const { gl } = useThree();
  useEffect(() => {
    const canvas = gl.domElement;
    const handleLoss = (event: Event) => {
      event.preventDefault();
      onUnavailable();
    };
    canvas.addEventListener("webglcontextlost", handleLoss);
    return () => canvas.removeEventListener("webglcontextlost", handleLoss);
  }, [gl, onUnavailable]);
  return null;
}

function Core({ input }: { input: React.RefObject<CoreInput> }) {
  const model = useMemo(createSystemCore, []);
  const group = useRef<THREE.Group>(null);
  const current = useRef({ x: 0.42, y: -0.55, z: -0.18, open: 0 });
  useEffect(() => () => disposeModel(model.root), [model]);
  useFrame((_, delta) => {
    if (!group.current) return;
    const s = input.current;
    const p = s.focus === null ? s.progress : [0.2, 0.4, 0.6, 0.78][s.focus];
    // A single progress value drives the complete assembly.
    const keys = [
      [0, 0, 0, 0, 0, 0],
      [0.18, 0.72, 0.12, 0.04, -0.08, 0],
      [0.36, 0.66, 0.48, 0.14, -0.24, 0],
      [0.54, 0.58, 0.34, 0.54, -0.38, 0],
      [0.72, 0.40, 0.22, 0.34, -0.16, 0.14],
      [0.90, 0, 0, 0, 0, 0],
    ];
    const progress = s.paused ? 0 : Math.min(0.90, Math.max(0, p));
    const end = Math.max(1, keys.findIndex(k => k[0] >= progress));
    const from = keys[end - 1], to = keys[end];
    const fraction = (progress - from[0]) / (to[0] - from[0]);
    const blend = (i: number) => from[i] + (to[i] - from[i]) * fraction;
    const open = blend(1);
    const t = 1 - Math.exp(-Math.min(delta, 0.05) * 5);
    const a = current.current;
    a.x += ((0.42 + (s.paused ? 0 : s.pointerY * 0.1) + s.dragY) - a.x) * t;
    a.y += ((-0.55 + (s.paused ? 0 : s.pointerX * 0.12) + s.dragX + open * 0.18) - a.y) * t;
    a.z += ((-0.18 + open * 0.12) - a.z) * t;
    a.open += (open - a.open) * t;
    group.current.rotation.set(a.x, a.y, a.z);
    model.front.position.z += (blend(1) - model.front.position.z) * t;
    model.frame.position.z += (blend(2) - model.frame.position.z) * t;
    model.inner.position.z += (blend(3) - model.inner.position.z) * t;
    model.rear.position.z += (blend(4) - model.rear.position.z) * t;
    model.front.rotation.z += (blend(5) - model.front.rotation.z) * t;
  });
  return <group ref={group} rotation={[0.42, -0.55, -0.18]}><primitive object={model.root}/></group>;
}

export default function Scene({ input, onUnavailable, onReady, visible }: { input: React.RefObject<CoreInput>; onUnavailable: () => void; onReady: () => void; visible: boolean }) {
  return <Canvas
    frameloop={visible ? "always" : "never"}
    dpr={[1, 1.5]}
    camera={{ position: [0, 0, 8.6], fov: 38, near: 0.1, far: 60 }}
    gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
    onCreated={({ gl }) => {
      gl.setClearColor(0x000000, 0);
      onReady();
    }}
    fallback={null}
  >
    <StudioEnvironment/>
    <ContextGuard onUnavailable={onUnavailable}/>
    <ambientLight intensity={0.55}/>
    <directionalLight position={[-3, 5, 5]} intensity={3.2} color="#f5f3eb"/>
    <directionalLight position={[4, 1, -3]} intensity={2.2} color="#c3cbd0"/>
    <directionalLight position={[-4, -2, 1]} intensity={0.65} color="#e1e1da"/>
    <Core input={input}/>
  </Canvas>;
}
