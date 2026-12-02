import {Node} from '@motion-canvas/2d';
import {
  PossibleVector2,
  ThreadGenerator,
  TimingFunction,
  Vector2,
  all,
} from '@motion-canvas/core';
import {THEME} from '../theme';

/**
 * Smoothly pans and zooms a world container Node around a target world point.
 * Uses standard Node transforms so children stay in the main scene graph.
 */
export function* focusView(
  world: Node,
  target: PossibleVector2 = [0, 0],
  zoom = 1,
  duration = THEME.durations.normal,
  easing: TimingFunction = THEME.easing.inOut,
): ThreadGenerator {
  const pt = new Vector2(target);
  yield* all(
    world.scale(zoom, duration, easing),
    world.position([-pt.x * zoom, -pt.y * zoom], duration, easing),
  );
}

/**
 * Immediately sets a world container Node's focus point and zoom without tweening.
 */
export function setView(
  world: Node,
  target: PossibleVector2 = [0, 0],
  zoom = 1,
): void {
  const pt = new Vector2(target);
  world.scale(zoom);
  world.position([-pt.x * zoom, -pt.y * zoom]);
}
