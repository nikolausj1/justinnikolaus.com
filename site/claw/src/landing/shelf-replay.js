import {getLandingRecipe} from './recipes.js';
import {createSodaSurprise} from '../soda-surprise.js';
import {makeEffectContext, LANDING_DURATION, LANDING_ANGLES,
  compensateRollingPose, disposeLandingProps} from './sdk.js';

const envelopes = new Map();

// The caller owns the copied model's geometry/material lifecycle; this adapter
// owns generated FX. Returned bounds stay fixed in replay-root coordinates.
export function createShelfReplay({prize, model, scene, reducedMotion = false}) {
  const recipe = getLandingRecipe(prize.id);
  const soda = prize.family === 'soda';
  if (!recipe && !soda) return null;
  const T = globalThis.THREE;
  const root = new T.Group(), toy = new T.Group(), fx = new T.Group();
  root.name = 'Shelf replay';
  toy.name = 'Shelf replay toy';
  fx.name = 'Shelf replay props';
  root.add(toy, fx);
  model.updateWorldMatrix(true, true);
  const box = new T.Box3().setFromObject(model);
  const size = box.getSize(new T.Vector3());
  const unit = Math.max(size.x, size.y, size.z) / 1.45;
  if (!Number.isFinite(unit) || unit <= 0) return null;
  const normalizedSize = size.clone().divideScalar(unit);
  const center = box.getCenter(new T.Vector3());
  center.y = box.min.y;
  const fit = new T.Group();
  fit.scale.setScalar(1 / unit);
  fit.position.copy(center).multiplyScalar(-1 / unit);
  fit.add(model);
  toy.add(fit);
  let elapsed = reducedMotion ? LANDING_DURATION : 0;
  let disposed = false, effect;
  try {
    const animate = recipe?.build(makeEffectContext({
      THREE:T, model:model.children[0], toy, fx, scene:root, size:normalizedSize,
    }));
    const pose = time => {
      animate?.(time);
      compensateRollingPose(T, prize.id, toy, normalizedSize);
    };
    const bounds = new T.Box3(), sample = new T.Box3();
    let stage, flightRatio = 1, flightShift;
    if (soda) {
      // Keep the viewer fitted to the plain can. Only this inner stage changes
      // size during the fountain; the player's outer pivot and zoom stay intact.
      stage = new T.Group();
      stage.name = 'Soda close-up stage';
      stage.add(toy, fx);
      root.add(stage);
      root.updateWorldMatrix(true, true);
      bounds.setFromObject(root);
      const centerCan = bounds.getCenter(new T.Vector3());
      const canDiagonal = bounds.getSize(new T.Vector3()).length();
      const flightBounds = bounds.clone();
      effect = createSodaSurprise(model, stage, prize.variant, reducedMotion);
      // Opening a detached, untransformed stage generates the actual drops and
      // their envelope without advancing the approved spray choreography.
      effect.open(flightBounds);
      const flightCenter = flightBounds.getCenter(new T.Vector3());
      flightRatio = Math.min(1, canDiagonal / flightBounds.getSize(new T.Vector3()).length());
      flightShift = centerCan.sub(flightCenter.multiplyScalar(flightRatio));
      bounds.expandByScalar(.05);
    } else {
      const cacheKey = prize.id + (reducedMotion ? ':terminal' : ':motion');
      const cached = envelopes.get(cacheKey);
      if (cached) bounds.copy(cached);
      else {
        for (let i = reducedMotion ? 56 : 0; i <= 56; i++) {
          pose(LANDING_DURATION * i / 56);
          root.updateWorldMatrix(true, true);
          bounds.union(sample.setFromObject(root));
        }
        bounds.expandByScalar(.05);
        envelopes.set(cacheKey, bounds.clone());
      }
      pose(elapsed);
    }
    return {
      root, bounds,
      cameraYaw: -(LANDING_ANGLES[prize.family] ?? LANDING_ANGLES[prize.id] ?? .38),
      cameraPitch: ['wand', 'switch', 'gold-card', 'drone', 'snitch'].includes(prize.id) ? .63 : .27,
      update(dt) {
        if (disposed) return;
        dt = Math.max(0, dt);
        if (soda) {
          effect.update(dt);
          elapsed += dt;
          if (!reducedMotion) {
            const fountain = T.MathUtils.smoothstep(elapsed, 0, .055)
              * (1 - T.MathUtils.smoothstep(elapsed, .9, 1.3));
            stage.scale.setScalar(T.MathUtils.lerp(1, flightRatio, fountain));
            stage.position.copy(flightShift).multiplyScalar(fountain);
          }
        } else {
          elapsed = Math.min(LANDING_DURATION, elapsed + dt);
          pose(elapsed);
        }
      },
      get done() { return disposed || (soda ? !effect.spraying : elapsed >= LANDING_DURATION); },
      dispose() {
        if (disposed) return;
        disposed = true;
        effect?.dispose();
        disposeLandingProps(fx);
        root.parent?.remove(root);
      },
    };
  } catch (error) {
    effect?.dispose();
    disposeLandingProps(fx);
    model.parent?.remove(model);
    root.parent?.remove(root);
    console.error('Could not prepare shelf replay for ' + prize.id, error);
    return null;
  }
}
