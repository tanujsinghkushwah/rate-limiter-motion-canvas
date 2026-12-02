import {Line, Rect} from '@motion-canvas/2d';
import {THEME} from '../theme';
import {SystemBox, SystemBoxProps} from './SystemBox';

export interface ClientProps extends SystemBoxProps {}

/**
 * Client node with a clean vector laptop icon.
 */
export class Client extends SystemBox {
  public constructor(props?: ClientProps) {
    super({
      label: 'Client',
      accentColor: THEME.colors.primary,
      ...props,
    });

    const color = props?.accentColor ?? THEME.colors.primary;

    this.iconSlot().add(
      <>
        {/* Laptop screen */}
        <Rect
          width={64}
          height={42}
          y={-6}
          radius={6}
          fill={THEME.colors.surfaceElevated}
          stroke={color}
          lineWidth={3.5}
        />
        {/* Screen inner line */}
        <Line
          points={[
            [-18, -10],
            [18, -10],
          ]}
          stroke={color}
          lineWidth={3}
          lineCap={'round'}
          opacity={0.7}
        />
        <Line
          points={[
            [-18, 0],
            [8, 0],
          ]}
          stroke={color}
          lineWidth={3}
          lineCap={'round'}
          opacity={0.45}
        />
        {/* Laptop base */}
        <Rect
          width={84}
          height={8}
          y={22}
          radius={4}
          fill={color}
        />
      </>,
    );
  }
}
