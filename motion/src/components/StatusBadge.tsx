import {Rect, RectProps, Txt} from '@motion-canvas/2d';
import {ThreadGenerator, all, waitFor} from '@motion-canvas/core';
import {THEME} from '../theme';

export type BadgeKind = '200' | '429' | '503';

export interface StatusBadgeProps extends RectProps {
  kind: BadgeKind;
  customText?: string;
}

const BADGE_CONFIG: Record<BadgeKind, {text: string; color: string}> = {
  '200': {
    text: '200 OK',
    color: THEME.colors.success,
  },
  '429': {
    text: '429 Too Many Requests',
    color: THEME.colors.danger,
  },
  '503': {
    text: '503 Overloaded',
    color: THEME.colors.danger,
  },
};

/**
 * Pill status badge for HTTP responses ("200 OK", "429 Too Many Requests", etc.).
 */
export class StatusBadge extends Rect {
  public constructor(props: StatusBadgeProps) {
    const cfg = BADGE_CONFIG[props.kind];
    const label = props.customText ?? cfg.text;
    const estimatedWidth = Math.max(130, label.length * 14.5 + 40);

    super({
      width: estimatedWidth,
      height: 44,
      radius: THEME.radius.pill,
      fill: THEME.colors.surfaceElevated,
      stroke: cfg.color,
      lineWidth: 2.5,
      shadowColor: cfg.color,
      shadowBlur: 12,
      ...props,
    });

    this.add(
      <Txt
        text={label}
        fontFamily={THEME.font}
        fontSize={THEME.fontSize.badge}
        fontWeight={800}
        fill={cfg.color}
      />,
    );
  }

  /** Pops badge in, holds briefly, then fades away. */
  public *popAndFade(hold = 0.55): ThreadGenerator {
    const baseY = this.y();
    this.opacity(0);
    this.scale(0.8);
    yield* all(
      this.opacity(1, 0.2, THEME.easing.out),
      this.scale(1, 0.25, THEME.easing.pop),
      this.y(baseY - 12, 0.25, THEME.easing.out),
    );
    yield* waitFor(hold);
    yield* all(
      this.opacity(0, 0.25, THEME.easing.in),
      this.y(baseY - 26, 0.25, THEME.easing.in),
    );
    this.y(baseY);
  }
}
