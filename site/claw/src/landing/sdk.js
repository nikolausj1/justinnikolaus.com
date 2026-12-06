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
