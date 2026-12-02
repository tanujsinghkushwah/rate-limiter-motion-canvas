import {Line} from '@motion-canvas/2d';
import {THEME} from '../theme';
import {SystemBox, SystemBoxProps} from './SystemBox';

export interface RateLimiterProps extends SystemBoxProps {}

/**
 * Rate Limiter gatekeeper node with a vector shield icon.
 */
export class RateLimiter extends SystemBox {
  public constructor(props?: RateLimiterProps) {
    super({
      label: 'Rate Limiter',
      accentColor: THEME.colors.accent,
      ...props,
    });

    const accent = props?.accentColor ?? THEME.colors.accent;

    this.iconSlot().add(
      <>
        {/* Shield silhouette */}
        <Line
          points={[
            [0, -34],
            [30, -22],
            [26, 12],
            [0, 32],
            [-26, 12],
            [-30, -22],
          ]}
          closed
          fill={THEME.colors.surfaceElevated}
          stroke={accent}
          lineWidth={3.5}
          radius={4}
        />
        {/* Inner gate bars */}
        <Line
          points={[
            [-10, -10],
            [-10, 10],
          ]}
          stroke={accent}
          lineWidth={3.5}
          lineCap={'round'}
        />
        <Line
          points={[
            [0, -14],
            [0, 14],
          ]}
          stroke={THEME.colors.primary}
          lineWidth={3.5}
          lineCap={'round'}
        />
        <Line
          points={[
            [10, -10],
            [10, 10],
          ]}
          stroke={accent}
          lineWidth={3.5}
          lineCap={'round'}
        />
      </>,
    );
  }
}
