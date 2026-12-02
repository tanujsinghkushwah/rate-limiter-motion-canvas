import {Rect, RectProps, Txt} from '@motion-canvas/2d';
import {
  PossibleColor,
  PossibleVector2,
  ThreadGenerator,
  Vector2,
  all,
} from '@motion-canvas/core';
import {THEME} from '../theme';

export interface RequestPacketProps extends RectProps {
  label?: string;
  color?: PossibleColor;
  compact?: boolean;
}

/**
 * Animated request packet traveling between Client, RateLimiter, and Server.
 */
export class RequestPacket extends Rect {
  public constructor(props?: RequestPacketProps) {
    const color = props?.color ?? THEME.colors.primary;
    const compact = props?.compact ?? false;
    super({
      width: compact ? 24 : 58,
      height: compact ? 24 : 34,
      radius: compact ? 999 : 10,
      fill: color,
      shadowColor: color,
      shadowBlur: 14,
      ...props,
    });

    if (!compact && props?.label !== '') {
      this.add(
        <Txt
          text={props?.label ?? 'REQ'}
          fontFamily={THEME.font}
          fontSize={16}
          fontWeight={800}
          fill={THEME.colors.bg}
        />,
      );
    }
  }

  /** Moves the packet smoothly along a straight path from `from` to `to`. */
  public *travel(
    from: PossibleVector2,
    to: PossibleVector2,
    duration = THEME.durations.packet,
  ): ThreadGenerator {
    this.position(from);
    this.opacity(1);
    this.scale(1);
    yield* this.position(to, duration, THEME.easing.inOut);
  }

  /** Moves to a blocked point, flashes danger red, and bounces back/fades out. */
  public *bounceBack(
    from: PossibleVector2,
    hitPoint: PossibleVector2,
    duration = THEME.durations.packet,
  ): ThreadGenerator {
    this.position(from);
    this.opacity(1);
    yield* this.position(hitPoint, duration * 0.45, THEME.easing.out);
    yield* all(
      this.fill(THEME.colors.danger, 0.12),
      this.shadowColor(THEME.colors.danger, 0.12),
    );
    const hit = new Vector2(hitPoint);
    yield* all(
      this.position(
        [hit.x - 110, hit.y + 55],
        duration * 0.55,
        THEME.easing.in,
      ),
      this.opacity(0, duration * 0.55, THEME.easing.in),
    );
  }
}
