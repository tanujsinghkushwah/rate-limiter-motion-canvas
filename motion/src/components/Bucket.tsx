import {
  Line,
  Node,
  NodeProps,
  Rect,
  Txt,
  initial,
  signal,
} from '@motion-canvas/2d';
import {
  SimpleSignal,
  ThreadGenerator,
  all,
  createRef,
} from '@motion-canvas/core';
import {THEME} from '../theme';
import {Token} from './Token';

export interface BucketProps extends NodeProps {
  capacity?: number;
  initialCount?: number;
}

/**
 * Visual Token Bucket container with capacity ticks, stacked Tokens,
 * and an accurate live count readout.
 */
export class Bucket extends Node {
  public readonly maxCapacity: number;

  @initial(5)
  @signal()
  public declare readonly tokenCount: SimpleSignal<number, this>;

  private readonly outlineRef = createRef<Line>();
  private readonly tokens: Token[] = [];
  private readonly slotYs: number[] = [];

  public constructor(props?: BucketProps) {
    super(props);

    this.maxCapacity = props?.capacity ?? 5;
    const startCount = Math.max(
      0,
      Math.min(this.maxCapacity, props?.initialCount ?? this.maxCapacity),
    );
    this.tokenCount(startCount);

    const bucketW = 166;
    const bucketH = 226;
    const slotSpacing = 38;
    const bottomY = bucketH / 2 - 28;

    const borderColor = () =>
      this.tokenCount() === 0 ? THEME.colors.danger : THEME.colors.accent;

    this.add(
      <>
        {/* Subtle dark glass fill behind tokens */}
        <Rect
          width={bucketW - 6}
          height={bucketH - 8}
          y={4}
          radius={[4, 4, 18, 18]}
          fill={THEME.colors.surface}
          opacity={0.95}
        />

        {/* U-shaped open-top bucket outline */}
        <Line
          ref={this.outlineRef}
          points={[
            [-bucketW / 2, -bucketH / 2],
            [-bucketW / 2, bucketH / 2],
            [bucketW / 2, bucketH / 2],
            [bucketW / 2, -bucketH / 2],
          ]}
          radius={18}
          stroke={borderColor}
          lineWidth={5}
          lineCap={'round'}
          shadowColor={borderColor}
          shadowBlur={14}
        />

        {/* Capacity readout underneath */}
        <Txt
          y={bucketH / 2 + 34}
          text={() => `Tokens: ${this.tokenCount()} / ${this.maxCapacity}`}
          fontFamily={THEME.font}
          fontSize={THEME.fontSize.body}
          fontWeight={700}
          fill={() =>
            this.tokenCount() === 0 ? THEME.colors.danger : THEME.colors.text
          }
        />
      </>,
    );

    // Create stacked Token slots from bottom (index 0) to top (capacity - 1)
    for (let i = 0; i < this.maxCapacity; i++) {
      const slotY = bottomY - i * slotSpacing;
      this.slotYs.push(slotY);
      const token = new Token({
        y: slotY,
        opacity: i < startCount ? 1 : 0,
      });
      this.tokens.push(token);
      this.add(token);
    }
  }

  /** Consumes the topmost available token; flashes empty if 0 remain. */
  public *consumeToken(duration = 0.28): ThreadGenerator {
    const current = this.tokenCount();
    if (current <= 0) {
      yield* this.flashEmpty();
      return;
    }

    const idx = current - 1;
    this.tokenCount(idx);
    yield* this.tokens[idx].consume(duration);
  }

  /** Refills one token if below capacity. */
  public *refillToken(duration = 0.3): ThreadGenerator {
    const current = this.tokenCount();
    if (current >= this.maxCapacity) {
      return;
    }

    this.tokens[current].y(this.slotYs[current]);
    this.tokenCount(current + 1);
    yield* this.tokens[current].spawn(duration);
  }

  /** Briefly pulses the empty bucket outline to emphasize 0 tokens remaining. */
  public *flashEmpty(duration = 0.3): ThreadGenerator {
    yield* all(
      this.outlineRef().lineWidth(9, duration * 0.45).to(5, duration * 0.55),
      this.scale(1.04, duration * 0.45, THEME.easing.out).to(
        1,
        duration * 0.55,
        THEME.easing.inOut,
      ),
    );
  }
}
