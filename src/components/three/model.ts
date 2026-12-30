import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const TAU = Math.PI * 2;
const v = (radius: number, angle: number, z = 0) => new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, z);
const at = (radius: number, i: number, z = 0) => v(radius, Math.PI / 8 + i * TAU / 8, z);

// The shell is machined from eight independently moving, bevelled segments.
function segment(outer: number, inner: number, i: number, depth: number, inset = 0.024) {
  const a = at(outer, i), b = at(outer, i + 1);
  const c = at(inner, i + 1), d = at(inner, i);
  const p = [a.clone().lerp(b, inset), b.clone().lerp(a, inset), c.clone().lerp(d, inset), d.clone().lerp(c, inset)];
  const shape = new THREE.Shape(p.map(q => new THREE.Vector2(q.x, q.y)));
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.035, bevelThickness: 0.035, curveSegments: 8 });
}

function rod(a: THREE.Vector3, b: THREE.Vector3, radius: number, material: THREE.Material, sides = 8) {
  const delta = b.clone().sub(a);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, delta.length(), sides), material);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  return mesh;
}
function disk(radius: number, height: number, material: THREE.Material, z: number, sides = 48) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, sides), material);
  mesh.rotation.x = Math.PI / 2;
  mesh.position.z = z;
  return mesh;
}
function outline(radius: number, z: number, thickness: number, mat: THREE.Material) {
  const g = new THREE.Group();
  for (let i = 0; i < 8; i++) g.add(rod(at(radius, i, z), at(radius, i + 1, z), thickness, mat));
  return g;
}

export function createSystemCore() {
  const graphite = new THREE.MeshStandardMaterial({ color: 0x303234, metalness: 0.76, roughness: 0.38 });
  const graphiteEdge = new THREE.MeshStandardMaterial({ color: 0x17191b, metalness: 0.65, roughness: 0.4 });
  const alloy = new THREE.MeshStandardMaterial({ color: 0x777b7c, metalness: 0.88, roughness: 0.3 });
  const darkAlloy = new THREE.MeshStandardMaterial({ color: 0x45494b, metalness: 0.82, roughness: 0.36 });
  const black = new THREE.MeshStandardMaterial({ color: 0x111314, metalness: 0.4, roughness: 0.52 });
  const signal = new THREE.MeshStandardMaterial({ color: 0xff4d24, emissive: 0xff3b12, emissiveIntensity: 1.7, metalness: 0.3, roughness: 0.3 });
  const signalDim = new THREE.MeshStandardMaterial({ color: 0xa62c14, emissive: 0xff3a10, emissiveIntensity: 0.35, roughness: 0.4 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x686f70, metalness: 0.65, roughness: 0.23, clearcoat: 0.7 });
  const root = new THREE.Group();
  const rear = new THREE.Group();
  const frame = new THREE.Group();
  const front = new THREE.Group();
  const inner = new THREE.Group();
  root.add(rear, frame, inner, front);
  for (let i = 0; i < 8; i++) {
    const backPlate = new THREE.Mesh(segment(2.03, 1.19, i, 0.23), graphite);
    backPlate.position.z = -0.85;
    rear.add(backPlate);
    const shell = new THREE.Mesh(segment(2.06, 1.55, i, 0.25), graphite);
    shell.position.z = 0.42;
    front.add(shell);
    const lip = new THREE.Mesh(segment(1.53, 1.34, i, 0.12), darkAlloy);
    lip.position.z = 0.38;
    front.add(lip);
    const rail = new THREE.Mesh(segment(1.94, 1.20, i, 0.13, 0.06), alloy);
    rail.position.z = -0.23;
    frame.add(rail);
    // Black polymer connectors between the two shell faces.
    const ang = Math.PI / 8 + (i + 0.5) * TAU / 8;
    const connector = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 0.70), black);
    connector.position.copy(v(1.71, ang, 0.02));
    connector.rotation.z = ang;
    frame.add(connector);
    for (let k = -2; k <= 2; k++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.15, 0.53), darkAlloy);
      rib.position.copy(v(1.88, ang, -0.04)).add(v(k * 0.095, ang + Math.PI / 2));
      rib.rotation.z = ang;
      frame.add(rib);
    }
    // Recessed fasteners and their hex sockets.
    const bolt = new THREE.Group();
    bolt.position.copy(v(1.76, ang, 0.72));
    bolt.add(disk(0.096, 0.027, black, 0, 24));
    bolt.add(disk(0.069, 0.03, alloy, 0.015, 24));
    bolt.add(disk(0.032, 0.032, black, 0.025, 6));
    front.add(bolt);
    // Fine milled marks on each shell face.
    for (let k = 0; k < 7; k++) {
      const angle = ang + (k - 3) * 0.032;
      front.add(rod(v(1.93, angle, 0.709), v(1.99, angle, 0.709), 0.009, k === 0 ? alloy : graphiteEdge, 5));
    }
    const spoke = rod(v(0.60, ang, -0.03), v(1.25, ang, -0.03), 0.075, darkAlloy, 6);
    inner.add(spoke);
    const trace = rod(v(0.76, ang, 0.06), v(1.12, ang, 0.06), 0.022, signalDim);
    inner.add(trace);
  }
  rear.add(outline(1.94, -0.57, 0.035, darkAlloy));
  frame.add(outline(1.45, 0.06, 0.036, signal));
  frame.add(outline(1.51, 0.025, 0.014, signalDim));
  inner.add(disk(1.22, 0.12, black, -0.18, 8));
  inner.add(outline(1.10, -0.08, 0.027, alloy));
  inner.add(disk(0.69, 0.18, darkAlloy, -0.01));
  inner.add(disk(0.60, 0.07, black, 0.10));
  const torus = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.023, 8, 64), signal);
  torus.position.z = 0.15;
  inner.add(torus);
  inner.add(disk(0.45, 0.09, glass, 0.11, 48));
  for (let i = 0; i < 64; i++) {
    const angle = i * TAU / 64;
    inner.add(rod(v(0.62, angle, 0.10), v(0.67, angle, 0.10), 0.009, i % 8 === 0 ? signal : alloy, 5));
    if (i % 2 === 0) inner.add(rod(v(0.74, angle, -0.095), v(1.04, angle, -0.095), 0.012, darkAlloy, 5));
  }
  for (let i = -5; i <= 5; i++) {
    const y = i * 0.064;
    const extent = Math.sqrt(0.39 ** 2 - y ** 2);
    inner.add(rod(new THREE.Vector3(-extent, y, 0.164), new THREE.Vector3(extent, y, 0.164), 0.009, darkAlloy, 5));
  }
  // Batch each moving assembly by material to keep the draw-call count small.
  for (const assembly of [rear, frame, inner, front]) {
    assembly.updateMatrixWorld(true);
    const batches = new Map<THREE.Material, THREE.BufferGeometry[]>();
    const originals = new Set<THREE.BufferGeometry>();
    assembly.traverse(object => {
      if (!(object instanceof THREE.Mesh) || Array.isArray(object.material)) return;
      const geometry = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone();
      geometry.applyMatrix4(object.matrixWorld);
      originals.add(object.geometry);
      const batch = batches.get(object.material) ?? [];
      batch.push(geometry);
      batches.set(object.material, batch);
    });
    assembly.clear();
    for (const [material, geometries] of batches) {
      const merged = mergeGeometries(geometries);
      if (merged) assembly.add(new THREE.Mesh(merged, material));
      geometries.forEach(geometry => geometry.dispose());
    }
    originals.forEach(geometry => geometry.dispose());
  }
  return { root, front, frame, inner, rear };
}

export function disposeModel(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  root.traverse(obj => {
    if (obj instanceof THREE.Mesh) {
      geometries.add(obj.geometry);
      (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(m => materials.add(m));
    }
  });
  geometries.forEach(g => g.dispose());
  materials.forEach(m => m.dispose());
}
