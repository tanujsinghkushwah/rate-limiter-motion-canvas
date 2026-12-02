import {Node, Rect, Txt, makeScene2D} from '@motion-canvas/2d';
import {all, createRef, createSignal, waitFor} from '@motion-canvas/core';
import {
  Arrow,
  Bucket,
  Client,
  CpuBar,
  RequestPacket,
  SceneBackdrop,
  SceneHeader,
  Server,
  StatusBadge,
  focusView,
  setView,
} from '../components';
import {THEME} from '../theme';

/**
 * Scene 05 — Rejection (15s)
 * Continues seamlessly from the empty bucket (0 / 5): requests bounce back
 * with HTTP 429 while the backend server stays calm and healthy, then recovers on refill.
 */
export default makeScene2D(function* (view) {
  view.fill(THEME.colors.bg);

  const root = createRef<Node>();
  const world = createRef<Node>();
  const backdrop = createRef<SceneBackdrop>();
  const header = createRef<SceneHeader>();
  const client = createRef<Client>();
  const server = createRef<Server>();
  const cpuBar = createRef<CpuBar>();
  const arrowIn = createRef<Arrow>();
  const arrowOut = createRef<Arrow>();
  const bucket = createRef<Bucket>();
  const packetLayer = createRef<Node>();
  const badge429 = createRef<StatusBadge>();
  const badge200 = createRef<StatusBadge>();
  const refillPill = createRef<Rect>();
  const captionText = createSignal(
    'Bucket empty (0 / 5)  →  429 Too Many Requests',
  );

  view.add(
    <Node ref={root} opacity={0}>
      <Node ref={world}>
        <SceneBackdrop
          ref={backdrop}
          glowColor={THEME.colors.danger}
          glowPosition={[-40, 40]}
          glowOpacity={0.22}
        />

        <Arrow ref={arrowIn} from={[-520, 40]} to={[-230, 40]} />
        <Arrow ref={arrowOut} from={[150, 40]} to={[490, 40]} />

        <Node ref={packetLayer} />

        <Client
          ref={client}
          x={-640}
          y={40}
          width={220}
          sublabel={'Flooding Client'}
        />

        <Rect
          x={-40}
          y={40}
          width={370}
          height={390}
          radius={THEME.radius.card}
          fill={THEME.colors.surfaceElevated}
          stroke={THEME.colors.accent}
          lineWidth={3}
          shadowColor={'#00000066'}
          shadowBlur={24}
          shadowOffsetY={10}
        >
          <Txt
            y={-160}
            text={'Rate Limiter'}
            fontFamily={THEME.font}
            fontSize={THEME.fontSize.body}
            fontWeight={800}
            fill={THEME.colors.accent}
          />

          <Bucket ref={bucket} y={12} capacity={5} initialCount={0} />

          <Rect
            ref={refillPill}
            y={-118}
            width={126}
            height={34}
            radius={THEME.radius.pill}
            fill={THEME.colors.surface}
            stroke={THEME.colors.success}
            lineWidth={2}
            opacity={0}
          >
            <Txt
              text={'+1 token'}
              fontFamily={THEME.font}
              fontSize={THEME.fontSize.small}
              fontWeight={800}
              fill={THEME.colors.success}
            />
          </Rect>
        </Rect>

        <Server ref={server} x={610} y={40} width={220} sublabel={'Protected'} />
        <CpuBar ref={cpuBar} x={610} y={195} initialUsage={0.18} barWidth={200} />

        <StatusBadge
          ref={badge429}
          kind={'429'}
          x={-40}
          y={-195}
          opacity={0}
        />
        <StatusBadge
          ref={badge200}
          kind={'200'}
          x={610}
          y={-95}
          opacity={0}
        />
      </Node>

      {/* Fixed HUD layer */}
      <SceneHeader
        ref={header}
        title={'Bucket empty = Rejected'}
        subtitle={'Excess requests stop before reaching your server'}
      />

      <Rect
        y={375}
        width={760}
        height={60}
        radius={THEME.radius.pill}
        fill={THEME.colors.surface}
        stroke={THEME.colors.border}
        lineWidth={2}
        shadowColor={'#00000066'}
        shadowBlur={16}
        shadowOffsetY={6}
      >
        <Txt
          text={() => captionText()}
          fontFamily={THEME.font}
          fontSize={THEME.fontSize.body}
          fontWeight={700}
          fill={THEME.colors.text}
        />
      </Rect>
    </Node>,
  );

  // 0.0 - 1.2s: Continue zoomed framing from Scene 04's empty bucket
  setView(world(), [-70, 35], 1.07);
  yield* all(root().opacity(1, 0.5, THEME.easing.out), header().reveal(0.6));
  arrowIn().startFlow(THEME.colors.danger, 1.5, 0.4);
  arrowOut().startFlow(THEME.colors.success, 1.1, 0.2);
  yield* bucket().flashEmpty(0.45);

  // 1.05 - 8.40s: 3 excess requests bounce back with impact sparks + 429 Too Many Requests
  for (let i = 0; i < 3; i++) {
    const pkt = new RequestPacket({label: 'REQ'});
    packetLayer().add(pkt);
    yield* all(
      pkt.bounceBack([-520, 40], [-235, 40], 0.85),
      arrowIn().pulse(THEME.colors.danger, 0.45),
      bucket().flashEmpty(0.35),
      badge429().popAndFade(0.55),
    );
    pkt.remove();
    yield* waitFor(1.4);
  }

  // 8.40 - 11.18s: Widen camera smoothly on refill + next request succeeds (200 OK)
  captionText('1 token refills  →  next request passes (200 OK)');
  refillPill().y(-138);
  yield* all(
    focusView(world(), [0, 0], 1, 0.9, THEME.easing.inOut),
    backdrop().setGlow(THEME.colors.success, [200, 40], 0.9),
    arrowIn().setFlowColor(THEME.colors.primary, 0.5),
    refillPill().opacity(1, 0.2, THEME.easing.out),
    refillPill().y(-118, 0.35, THEME.easing.out),
    bucket().refillToken(0.35),
  );
  yield* refillPill().opacity(0, 0.25);

  const okPkt = new RequestPacket({label: 'REQ'});
  packetLayer().add(okPkt);
  yield* all(
    okPkt.travel([-520, 40], [-230, 40], 0.45),
    arrowIn().pulse(THEME.colors.primary, 0.35),
  );
  yield* bucket().consumeToken(0.28);
  yield* all(
    okPkt.travel([150, 40], [490, 40], 0.45),
    arrowOut().pulse(THEME.colors.success, 0.35),
  );
  okPkt.remove();
  yield* all(
    server().pulse(THEME.colors.success, 0.3),
    badge200().popAndFade(0.5),
  );

  // 11.18 - 15.0s: Final takeaway hold & fade out
  captionText('Floods stop at the gate. Server stays healthy.');
  yield* waitFor(3.0);
  yield* root().opacity(0, 0.6, THEME.easing.in);
});
