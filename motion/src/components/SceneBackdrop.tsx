import {
  Circle,
  Gradient,
  Grid,
  Node,
  NodeProps,
  colorSignal,
  initial,
} from '@motion-canvas/2d';
import {
  ColorSignal,
  PossibleColor,
  PossibleVector2,
  ThreadGenerator,
  Vector2,
  all,
  createRef,
  createSignal,
} from '@motion-canvas/core';
import {THEME} from '../theme';

export interface SceneBackdropProps extends NodeProps {
  glowColor?: PossibleColor;
  glowPosition?: PossibleVector2;
  glowRadius?: number;
  glowOpacity?: number;
  gridOpacity?: number;
}

/**
 * Studio-grade background layer: oversized subtle architectural grid +
 * animated radial ambient glow behind the active diagram focus.
 */
export class SceneBackdrop extends Node {
  @initial(THEME.colors.primary)
  @colorSignal()
  public declare readonly glowColor: ColorSignal<this>;

  private readonly glowCircle = createRef<Circle>();
  private readonly radiusSignal = createSignal<number>(520);

  public constructor(props?: SceneBackdropProps) {
    super(props);

    if (props?.glowColor) {
      this.glowColor(props.glowColor);
    }
    if (props?.glowRadius !== undefined) {
      this.radiusSignal(props.glowRadius);
    }

    const startPos = new Vector2(props?.glowPosition ?? [0, 30]);

    this.add(
      <>
        <Grid
          width={2800}
          height={1800}
          spacing={64}
          stroke={THEME.colors.border}
          lineWidth={1}
          opacity={props?.gridOpacity ?? 0.22}
        />
        <Circle
          ref={this.glowCircle}
          x={startPos.x}
          y={startPos.y}
          size={() => this.radiusSignal() * 2}
          opacity={props?.glowOpacity ?? 0.2}
          fill={() =>
            new Gradient({
              type: 'radial',
              fromRadius: 0,
              toRadius: this.radiusSignal(),
              stops: [
                {offset: 0, color: this.glowColor()},
                {offset: 1, color: '#0B102000'},
              ],
            })
          }
        />
      </>,
    );
  }

  /** Smoothly shifts the ambient glow color and focal position. */
  public *setGlow(
    color: PossibleColor,
    pos?: PossibleVector2,
    duration = THEME.durations.normal,
  ): ThreadGenerator {
    const target = pos ? new Vector2(pos) : this.glowCircle().position();
    yield* all(
      this.glowColor(color, duration, THEME.easing.inOut),
      this.glowCircle().position(target, duration, THEME.easing.inOut),
    );
  }
}
