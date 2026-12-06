// The three tagged nodes belong to the can instance. Geometry and label textures stay shared.
function sodaLid(model) {
  const parts = {};
  model.traverse(node => {
    if (node.userData.sodaPart) parts[node.userData.sodaPart] = node;
  });
  const {tab, seal, spout} = parts;
  const tabRest = tab.quaternion.clone(), sealRest = seal.quaternion.clone();
  function pose(lift, press) {
    tab.quaternion.copy(tabRest);
    seal.quaternion.copy(sealRest);
    tab.rotateX(lift * tab.userData.sodaOpenAngle);
    seal.rotateX(press * seal.userData.sodaOpenAngle);
  }
  return {spout, pose};
}

export function setCollectedSodaPose(model) {
  sodaLid(model).pose(1, 1);
}

const sodaColors = {
  coke: ['#713318', '#BB7541', '#FFF0D5'],
  sprite: ['#BCE6CD', '#DAF6D2', '#F6FFEE'],
  'root-beer': ['#77401F', '#C4894F', '#FFDFAB'],
  fanta: ['#F87E0E', '#FFAD35', '#FFF1C7'],
  'dr-pepper': ['#63241D', '#A64F36', '#FFE4C7'],
};

// Droplets travel in world space once they leave the moving mouth. One instanced
// draw contains the narrow initial jet, wider beads and last sputter of foam.
export function createSodaSurprise(model, scene, variant, reducedMotion = false) {
  const coordinateRoot = scene.isGroup ? scene : null;
  const {spout, pose} = sodaLid(model);
  const up = new THREE.Vector3(0, 1, 0), nozzle = new THREE.Vector3();
  const direction = new THREE.Vector3(), cross = new THREE.Vector3(), side = new THREE.Vector3();
  const orientation = new THREE.Quaternion(), stamp = new THREE.Object3D(), tangent = new THREE.Vector3();
  const rootOrientation = new THREE.Quaternion();
  const drops = [];
  const rings = 12, sides = 7;
  let opened = false, age = 0, spray = null, jet = null, scale, floor;

  function pressureJet(color) {
    const geometry = new THREE.BufferGeometry();
    const positions = new THREE.BufferAttribute(new Float32Array((rings + 1) * sides * 3), 3);
    geometry.setAttribute('position', positions.setUsage(THREE.DynamicDrawUsage));
    const indices = [];
    for (let ring = 0; ring < rings; ring++) {
      for (let sideIndex = 0; sideIndex < sides; sideIndex++) {
        const a = ring * sides + sideIndex, b = ring * sides + (sideIndex + 1) % sides;
        indices.push(a, a + sides, b, b, a + sides, b + sides);
      }
    }
    geometry.setIndex(indices);
    const jet = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({color, side: THREE.DoubleSide}));
    jet.name = 'Liquid jet';
    jet.frustumCulled = false;
    jet.visible = false;
    return jet;
  }

  function updateJet() {
    const surge = Math.min(1, Math.max(0, (age - .055) / .08));
    const tail = Math.min(1, Math.max(0, (.61 - age) / .34));
    jet.visible = surge * tail > .02;
    if (!jet.visible) return;
    const reach = scale * .75 * surge * tail;
    const positions = jet.geometry.attributes.position;
    for (let ring = 0; ring <= rings; ring++) {
      const t = ring / rings;
      // Pressure holds the first part together. The narrowing stream bends
      // under gravity and ripples at the end where it breaks into droplets.
      const ripple = Math.sin(age * 42 - t * 8) * .025 * scale * t * t;
      const x = nozzle.x + direction.x * reach * t + cross.x * ripple;
      const y = Math.max(floor, nozzle.y + direction.y * reach * t - reach * .24 * t * t);
      const z = nozzle.z + direction.z * reach * t + cross.z * ripple;
      const radius = scale * .027 * tail * (1 - .88 * t) * (1 + .15 * Math.sin(t * 32 - age * 38));
      for (let j = 0; j < sides; j++) {
        const theta = j * Math.PI * 2 / sides, a = radius * Math.cos(theta), b = radius * Math.sin(theta);
        positions.setXYZ(ring * sides + j, x + a * cross.x + b * side.x,
          y + a * cross.y + b * side.y, z + a * cross.z + b * side.z);
      }
    }
    positions.needsUpdate = true;
  }

  function releaseSpray() {
    if (!spray) return;
    scene.remove(spray);
    spray.geometry.dispose();
    spray.material.dispose();
    spray.dispose();
    scene.remove(jet);
    jet.geometry.dispose();
    jet.material.dispose();
    jet = null;
    spray = null;
    drops.length = 0;
  }

  function nozzleFrame() {
    model.updateWorldMatrix(true, true);
    spout.getWorldPosition(nozzle);
    spout.getWorldQuaternion(orientation);
    if (coordinateRoot) {
      coordinateRoot.worldToLocal(nozzle);
      coordinateRoot.getWorldQuaternion(rootOrientation);
      orientation.premultiply(rootOrientation.invert());
    }
    direction.copy(up).applyQuaternion(orientation);
    cross.set(1, 0, 0).applyQuaternion(orientation);
    side.crossVectors(direction, cross);
  }

  function launchVelocity(drop, velocity) {
    return velocity.copy(direction)
      .addScaledVector(cross, Math.cos(drop.theta) * drop.spread)
      .addScaledVector(side, Math.sin(drop.theta) * drop.spread)
      .normalize().multiplyScalar(drop.speed * scale);
  }

  function advanceDrop(drop, step) {
    drop.velocity.y -= 8.4 * scale * step;
    drop.position.addScaledVector(drop.velocity, step);
    if (drop.position.y < floor && drop.velocity.y < 0) {
      drop.position.y = floor;
      const deflect = -drop.velocity.y * .48;
      drop.velocity.x += Math.cos(drop.theta) * deflect;
      drop.velocity.z += Math.sin(drop.theta) * deflect;
      drop.velocity.y *= -.22;
    }
  }

  function extendBounds(bounds) {
    nozzleFrame();
    const position = new THREE.Vector3(), velocity = new THREE.Vector3();
    const margin = new THREE.Vector3();
    for (const drop of drops) {
      const sample = {position, velocity, theta: drop.theta};
      position.copy(nozzle);
      launchVelocity(drop, velocity);
      const radius = drop.radius * scale * Math.max(1, drop.stretch) + .05 * scale;
      margin.setScalar(radius);
      for (let time = 0; time < drop.life; time += 1/120) {
        advanceDrop(sample, Math.min(1/120, drop.life - time));
        bounds.expandByPoint(tangent.copy(position).add(margin));
        bounds.expandByPoint(tangent.copy(position).sub(margin));
      }
    }
    // The solid pressure jet is shorter than most beads but needs its own
    // radius margin when the random droplet launch directions are narrow.
    bounds.expandByPoint(tangent.copy(nozzle).addScaledVector(direction, scale * .75));
    bounds.expandByScalar(scale * .06);
  }

  function open(flightBounds) {
    if (opened) return;
    opened = true;
    if (reducedMotion) { pose(1, 1); return; }
    const bounds = new THREE.Box3();
    if (coordinateRoot) {
      coordinateRoot.updateWorldMatrix(true, true);
      const inverse = coordinateRoot.matrixWorld.clone().invert();
      model.traverse(node => {
        if (!node.geometry) return;
        node.geometry.computeBoundingBox();
        bounds.union(node.geometry.boundingBox.clone().applyMatrix4(
          new THREE.Matrix4().multiplyMatrices(inverse, node.matrixWorld)));
      });
    } else bounds.setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    scale = Math.max(size.x, size.y, size.z);
    floor = bounds.min.y;
    const count = 64;
    spray = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6),
      new THREE.MeshPhongMaterial({shininess: 28, specular: 0x4c453c}), count);
    spray.name = 'Soda spray';
    spray.frustumCulled = false;
    spray.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // Establish instance colors before the first (empty) draw compiles the shader.
    spray.setColorAt(0, new THREE.Color(0xffffff));
    spray.count = 0;
    scene.add(spray);
    const palette = sodaColors[variant];
    jet = pressureJet(palette[1]);
    scene.add(jet);
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1), foam = i % 4 === 0 || t > .84;
      drops.push({
        born: .055 + .64 * t ** 1.6, life: .29 + Math.random() * .29,
        theta: Math.random() * Math.PI * 2,
        spread: (foam ? .28 : .075) + Math.random() * (.10 + t * .43),
        speed: (foam ? 3.5 : 5.2) * (1 - .60 * t) * (.8 + .3 * Math.random()),
        radius: (foam ? .025 : .020) * (.65 + Math.random() * .55),
        stretch: foam ? 1.15 : 3.1 - t,
        color: new THREE.Color(palette[foam ? 2 : i % 2]),
        position: new THREE.Vector3(), velocity: new THREE.Vector3(), started: false,
      });
    }
    if (flightBounds) extendBounds(flightBounds);
  }

  function update(dt) {
    if (!spray) return;
    age += dt;
    // The ring snaps up, overshoots and settles while the scored lid folds inward.
    const lift = Math.min(age / .115, 1);
    const press = Math.min(Math.max(age - .025, 0) / .085, 1);
    const settle = Math.min(Math.max(age - .115, 0) / .16, 1);
    pose(1.16 * (1 - (1 - lift) ** 3) - .16 * settle, 1 - (1 - press) ** 2);
    nozzleFrame();
    updateJet();
    let visible = 0;
    for (const drop of drops) {
      const elapsed = age - drop.born;
      if (elapsed < 0 || elapsed >= drop.life) continue;
      if (!drop.started) {
        drop.started = true;
        drop.position.copy(nozzle);
        launchVelocity(drop, drop.velocity);
      }
      // Let liquid from a sideways or upside-down can splash off the tray.
      advanceDrop(drop, Math.min(dt, elapsed));
      const r = drop.radius * scale * Math.min(1, (drop.life - elapsed) / .15);
      stamp.position.copy(drop.position);
      stamp.quaternion.setFromUnitVectors(up, tangent.copy(drop.velocity).normalize());
      stamp.scale.set(r, r * drop.stretch, r);
      stamp.updateMatrix();
      spray.setMatrixAt(visible, stamp.matrix);
      spray.setColorAt(visible, drop.color);
      visible++;
    }
    spray.count = visible;
    spray.instanceMatrix.needsUpdate = true;
    if (visible) spray.instanceColor.needsUpdate = true;
    if (age >= 1.3) { pose(1, 1); releaseSpray(); }
  }

  function dispose() {
    releaseSpray();
    pose(0, 0);
  }
  return {open, update, dispose, get opened() { return opened; }, get spraying() { return !!spray; }};
}
