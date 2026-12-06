const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

// Dimensions are the normalized model's dimensions, in the same units as toy/fx.
// The return copy owns its geometry, including the silver mesh partitioned by
// the mini claw animation. Only the FX subtree owns its materials. The toy
// keeps the cabinet’s shared paints and textures.
export function makeEffectContext({THREE, model, toy, fx, scene, size}) {
  function mesh(geometry, color, parent = fx) {
    const material = color?.isMaterial ? color : new THREE.MeshStandardMaterial({
      color, roughness: .56, metalness: .035,
    });
    const result = new THREE.Mesh(geometry, material);
    parent.add(result);
    return result;
  }
  return {
    THREE, model, toy, fx, scene,
    height: size.y, width: size.x, depth: size.z, mesh,
    ball: (r, color, parent) => mesh(new THREE.SphereGeometry(r, 18, 12), color, parent),
    box: (w, h, d, color, parent) => mesh(new THREE.BoxGeometry(w, h, d), color, parent),
    ring: (r, tube, color, parent) => mesh(new THREE.TorusGeometry(r, tube, 10, 44), color, parent),
    clamp,
    pulse: (t, start, duration) => Math.sin(Math.PI * clamp((t - start) / duration)),
  };
}

export const LANDING_DURATION = 2.8;
export const LANDING_ANGLES = Object.freeze({
  miniclaw: .38, hermit: .42, skate: .82, icepop: .27, mower: .624,
  bow: .32, chicken: .75, nuggets: .38, eiffel: .40, whale: 1.10, sleigh: .95,
  wand: -.30, switch: -.20, 'gold-card': -.14, drone: .4, snitch: .14, hat: .25,
});
const rollingPrizes = new Set(['soccer', 'football', 'doughnut-chocolate', 'wand']);
const rollingScratch = new WeakMap();
export function compensateRollingPose(THREE, id, toy, size) {
  if (!rollingPrizes.has(id)) return;
  let scratch = rollingScratch.get(toy);
  if (!scratch) {
    scratch = {matrix: new THREE.Matrix4(), pivot: new THREE.Vector3()};
    rollingScratch.set(toy, scratch);
  }
  const matrix = scratch.matrix.makeRotationFromQuaternion(toy.quaternion);
  const m = matrix.elements;
  const height = Math.hypot(size.x*m[1], size.y*m[5], size.z*m[9]) / 2;
  toy.position.sub(scratch.pivot.set(0, size.y/2, 0).applyQuaternion(toy.quaternion));
  toy.position.y += height;
}
export function disposeLandingProps(fx) {
  const geometries = new Set(), materials = new Set();
  fx.traverse(node => {
    if (node.geometry) geometries.add(node.geometry);
    if (node.material) for (const material of [].concat(node.material)) materials.add(material);
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
}
