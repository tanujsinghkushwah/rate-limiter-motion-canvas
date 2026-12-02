import {Circle, Node, Rect, Txt, makeScene2D} from '@motion-canvas/2d';
import {all, createRef, waitFor} from '@motion-canvas/core';
import {
  Arrow,
  Client,
  CpuBar,
  RateLimiter,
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
 * Scene 03 — Solution (10s)
 * Introduces the Rate Limiter as a gatekeeper between Client and Server.
 */
export default makeScene2D(function* (view) {
  view.fill(THEME.colors.bg);

  const root = createRef<Node>();
  const world = createRef<Node>();
  const backdrop = createRef<SceneBackdrop>();
  const header = createRef<SceneHeader>();
  const client = createRef<Client>();
  const limiter = createRef<RateLimiter>();
  const shockwave = createRef<Circle>();
  const server = createRef<Server>();
  const cpuBar = createRef<CpuBar>();
  const arrowIn = createRef<Arrow>();
  const arrowOut = createRef<Arrow>();
  const packetLayer = createRef<Node>();
  const badge200 = createRef<StatusBadge>();
  const flowCaption = createRef<Rect>();

  view.add(
    <Node ref={root} opacity={0}>
      <Node ref={world}>
        <SceneBackdrop
          ref={backdrop}
          glowColor={THEME.colors.primary}
          glowPosition={[0, 40]}
          glowOpacity={0.18}
        />

        <Arrow ref={arrowIn} from={[-410, 40]} to={[-135, 40]} end={0} />
        <Arrow ref={arrowOut} from={[135, 40]} to={[410, 40]} end={0} />

        <Node ref={packetLayer} />

        {/* Subtle gatekeeper drop-in shockwave ring */}
        <Circle
          ref={shockwave}
          x={0}
          y={40}
          size={160}
          stroke={THEME.colors.accent}
          lineWidth={4}
          opacity={0}
          scale={0.6}
        />

        <Client ref={client} x={-540} y={40} sublabel={'API Consumer'} />
        <RateLimiter
          ref={limiter}
          x={0}
          y={-60}
          scale={0.6}
          opacity={0}
          sublabel={'Gatekeeper'}
        />
        <Server ref={server} x={540} y={40} sublabel={'Backend Service'} />
        <CpuBar ref={cpuBar} x={540} y={195} initialUsage={0.22} />

        <StatusBadge
          ref={badge200}
          kind={'200'}
          x={540}
          y={-95}
          opacity={0}
        />
      </Node>

      {/* Fixed HUD layer */}
      <SceneHeader
        ref={header}
        title={'Add a Rate Limiter.'}
        subtitle={'A gatekeeper that decides which requests get through'}
      />

      <Rect
        ref={flowCaption}
        y={355}
        width={680}
        height={62}
        radius={THEME.radius.pill}
        fill={THEME.colors.surface}
        stroke={THEME.colors.accent}
        lineWidth={2}
        shadowColor={'#00000066'}
        shadowBlur={16}
        shadowOffsetY={6}
        opacity={0}
      >
        <Txt
          text={'Client   →   Rate Limiter   →   Backend Service'}
          fontFamily={THEME.font}
          fontSize={THEME.fontSize.body}
          fontWeight={700}
          fill={THEME.colors.text}
        />
      </Rect>
    </Node>,
  );

  // 0.0 - 0.8s: Reveal Client & Server
  setView(world(), [0, 0], 0.96);
  yield* all(
    root().opacity(1, 0.5, THEME.easing.out),
    focusView(world(), [0, 0], 1, 0.7, THEME.easing.out),
    header().reveal(0.6),
  );

  // 0.8 - 2.4s: Rate Limiter drops cleanly into place with shockwave + arrows connect
  yield* all(
    limiter().y(40, 0.75, THEME.easing.pop),
    limiter().scale(1, 0.75, THEME.easing.pop),
    limiter().opacity(1, 0.5, THEME.easing.out),
    backdrop().setGlow(THEME.colors.accent, [0, 40], 0.7),
    shockwave().opacity(0.65, 0.2).to(0, 0.55, THEME.easing.out),
    shockwave().scale(2.1, 0.75, THEME.easing.out),
  );
  yield* all(arrowIn().drawIn(0.45), arrowOut().drawIn(0.45));
  arrowIn().startFlow(THEME.colors.primary, 1.4, 0.4);
  arrowOut().startFlow(THEME.colors.success, 1.4, 0.4);

  // 2.4 - 6.6s: Two sample requests pass smoothly through the gatekeeper
  for (let i = 0; i < 2; i++) {
    const pkt = new RequestPacket({label: 'REQ'});
    packetLayer().add(pkt);
    yield* all(
      pkt.travel([-410, 40], [-135, 40], 0.55),
      arrowIn().pulse(THEME.colors.primary, 0.45),
    );
    yield* limiter().pulse(THEME.colors.success, 0.3);
    yield* all(
      pkt.travel([135, 40], [410, 40], 0.55),
      arrowOut().pulse(THEME.colors.success, 0.45),
    );
    pkt.remove();
    yield* all(
      server().pulse(THEME.colors.success, 0.3),
      badge200().popAndFade(0.35),
    );
  }

  // 6.6 - 9.4s: Architecture pill highlights & subtle camera zoom toward Rate Limiter
  // setting up the transition into Scene 04's close-up!
  yield* all(
    flowCaption().opacity(1, 0.45, THEME.easing.out),
    focusView(world(), [0, 40], 1.08, 2.2, THEME.easing.inOut),
  );
  yield* waitFor(0.9);

  // 9.4 - 10.0s: Fade out cleanly
  yield* root().opacity(0, 0.6, THEME.easing.in);
});
