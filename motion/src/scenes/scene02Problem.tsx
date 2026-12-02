import {Layout, Node, Rect, Txt, makeScene2D} from '@motion-canvas/2d';
import {
  all,
  createRef,
  sequence,
  waitFor,
} from '@motion-canvas/core';
import {
  Arrow,
  Client,
  CpuBar,
  RequestPacket,
  SceneBackdrop,
  SceneHeader,
  Server,
  StatusBadge,
  focusView,
} from '../components';
import {THEME} from '../theme';

/**
 * Scene 02 — Problem (12s)
 * Shows downstream impact: CPU hits 100%, server throws 503, and other users time out.
 */
export default makeScene2D(function* (view) {
  view.fill(THEME.colors.bg);

  const root = createRef<Node>();
  const world = createRef<Node>();
  const backdrop = createRef<SceneBackdrop>();
  const header = createRef<SceneHeader>();
  const floodClient = createRef<Client>();
  const normalClient = createRef<Client>();
  const server = createRef<Server>();
  const cpuBar = createRef<CpuBar>();
  const floodArrow = createRef<Arrow>();
  const normalArrow = createRef<Arrow>();
  const badge503 = createRef<StatusBadge>();
  const packetLayer = createRef<Node>();
  const timeoutText = createRef<Txt>();
  const impactPills = [
    createRef<Rect>(),
    createRef<Rect>(),
    createRef<Rect>(),
  ];

  view.add(
    <Node ref={root} opacity={0}>
      <Node ref={world}>
        <SceneBackdrop
          ref={backdrop}
          glowColor={THEME.colors.warning}
          glowPosition={[380, 40]}
          glowOpacity={0.2}
        />

        <Arrow
          ref={floodArrow}
          from={[-370, -35]}
          to={[330, 15]}
          stroke={THEME.colors.danger}
        />
        <Arrow ref={normalArrow} from={[-370, 210]} to={[330, 65]} />

        <Node ref={packetLayer} />

        <Client
          ref={floodClient}
          x={-500}
          y={-40}
          accentColor={THEME.colors.danger}
          label={'Heavy Client'}
          sublabel={'10,000 req/s'}
        />
        <Client
          ref={normalClient}
          x={-500}
          y={220}
          accentColor={THEME.colors.primary}
          label={'Other Users'}
          sublabel={'Normal traffic'}
        />

        <Server ref={server} x={460} y={40} sublabel={'Backend + DB'} />
        <CpuBar ref={cpuBar} x={460} y={195} initialUsage={0.35} />

        <StatusBadge
          ref={badge503}
          kind={'503'}
          x={460}
          y={-95}
          opacity={0}
        />

        <Txt
          ref={timeoutText}
          x={10}
          y={180}
          text={'Timeout!'}
          fontFamily={THEME.font}
          fontSize={THEME.fontSize.badge}
          fontWeight={800}
          fill={THEME.colors.danger}
          opacity={0}
        />
      </Node>

      {/* Fixed HUD layer */}
      <SceneHeader
        ref={header}
        title={'Your backend gets overwhelmed.'}
        subtitle={'One flood hurts every user'}
      />

      <Layout
        y={360}
        layout
        direction={'row'}
        gap={24}
      >
        {['CPU: 100%', 'Database stalled', 'Every other user suffers'].map(
          (label, idx) => (
            <Rect
              ref={impactPills[idx]}
              layout
              alignItems={'center'}
              justifyContent={'center'}
              padding={[12, 24]}
              radius={THEME.radius.pill}
              fill={THEME.colors.surface}
              stroke={THEME.colors.danger}
              lineWidth={2}
              shadowColor={'#00000066'}
              shadowBlur={14}
              shadowOffsetY={6}
              opacity={0}
              scale={0.88}
            >
              <Txt
                text={label}
                fontFamily={THEME.font}
                fontSize={THEME.fontSize.body}
                fontWeight={700}
                fill={THEME.colors.text}
              />
            </Rect>
          ),
        )}
      </Layout>
    </Node>,
  );

  // 0.0 - 0.8s: Reveal scene with subtle push-in
  yield* all(root().opacity(1, 0.5, THEME.easing.out), header().reveal(0.6));
  floodArrow().startFlow(THEME.colors.danger, 2.0, 0.5);
  normalArrow().startFlow(THEME.colors.primary, 1.0, 0.25);

  // 0.8 - 4.8s: Heavy client floods server while CPU climbs 35% -> 78% -> 100%
  const floodBurst = Array.from({length: 12}, (_, i) => {
    const pkt = new RequestPacket({
      compact: true,
      color: i > 5 ? THEME.colors.danger : THEME.colors.warning,
      opacity: 0,
    });
    packetLayer().add(pkt);
    return pkt;
  });

  yield* all(
    cpuBar().usage(0.78, 1.8, THEME.easing.inOut).to(1.0, 2.0, THEME.easing.in),
    server().setHealth('warning', 1.8),
    backdrop().setGlow(THEME.colors.danger, [460, 40], 3.2),
    focusView(world(), [140, 35], 1.1, 3.8, THEME.easing.inOut),
    sequence(
      0.24,
      ...floodBurst.map(pkt => pkt.travel([-370, -35], [330, 15], 0.6)),
    ),
  );

  // 4.8 - 7.8s: Server crashes + normal user's request stalls and times out
  const normalPkt = new RequestPacket({
    label: 'GET',
    color: THEME.colors.primary,
  });
  packetLayer().add(normalPkt);

  yield* all(
    server().setHealth('overloaded', 0.3),
    server().shake(12, 0.5),
    floodArrow().pulse(THEME.colors.danger, 0.45),
    badge503().opacity(1, 0.3, THEME.easing.out),
    focusView(world(), [0, 0], 1, 1.1, THEME.easing.inOut),
    normalPkt.travel([-370, 210], [-20, 138], 1.1),
  );

  yield* all(
    normalPkt.fill(THEME.colors.danger, 0.25),
    normalPkt.opacity(0, 0.6, THEME.easing.in),
    normalArrow().setFlowColor(THEME.colors.danger, 0.4),
    timeoutText().opacity(1, 0.25).wait(0.85).to(0, 0.4),
  );

  // 7.8 - 11.4s: Impact summary pills cascade in sequentially & hold
  yield* sequence(
    0.16,
    ...impactPills.map(ref =>
      all(
        ref().opacity(1, 0.35, THEME.easing.out),
        ref().scale(1, 0.4, THEME.easing.pop),
      ),
    ),
  );
  yield* waitFor(3.68);

  // 11.4 - 12.0s: Fade out cleanly
  yield* root().opacity(0, 0.6, THEME.easing.in);
});
