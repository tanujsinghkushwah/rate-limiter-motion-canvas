import {Line, LineProps} from '@motion-canvas/2d';
import {
  PossibleColor,
  PossibleVector2,
  ThreadGenerator,
  all,
  createRef,
  spawn,
} from '@motion-canvas/core';
import {THEME} from '../theme';

export interface ArrowProps extends LineProps {
  from?: PossibleVector2;
  to?: PossibleVector2;
  flowColor?: PossibleColor;
}

/**
 * Clean directional connector arrow between system nodes with optional
 * animated traffic dashes and color/glow pulse feedback.
 */
export class Arrow extends Line {
  private readonly flowOverlay = createRef<Line>();
  private readonly baseStroke: LineProps['stroke'];
  private readonly baseWidth: number;
  private flowStarted = false;

  public constructor(props?: ArrowProps) {
    const points =
      props?.points ??
      (props?.from && props?.to ? [props.from, props.to] : [[0, 0], [100, 0]]);
    const baseStroke = props?.stroke ?? THEME.colors.border;
    const baseWidth =
      typeof props?.lineWidth === 'number' ? props.lineWidth : 5;

    super({
      points,
      stroke: baseStroke,
      lineWidth: baseWidth,
      endArrow: true,
      arrowSize: 16,
      lineCap: 'round',
      ...props,
    });

    this.baseStroke = baseStroke;
    this.baseWidth = baseWidth;

    this.add(
      <Line
        ref={this.flowOverlay}
        points={() => this.points()}
        end={() => this.end()}
        stroke={props?.flowColor ?? THEME.colors.primary}
        lineWidth={Math.max(2, baseWidth - 2)}
        lineDash={[10, 18]}
        lineCap={'round'}
        opacity={0}
      />,
    );
  }

  /** Animates the arrow drawing smoothly from start to end. */
  public *drawIn(duration = THEME.durations.fast): ThreadGenerator {
    this.end(0);
    yield* this.end(1, duration, THEME.easing.out);
  }

  /** Starts a subtle continuous dashed flow pulse along the arrow. */
  public startFlow(
    color: PossibleColor = THEME.colors.primary,
    speed = 1.6,
    opacity = 0.45,
  ): void {
    const overlay = this.flowOverlay();
    overlay.stroke(color);
    overlay.opacity(opacity);
    if (this.flowStarted) {
      return;
    }
    this.flowStarted = true;
    spawn(function* () {
      while (true) {
        overlay.lineDashOffset(overlay.lineDashOffset() - speed);
        yield;
      }
    });
  }

  /** Updates the color of the dashed flow overlay. */
  public *setFlowColor(
    color: PossibleColor,
    duration = THEME.durations.fast,
  ): ThreadGenerator {
    yield* this.flowOverlay().stroke(color, duration, THEME.easing.inOut);
  }

  /** Briefly pulses the line glow and width when traffic passes or gets blocked. */
  public *pulse(
    flashColor: PossibleColor = THEME.colors.primary,
    duration = 0.28,
  ): ThreadGenerator {
    this.shadowColor(flashColor);
    yield* all(
      this.stroke(flashColor, duration * 0.35, THEME.easing.out).to(
        this.baseStroke,
        duration * 0.65,
        THEME.easing.inOut,
      ),
      this.lineWidth(this.baseWidth + 2, duration * 0.35).to(
        this.baseWidth,
        duration * 0.65,
      ),
      this.shadowBlur(14, duration * 0.35).to(0, duration * 0.65),
    );
  }
}
