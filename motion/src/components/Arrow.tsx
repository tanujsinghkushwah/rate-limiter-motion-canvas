import {Line, LineProps} from '@motion-canvas/2d';
import {PossibleVector2, ThreadGenerator} from '@motion-canvas/core';
import {THEME} from '../theme';

export interface ArrowProps extends LineProps {
  from?: PossibleVector2;
  to?: PossibleVector2;
}

/**
 * Clean directional connector arrow between system nodes.
 */
export class Arrow extends Line {
  public constructor(props?: ArrowProps) {
    const points =
      props?.points ??
      (props?.from && props?.to ? [props.from, props.to] : [[0, 0], [100, 0]]);

    super({
      points,
      stroke: THEME.colors.border,
      lineWidth: 5,
      endArrow: true,
      arrowSize: 16,
      lineCap: 'round',
      ...props,
    });
  }

  /** Animates the arrow drawing smoothly from start to end. */
  public *drawIn(duration = THEME.durations.fast): ThreadGenerator {
    this.end(0);
    yield* this.end(1, duration, THEME.easing.out);
  }
}
