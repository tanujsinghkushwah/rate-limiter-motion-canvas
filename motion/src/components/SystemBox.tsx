import {Rect, RectProps, Txt, Node, initial, colorSignal, signal} from '@motion-canvas/2d';
import {
  ColorSignal,
  PossibleColor,
  SimpleSignal,
  ThreadGenerator,
  all,
  createRef,
} from '@motion-canvas/core';
import {THEME} from '../theme';

export interface SystemBoxProps extends RectProps {
  label?: string;
  sublabel?: string;
  accentColor?: PossibleColor;
}

/**
 * Shared styled container card for architectural nodes (Client, Server, RateLimiter).
 */
export class SystemBox extends Rect {
  @initial(THEME.colors.primary)
  @colorSignal()
  public declare readonly accentColor: ColorSignal<this>;

  @initial('')
  @signal()
  public declare readonly labelText: SimpleSignal<string, this>;

  protected readonly iconSlot = createRef<Node>();
  protected readonly titleRef = createRef<Txt>();
  protected readonly subRef = createRef<Txt>();

  public constructor(props?: SystemBoxProps) {
    const accent = props?.accentColor ?? THEME.colors.primary;
    super({
      width: 240,
      height: 190,
      radius: THEME.radius.card,
      fill: THEME.colors.surface,
      stroke: accent,
      lineWidth: 3,
      shadowColor: '#00000066',
      shadowBlur: 24,
      shadowOffsetY: 10,
      ...props,
    });

    this.accentColor(accent);
    if (props?.label) {
      this.labelText(props.label);
    }

    this.add(
      <>
        <Node ref={this.iconSlot} y={-28} />
        <Txt
          ref={this.titleRef}
          y={44}
          text={() => this.labelText()}
          fontFamily={THEME.font}
          fontSize={THEME.fontSize.label}
          fontWeight={700}
          fill={THEME.colors.text}
        />
        {props?.sublabel && (
          <Txt
            ref={this.subRef}
            y={74}
            text={props.sublabel}
            fontFamily={THEME.font}
            fontSize={THEME.fontSize.small}
            fontWeight={500}
            fill={THEME.colors.textMuted}
          />
        )}
      </>,
    );
  }

  /** Briefly pulses the border and scale to acknowledge an event. */
  public *pulse(
    flashColor: PossibleColor = this.accentColor(),
    duration = THEME.durations.fast,
  ): ThreadGenerator {
    const prevStroke = this.stroke();
    yield* all(
      this.scale(1.06, duration * 0.45, THEME.easing.out).to(
        1,
        duration * 0.55,
        THEME.easing.inOut,
      ),
      this.stroke(flashColor, duration * 0.4).to(prevStroke, duration * 0.6),
    );
  }
}
