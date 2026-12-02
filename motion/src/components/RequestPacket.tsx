import {Circle, Rect, RectProps, Txt} from '@motion-canvas/2d';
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

  /** Moves the packet smoothly along a straight path with subtle squash-stretch motion. */
  public *travel(
    from: PossibleVector2,
    to: PossibleVector2,
    duration = THEME.durations.packet,
  ): ThreadGenerator {
    this.position(from);
    this.opacity(1);
    this.scale([1, 1]);
    yield* all(
      this.position(to, duration, THEME.easing.inOut),
      this.scale([1.14, 0.9], duration * 0.45, THEME.easing.out).to(
        [1, 1],
        duration * 0.55,
        THEME.easing.inOut,
      ),
    );
  }

  /** Moves to a blocked point, triggers an impact spark burst, and bounces back. */
  public *bounceBack(
    from: PossibleVector2,
    hitPoint: PossibleVector2,
    duration = THEME.durations.packet,
  ): ThreadGenerator {
    this.position(from);
    this.opacity(1);
    this.scale([1, 1]);
    yield* this.position(hitPoint, duration * 0.45, THEME.easing.out);

    const hit = new Vector2(hitPoint);
    const parent = this.parent();
    const sparks: Circle[] = [];
    const sparkOffsets: [number, number][] = [
      [-32, -34],
      [-44, -8],
      [-38, 28],
      [-18, 40],
    ];

    if (parent) {
      for (const _ of sparkOffsets) {
        const spark = new Circle({
          size: 8,
          x: hit.x,
          y: hit.y,
          fill: THEME.colors.danger,
          shadowColor: THEME.colors.danger,
          shadowBlur: 8,
          opacity: 1,
        });
        parent.add(spark);
        sparks.push(spark);
      }
    }

    yield* all(
      this.fill(THEME.colors.danger, 0.12),
      this.shadowColor(THEME.colors.danger, 0.12),
      ...sparks.map((spark, i) => {
        const [dx, dy] = sparkOffsets[i];
        return all(
          spark.position([hit.x + dx, hit.y + dy], 0.3, THEME.easing.out),
          spark.scale(0.2, 0.3, THEME.easing.in),
          spark.opacity(0, 0.3, THEME.easing.in),
        );
      }),
    );

    for (const spark of sparks) {
      spark.remove();
    }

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
