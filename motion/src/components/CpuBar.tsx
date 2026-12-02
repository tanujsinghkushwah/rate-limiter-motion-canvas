import {
  Node,
  NodeProps,
  Rect,
  Txt,
  initial,
  signal,
} from '@motion-canvas/2d';
import {SimpleSignal} from '@motion-canvas/core';
import {THEME} from '../theme';

export interface CpuBarProps extends NodeProps {
  initialUsage?: number;
  barWidth?: number;
}

/**
 * Animated CPU utilization bar that shifts color smoothly:
 * green (<60%), amber (60–84%), red (>=85%).
 */
export class CpuBar extends Node {
  @initial(0.25)
  @signal()
  public declare readonly usage: SimpleSignal<number, this>;

  public constructor(props?: CpuBarProps) {
    super(props);

    const barW = props?.barWidth ?? 220;
    const barH = 22;
    if (props?.initialUsage !== undefined) {
      this.usage(props.initialUsage);
    }

    const barColor = () => {
      const u = this.usage();
      if (u >= 0.85) return THEME.colors.danger;
      if (u >= 0.6) return THEME.colors.warning;
      return THEME.colors.success;
    };

    this.add(
      <>
        <Txt
          y={-24}
          text={() => `CPU: ${Math.round(this.usage() * 100)}%`}
          fontFamily={THEME.font}
          fontSize={THEME.fontSize.small}
          fontWeight={700}
          fill={barColor}
        />
        {/* Track */}
        <Rect
          width={barW}
          height={barH}
          radius={999}
          fill={THEME.colors.surfaceElevated}
          stroke={THEME.colors.border}
          lineWidth={2}
        />
        {/* Active fill anchored to left edge */}
        <Rect
          width={() => Math.max(barH, barW * Math.min(1, Math.max(0, this.usage())))}
          height={barH - 4}
          x={() =>
            -barW / 2 +
            Math.max(barH, barW * Math.min(1, Math.max(0, this.usage()))) / 2
          }
          radius={999}
          fill={barColor}
        />
      </>,
    );
  }
}
