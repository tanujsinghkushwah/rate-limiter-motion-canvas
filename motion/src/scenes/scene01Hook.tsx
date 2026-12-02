import {Node, Rect, Txt, makeScene2D} from '@motion-canvas/2d';
import {
  all,
  createRef,
  createSignal,
  sequence,
  waitFor,
} from '@motion-canvas/core';
import {
  Arrow,
  Client,
  RequestPacket,
  SceneHeader,
  Server,
} from '../components';
import {THEME} from '../theme';

/**
 * Scene 01 — Hook (8s)
 * Poses the core problem: a single client flooding an unprotected server with 10,000 requests.
 */
export default makeScene2D(function* (view) {
  view.fill(THEME.colors.bg);

  const root = createRef<Node>();
  const header = createRef<SceneHeader>();
  const client = createRef<Client>();
  const server = createRef<Server>();
  const arrow = createRef<Arrow>();
  const packetLayer = createRef<Node>();
  const counterBadge = createRef<Rect>();
  const requestCount = createSignal(1);

  view.add(
    <Node ref={root} opacity={0}>
      <SceneHeader
        ref={header}
        title={'What if one user sends 10,000 requests?'}
        subtitle={'1 client  •  no limits'}
      />

      <Arrow ref={arrow} from={[-310, 60]} to={[310, 60]} />
      <Node ref={packetLayer} />

      <Client ref={client} x={-440} y={60} sublabel={'Single User'} />
      <Server ref={server} x={440} y={60} sublabel={'Unprotected API'} />

      <Rect
        ref={counterBadge}
        y={270}
        width={420}
        height={64}
        radius={THEME.radius.pill}
        fill={THEME.colors.surface}
        stroke={THEME.colors.primary}
        lineWidth={2.5}
      >
        <Txt
          text={() =>
            `Requests sent: ${Math.round(requestCount()).toLocaleString('en-US')}`
          }
          fontFamily={THEME.font}
          fontSize={THEME.fontSize.label}
          fontWeight={700}
          fill={THEME.colors.text}
        />
      </Rect>
    </Node>,
  );

  // 0.0 - 0.8s: Reveal scene
  yield* all(
    root().opacity(1, 0.5, THEME.easing.out),
    header().reveal(0.6),
    arrow().drawIn(0.6),
  );

  // 0.8 - 1.6s: Single normal request
  const firstPacket = new RequestPacket();
  packetLayer().add(firstPacket);
  yield* firstPacket.travel([-310, 60], [310, 60], 0.65);
  firstPacket.remove();
  yield* server().pulse(THEME.colors.success, 0.25);

  // 1.6 - 5.8s: Sudden flood of request packets + ticking counter to 10,000
  const floodPackets = Array.from({length: 18}, (_, idx) => {
    const yOffset = ((idx % 5) - 2) * 18;
    const pkt = new RequestPacket({
      compact: true,
      color: idx > 10 ? THEME.colors.danger : THEME.colors.warning,
      opacity: 0,
    });
    packetLayer().add(pkt);
    return {pkt, yOffset};
  });

  yield* all(
    requestCount(10000, 4.0, THEME.easing.in),
    counterBadge().stroke(THEME.colors.danger, 2.5, THEME.easing.in),
    server().setHealth('warning', 1.8),
    sequence(
      0.16,
      ...floodPackets.map(({pkt, yOffset}) =>
        pkt.travel([-310, 60 + yOffset], [310, 60 + yOffset * 1.4], 0.52),
      ),
    ),
  );

  // 5.8 - 7.5s: Server overloaded pulse & hold for reading
  yield* all(
    server().setHealth('overloaded', 0.35),
    server().shake(8, 0.45),
    counterBadge().scale(1.06, 0.3, THEME.easing.pop).to(1, 0.3),
  );
  yield* waitFor(1.4);

  // 7.5 - 8.0s: Fade out cleanly
  yield* root().opacity(0, 0.5, THEME.easing.in);
});
