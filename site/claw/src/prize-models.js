import {PRIZE_SERIES} from './prize-series.js';
import '../vendor/GLTFLoader.js';

const templates = new Map();
let loading;

// The game and the prize inspector use r128's legacy output encoding. Convert
// the GLB's linear color factors into the same palette as the original toys.
export function preparePrizeModel(prize, source) {
  const model = source.clone();
  const removed = [];
  model.traverse(node => {
    const variant = node.userData.prizeVariant ?? node.userData.planetVariant;
    if (variant && variant !== prize.variant) removed.push(node);
  });
  // A tagged glTF node can own several material primitives or claw contacts.
  // Prune the entire branch before inspecting the surviving geometry and markers.
  removed.forEach(node => node.parent.remove(node));
  const materials = new Map();
  const markers = [];
  model.traverse(node => {
    if (Number.isFinite(node.userData.clawRadius)) markers.push(node);
    if (!node.isMesh) return;
    if (!materials.has(node.material)) {
      const material = node.material.clone();
      const tint = prize.palette[material.name];
      if (tint) material.color.set(tint);
      else material.color.convertLinearToSRGB();
      // Printed colors use the same display-space lighting as the painted toys.
      if (material.map) {
        material.map = material.map.clone();
        material.map.encoding = THREE.LinearEncoding;
        material.map.needsUpdate = true;
      }
      materials.set(node.material, material);
    }
    node.material = materials.get(node.material);
    node.castShadow = node.receiveShadow = true;
  });
  model.updateMatrixWorld(true);
  const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
  const longest = Math.max(size.x, size.y, size.z);
  if (!markers.length || !Number.isFinite(longest) || longest <= 0) {
    throw new Error('Missing prize mesh or claw contacts for ' + prize.name);
  }
  const scale = prize.span / longest;
  const contacts = markers.map(marker => ({
    position: marker.getWorldPosition(new THREE.Vector3()).multiplyScalar(scale),
    radius: marker.userData.clawRadius * scale,
  }));
  markers.forEach(marker => marker.parent.remove(marker));
  model.scale.multiplyScalar(scale);
  return {model, contacts};
}

export function loadPrizeModels(ownedIds = new Set()) {
  if (loading) return loading;
  const needed = PRIZE_SERIES.filter(prize => !prize.retired || ownedIds.has(prize.id));
  const families = [...new Set(needed.map(prize => prize.family))];
  const loader = new THREE.GLTFLoader();
  const remaining = families.values();
  async function loadFamilies() {
    for (const family of remaining) {
      const url = new URL('../assets/prizes/' + family + '.glb', import.meta.url);
      let asset;
      try {
        asset = await loader.loadAsync(url.href);
      } catch (cause) {
        throw new Error('A prize model could not load (' + family + '). Check your connection and retry.', {cause});
      }
      for (const prize of needed.filter(p => p.family === family)) {
        templates.set(prize.id, preparePrizeModel(prize, asset.scene));
      }
    }
  }
  // Limit simultaneous downloads and mesh decodes on the family iPads.
  loading = Promise.all(Array.from({length: Math.min(3, families.length)}, loadFamilies));
  return loading;
}

export function prizeTemplate(id) {
  return templates.get(id);
}
