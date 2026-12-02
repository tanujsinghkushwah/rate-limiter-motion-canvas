import {Circle, Line, Rect} from '@motion-canvas/2d';
import {
  PossibleColor,
  ThreadGenerator,
  all,
  createRef,
  sequence,
} from '@motion-canvas/core';
import {THEME} from '../theme';
import {SystemBox, SystemBoxProps} from './SystemBox';

export type ServerHealth = 'healthy' | 'warning' | 'overloaded';

export interface ServerProps extends SystemBoxProps {}

/**
 * Backend Server node with a stacked 3-blade rack icon and animated health state.
 */
export class Server extends SystemBox {
  private readonly leds = [
    createRef<Circle>(),
    createRef<Circle>(),
    createRef<Circle>(),
  ];
  private readonly racks = [
    createRef<Rect>(),
    createRef<Rect>(),
    createRef<Rect>(),
  ];
  private readonly crashIcon = createRef<Rect>();

  public constructor(props?: ServerProps) {
    super({
      label: 'Server',
      accentColor: THEME.colors.success,
      ...props,
    });

    const accent = props?.accentColor ?? THEME.colors.success;

    this.iconSlot().add(
      <>
        {[-22, 0, 22].map((yPos, idx) => (
          <Rect
            ref={this.racks[idx]}
            width={76}
            height={16}
            y={yPos}
            radius={4}
            fill={THEME.colors.surfaceElevated}
            stroke={accent}
            lineWidth={2.5}
          >
            <Circle
              ref={this.leds[idx]}
              size={6}
              x={-24}
              fill={accent}
            />
            <Line
              points={[
                [-8, 0],
                [24, 0],
              ]}
              stroke={THEME.colors.textMuted}
              lineWidth={2.5}
              lineCap={'round'}
              opacity={0.5}
            />
          </Rect>
        ))}

        {/* Overload exclamation badge (hidden unless overloaded) */}
        <Rect
          ref={this.crashIcon}
          width={34}
          height={34}
          x={44}
          y={-32}
          radius={999}
          fill={THEME.colors.danger}
          stroke={THEME.colors.bg}
          lineWidth={3}
          scale={0}
          opacity={0}
        >
          <Line
            points={[
              [0, -8],
              [0, 2],
            ]}
            stroke={THEME.colors.bg}
            lineWidth={4}
            lineCap={'round'}
          />
          <Circle size={4.5} y={8} fill={THEME.colors.bg} />
        </Rect>
      </>,
    );
  }

  /** Transitions server border, rack LEDs, and optional crash badge smoothly. */
  public *setHealth(
    health: ServerHealth,
    duration = THEME.durations.fast,
  ): ThreadGenerator {
    const colorMap: Record<ServerHealth, PossibleColor> = {
      healthy: THEME.colors.success,
      warning: THEME.colors.warning,
      overloaded: THEME.colors.danger,
    };
    const nextColor = colorMap[health];
    const showCrash = health === 'overloaded';

    yield* all(
      this.stroke(nextColor, duration, THEME.easing.inOut),
      ...this.racks.map(r => r().stroke(nextColor, duration, THEME.easing.inOut)),
      ...this.leds.map(l => l().fill(nextColor, duration, THEME.easing.inOut)),
      this.crashIcon().scale(showCrash ? 1 : 0, duration, THEME.easing.pop),
      this.crashIcon().opacity(showCrash ? 1 : 0, duration),
    );
  }

  /** Subtle horizontal shake to visually convey overload distress. */
  public *shake(intensity = 10, duration = 0.45): ThreadGenerator {
    const originX = this.x();
    yield* sequence(
      duration / 5,
      this.x(originX - intensity, duration / 5),
      this.x(originX + intensity, duration / 5),
      this.x(originX - intensity * 0.6, duration / 5),
      this.x(originX + intensity * 0.6, duration / 5),
      this.x(originX, duration / 5),
    );
  }
}
