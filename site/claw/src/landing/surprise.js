import {getLandingRecipe} from './recipes.js';
import {makeEffectContext, LANDING_DURATION, LANDING_ANGLES, compensateRollingPose, disposeLandingProps} from './sdk.js';

const duration = LANDING_DURATION;
const footprints = new Map();
const angles = LANDING_ANGLES;
const highViews = new Set(['wand', 'switch', 'gold-card', 'drone', 'snitch']);

export function createLandingSurprise({prize, model, scene, center, size, floorY, reducedMotion}) {
  const recipe = getLandingRecipe(prize.id);
  if (!recipe) return null;
  const T = globalThis.THREE;
  const visual = model.children[0];
  // center and size include the outer return model's uniform scale, but no body pose.
  const worldUnit = Math.max(size.x, size.y, size.z) / 1.45;
  const normalizedSize = size.clone().divideScalar(worldUnit);
  const localCenter = center.clone().divideScalar(model.scale.x);
  const localFoot = localCenter.clone();
  localFoot.y -= size.y / (2 * model.scale.x);
  const worldScale = new T.Vector3();
  const initialFoot = new T.Vector3(), target = new T.Vector3(), position = new T.Vector3();
  const startRotation = new T.Quaternion(), orientation = new T.Quaternion();
  const yaw = angles[prize.family] ?? angles[prize.id] ?? .38;
  const upright = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -yaw);
  const matrix = new T.Matrix4(), inverse = new T.Matrix4();
  let stage, toy, fx, animate, footprint, units = worldUnit, elapsed = 0, opened = false, done = false;

  function positionStage() {
    model.updateWorldMatrix(true, false);
    target.copy(localCenter).applyMatrix4(model.matrixWorld);
    const m = model.matrix.elements;
    const halfHeight = (Math.abs(m[1])*size.x + Math.abs(m[5])*size.y + Math.abs(m[9])*size.z) / (2*model.scale.x);
    // On a stack use this body's support height. If the lower prize is collected,
    // the tableau descends with its own physical body.
    target.y = Math.max(floorY, target.y - halfHeight);
    target.x = T.MathUtils.clamp(target.x, -1.64, -1.36);
    target.z = T.MathUtils.clamp(target.z, 1.42, 1.78);
    if (footprint) {
      target.x = T.MathUtils.clamp(target.x, -1.98 - footprint.min.x*units, -1.02 - footprint.max.x*units);
      target.z = T.MathUtils.clamp(target.z, 1.03 - footprint.min.z*units, 2.22 - footprint.max.z*units);
    }
    const settle = T.MathUtils.smoothstep(elapsed, 0, .30);
    position.copy(initialFoot).lerp(target, settle);
    orientation.copy(startRotation).slerp(upright, settle);
    // Leave room for the props and traveling toys inside the one-unit-wide hatch.
    worldScale.setScalar(T.MathUtils.lerp(worldUnit, units, settle));
    matrix.compose(position, orientation, worldScale);
    stage.matrix.multiplyMatrices(inverse.copy(model.matrixWorld).invert(), matrix);
    stage.matrixWorldNeedsUpdate = true;
  }

  function pose(time) {
    animate(time);
    compensateRollingPose(T, prize.id, toy, normalizedSize);
  }

  // Measure each design once, in its upright hatch orientation. A wide ripple
  // or an easel has a different footprint from the toy resting on the tray.
  // Keeping that footprint fixed prevents the animation from pulsing in scale.
  function measureFootprint() {
    if (footprints.has(prize.id)) return footprints.get(prize.id);
    const envelope = new T.Box3(), sample = new T.Box3();
    model.remove(stage);
    stage.matrix.makeRotationFromQuaternion(upright);
    for (let i=0; i<=20; i++) {
      pose(duration*i/20);
      stage.updateWorldMatrix(false, true);
      envelope.union(sample.setFromObject(stage));
    }
    model.add(stage);
    envelope.expandByScalar(.035);
    footprints.set(prize.id, envelope);
    return envelope;
  }

  function dispose() {
    done = true;
    if (!stage) return;
    // Only the props own their materials. Toy meshes share paints and textures
    // with the cabinet, and their geometries belong to the returned model.
    disposeLandingProps(fx);
    model.add(visual);
    model.remove(stage);
    stage = toy = fx = animate = null;
  }

  function open() {
    if (opened || done) return;
    opened = true;
    try {
      model.updateWorldMatrix(true, false);
      initialFoot.copy(localFoot).applyMatrix4(model.matrixWorld);
      model.getWorldQuaternion(startRotation);
      stage = new T.Group(); stage.name = 'Landing stage';
      toy = new T.Group(); toy.name = 'Landing toy';
      fx = new T.Group(); fx.name = 'Landing props';
      const fit = new T.Group();
      fit.scale.setScalar(model.scale.x / worldUnit);
      fit.position.copy(localFoot).multiplyScalar(-fit.scale.x);
      fit.add(visual); toy.add(fit); stage.add(toy, fx); model.add(stage);
      stage.matrixAutoUpdate = false;
      if (reducedMotion) elapsed = duration;
      positionStage();
      stage.updateWorldMatrix(true, true);
      animate = recipe.build(makeEffectContext({THREE:T, model:visual, toy, fx, scene, size:normalizedSize}));
      footprint = measureFootprint();
      units = Math.min(worldUnit, .34, .94/(footprint.max.x-footprint.min.x), 1.17/(footprint.max.z-footprint.min.z));
      positionStage();
      pose(elapsed);
      done = reducedMotion;
    } catch (error) {
      dispose();
      console.error('Could not show the landing surprise for ' + prize.id, error);
    }
  }

  function update(dt, sleeping) {
    if (!stage || (done && sleeping)) return;
    if (!done) elapsed = Math.min(duration, elapsed + dt);
    positionStage();
    if (!done) {
      pose(elapsed);
      done = elapsed >= duration;
    }
  }
  return {open, update, dispose, get opened(){return opened;}, get done(){return done;},
    cameraPitch: highViews.has(prize.id) ? .63 : .27};
}
