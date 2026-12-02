import {Rect, RectProps} from '@motion-canvas/2d';
import {ThreadGenerator, all} from '@motion-canvas/core';
import {THEME} from '../theme';

export interface TokenProps extends RectProps {}

/**
 * Single token pill rendered inside a Bucket.
 */
export class Token extends Rect {
  public constructor(props?: TokenProps) {
    super({
      width: 124,
      height: 30,
      radius: THEME.radius.token,
      fill: THEME.colors.accent,
      stroke: '#C7D2FE',
      lineWidth: 2,
      shadowColor: THEME.colors.accent,
      shadowBlur: 10,
      ...props,
    });
  }

  /** Animates token popping into its bucket slot. */
  public *spawn(duration = 0.3): ThreadGenerator {
    this.scale(0.4);
    this.opacity(0);
    yield* all(
      this.scale(1, duration, THEME.easing.pop),
      this.opacity(1, duration * 0.8),
    );
  }

  /** Animates token being spent (rising slightly and fading out). */
  public *consume(duration = 0.28): ThreadGenerator {
    const startY = this.y();
    yield* all(
      this.y(startY - 22, duration, THEME.easing.out),
      this.scale(0.85, duration, THEME.easing.in),
      this.opacity(0, duration, THEME.easing.in),
    );
    // Reset y silently after hiding so future refills land in the exact slot.
    this.y(startY);
    this.scale(1);
  }
}
