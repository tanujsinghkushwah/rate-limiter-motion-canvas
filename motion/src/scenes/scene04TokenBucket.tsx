import {Layout, Node, Rect, Txt, makeScene2D} from '@motion-canvas/2d';
import {
  all,
  createRef,
  createSignal,
  waitFor,
} from '@motion-canvas/core';
import {
  Arrow,
  Bucket,
  Client,
  CpuBar,
  RequestPacket,
  SceneHeader,
  Server,
  StatusBadge,
} from '../components';
import {THEME} from '../theme';

/**
 * Scene 04 — Token Bucket (30s)
 * Demonstrates fixed capacity (5), steady refill (+1/sec), burst spending,
 * refill recovery, and draining visibly to 0 / 5 before Scene 05.
 */
export default makeScene2D(function* (view) {
  view.fill(THEME.colors.bg);

  const root = createRef<Node>();
  const header = createRef<SceneHeader>();
  const client = createRef<Client>();
  const server = createRef<Server>();
  const cpuBar = createRef<CpuBar>();
  const bucket = createRef<Bucket>();
  const packetLayer = createRef<Node>();
  const badge200 = createRef<StatusBadge>();
  const refillPill = createRef<Rect>();
  const ruleCards = [
    createRef<Rect>(),
    createRef<Rect>(),
    createRef<Rect>(),
  ];
  const captionText = createSignal('1 request = 1 token  →  200 OK');

  view.add(
    <Node ref={root} opacity={0}>
      <SceneHeader
        ref={header}
        title={'How it works: Token Bucket'}
        subtitle={'Capacity: 5 tokens   •   Refill: +1 token / sec'}
      />

      <Arrow from={[-520, 40]} to={[-280, 40]} />
      <Arrow from={[200, 40]} to={[490, 40]} />

      <Node ref={packetLayer} />

      <Client ref={client} x={-640} y={40} width={220} sublabel={'Client'} />

      {/* Enlarged Rate Limiter inspection container */}
      <Rect
        x={-40}
        y={40}
        width={470}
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
          text={'Rate Limiter  (Token Bucket)'}
          fontFamily={THEME.font}
          fontSize={THEME.fontSize.body}
          fontWeight={800}
          fill={THEME.colors.accent}
        />

        <Bucket ref={bucket} x={-118} y={12} capacity={5} initialCount={5} />

        {/* +1 token refill indicator */}
        <Rect
          ref={refillPill}
          x={-118}
          y={-122}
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

        {/* Rule callout stack on the right side of the container */}
        <Layout x={96} y={12} layout direction={'column'} gap={18}>
          {[
            'Capacity: 5 tokens',
            'Refill: +1 / sec',
            '1 req = 1 token',
          ].map((rule, idx) => (
            <Rect
              ref={ruleCards[idx]}
              layout
              alignItems={'center'}
              justifyContent={'center'}
              width={215}
              height={54}
              radius={14}
              fill={THEME.colors.surface}
              stroke={THEME.colors.border}
              lineWidth={2}
            >
              <Txt
                text={rule}
                fontFamily={THEME.font}
                fontSize={THEME.fontSize.small}
                fontWeight={700}
                fill={THEME.colors.text}
              />
            </Rect>
          ))}
        </Layout>
      </Rect>

      <Server ref={server} x={610} y={40} width={220} sublabel={'Healthy'} />
      <CpuBar ref={cpuBar} x={610} y={195} initialUsage={0.24} barWidth={200} />

      <StatusBadge
        ref={badge200}
        kind={'200'}
        x={610}
        y={-95}
        opacity={0}
      />

      {/* Bottom dynamic explanation pill */}
      <Rect
        y={375}
        width={680}
        height={60}
        radius={THEME.radius.pill}
        fill={THEME.colors.surface}
        stroke={THEME.colors.border}
        lineWidth={2}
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

  function* sendAllowedRequest(holdAfter = 0.25) {
    const pkt = new RequestPacket({label: 'REQ'});
    packetLayer().add(pkt);
    yield* pkt.travel([-520, 40], [-280, 40], 0.45);
    yield* bucket().consumeToken(0.26);
    yield* pkt.travel([200, 40], [490, 40], 0.45);
    pkt.remove();
    yield* all(
      server().pulse(THEME.colors.success, 0.28),
      badge200().popAndFade(0.32),
    );
    if (holdAfter > 0) {
      yield* waitFor(holdAfter);
    }
  }

  function* animateRefillTick() {
    refillPill().y(-138);
    yield* all(
      refillPill().opacity(1, 0.2, THEME.easing.out),
      refillPill().y(-118, 0.35, THEME.easing.out),
      bucket().refillToken(0.32),
    );
    yield* refillPill().opacity(0, 0.25, THEME.easing.in);
  }

  // 0.0 - 1.5s: Reveal scene
  yield* all(root().opacity(1, 0.6, THEME.easing.out), header().reveal(0.6));
  yield* waitFor(0.9);

  // 1.5 - 7.5s: Highlight the three Token Bucket rules sequentially
  for (let i = 0; i < ruleCards.length; i++) {
    const card = ruleCards[i]();
    yield* all(
      card.stroke(THEME.colors.accent, 0.3),
      card.scale(1.05, 0.25, THEME.easing.pop).to(1, 0.25),
    );
    yield* waitFor(1.5);
  }

  // 7.5 - 16.42s: Burst of 4 requests (5 -> 4 -> 3 -> 2 -> 1)
  captionText('Short burst: 4 requests spend 4 tokens');
  for (let i = 0; i < 4; i++) {
    yield* sendAllowedRequest(0.25);
  }

  // 16.42 - 20.96s: Steady refill (+1 token/sec x 2: 1 -> 2 -> 3)
  captionText('Steady refill: +1 token every second');
  yield* waitFor(0.8);
  yield* animateRefillTick();
  yield* waitFor(1.0);
  yield* animateRefillTick();
  yield* waitFor(1.54);

  // 20.96 - 27.5s: 3 more rapid requests drain bucket to zero (3 -> 2 -> 1 -> 0)
  captionText('Heavy burst drains the remaining tokens...');
  for (let i = 0; i < 3; i++) {
    yield* sendAllowedRequest(0.2);
  }

  // 27.5 - 30.0s: Hold visibly at 0 / 5 before transitioning to Scene 05
  captionText('Bucket: 0 / 5 tokens — empty!');
  yield* bucket().flashEmpty(0.45);
  yield* waitFor(1.45);
  yield* root().opacity(0, 0.6, THEME.easing.in);
});
