import {Node, NodeProps, Txt, initial, signal} from '@motion-canvas/2d';
import {SimpleSignal, ThreadGenerator, all, createRef} from '@motion-canvas/core';
import {THEME} from '../theme';

export interface SceneHeaderProps extends NodeProps {
  title: string;
  subtitle?: string;
}

/**
 * Consistent large, mobile-readable header banner placed near the top of scenes.
 */
export class SceneHeader extends Node {
  @initial('')
  @signal()
  public declare readonly titleText: SimpleSignal<string, this>;

  @initial('')
  @signal()
  public declare readonly subtitleText: SimpleSignal<string, this>;

  private readonly titleRef = createRef<Txt>();
  private readonly subtitleRef = createRef<Txt>();

  public constructor(props: SceneHeaderProps) {
    super({
      y: -380,
      ...props,
    });

    this.titleText(props.title);
    if (props.subtitle) {
      this.subtitleText(props.subtitle);
    }

    this.add(
      <>
        <Txt
          ref={this.titleRef}
          text={() => this.titleText()}
          fontFamily={THEME.font}
          fontSize={THEME.fontSize.title}
          fontWeight={800}
          fill={THEME.colors.text}
          textAlign={'center'}
        />
        <Txt
          ref={this.subtitleRef}
          y={58}
          text={() => this.subtitleText()}
          fontFamily={THEME.font}
          fontSize={THEME.fontSize.subtitle}
          fontWeight={500}
          fill={THEME.colors.textMuted}
          textAlign={'center'}
        />
      </>,
    );
  }

  /** Smooth fade + slight upward slide into place. */
  public *reveal(duration = THEME.durations.normal): ThreadGenerator {
    this.opacity(0);
    const targetY = this.y();
    this.y(targetY + 20);
    yield* all(
      this.opacity(1, duration, THEME.easing.out),
      this.y(targetY, duration, THEME.easing.out),
    );
  }
}
