import {Node, Rect, Txt, makeScene2D} from '@motion-canvas/2d';
import {all, createRef, waitFor} from '@motion-canvas/core';
import {
  Arrow,
  Client,
  CpuBar,
  RateLimiter,
  RequestPacket,
  SceneHeader,
  Server,
  StatusBadge,
} from '../components';
import {THEME} from '../theme';

/**
 * Scene 03 — Solution (10s)
 * Introduces the Rate Limiter as a gatekeeper between Client and Server.
 */
export default makeScene2D(function* (view) {
  view.fill(THEME.colors.bg);

  const root = createRef<Node>();
  const header = createRef<SceneHeader>();
  const client = createRef<Client>();
  const limiter = createRef<RateLimiter>();
  const server = createRef<Server>();
  const cpuBar = createRef<CpuBar>();
  const arrowIn = createRef<Arrow>();
  const arrowOut = createRef<Arrow>();
  const packetLayer = createRef<Node>();
  const badge200 = createRef<StatusBadge>();
  const flowCaption = createRef<Rect>();

  view.add(
    <Node ref={root} opacity={0}>
      <SceneHeader
        ref={header}
        title={'Add a Rate Limiter.'}
        subtitle={'A gatekeeper that decides which requests get through'}
      />

      <Arrow ref={arrowIn} from={[-410, 40]} to={[-135, 40]} end={0} />
      <Arrow ref={arrowOut} from={[135, 40]} to={[410, 40]} end={0} />

      <Node ref={packetLayer} />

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

      <Rect
        ref={flowCaption}
        y={355}
        width={680}
        height={62}
        radius={THEME.radius.pill}
        fill={THEME.colors.surface}
        stroke={THEME.colors.accent}
        lineWidth={2}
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
  yield* all(root().opacity(1, 0.5, THEME.easing.out), header().reveal(0.6));

  // 0.8 - 2.4s: Rate Limiter drops cleanly into place and arrows connect
  yield* all(
    limiter().y(40, 0.75, THEME.easing.pop),
    limiter().scale(1, 0.75, THEME.easing.pop),
    limiter().opacity(1, 0.5, THEME.easing.out),
  );
  yield* all(arrowIn().drawIn(0.45), arrowOut().drawIn(0.45));

  // 2.4 - 6.6s: Two sample requests pass smoothly through the gatekeeper
  for (let i = 0; i < 2; i++) {
    const pkt = new RequestPacket({label: 'REQ'});
    packetLayer().add(pkt);
    yield* pkt.travel([-410, 40], [-135, 40], 0.55);
    yield* limiter().pulse(THEME.colors.success, 0.3);
    yield* pkt.travel([135, 40], [410, 40], 0.55);
    pkt.remove();
    yield* all(
      server().pulse(THEME.colors.success, 0.3),
      badge200().popAndFade(0.35),
    );
  }

  // 6.6 - 9.4s: Architecture pill highlights & holds
  yield* flowCaption().opacity(1, 0.45, THEME.easing.out);
  yield* waitFor(2.65);

  // 9.4 - 10.0s: Fade out cleanly
  yield* root().opacity(0, 0.6, THEME.easing.in);
});
