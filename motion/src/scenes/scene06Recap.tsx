import {Layout, Node, Rect, Txt, makeScene2D} from '@motion-canvas/2d';
import {all, createRef, waitFor} from '@motion-canvas/core';
import {SceneBackdrop, focusView} from '../components';
import {THEME} from '../theme';

/**
 * Scene 06 — Recap (15s)
 * Summarizes the core value in three clean words: Fair. Protected. Predictable.
 */
export default makeScene2D(function* (view) {
  view.fill(THEME.colors.bg);

  const root = createRef<Node>();
  const world = createRef<Node>();
  const backdrop = createRef<SceneBackdrop>();
  const flowStrip = createRef<Rect>();
  const takeaway = createRef<Txt>();
  const footerPill = createRef<Rect>();
  const wordRefs = [
    createRef<Rect>(),
    createRef<Rect>(),
    createRef<Rect>(),
  ];

  const pillars = [
    {word: 'Fair.', color: THEME.colors.primary, desc: 'No noisy neighbor'},
    {word: 'Protected.', color: THEME.colors.accent, desc: 'Floods stopped early'},
    {word: 'Predictable.', color: THEME.colors.success, desc: 'Steady backend load'},
  ];

  view.add(
    <Node ref={root}>
      <Node ref={world}>
        <SceneBackdrop
          ref={backdrop}
          glowColor={THEME.colors.accent}
          glowPosition={[0, -20]}
          glowRadius={640}
          glowOpacity={0.18}
        />

        {/* Compact architecture reminder at top */}
        <Rect
          ref={flowStrip}
          y={-280}
          width={620}
          height={56}
          radius={THEME.radius.pill}
          fill={THEME.colors.surface}
          stroke={THEME.colors.border}
          lineWidth={2}
          opacity={0}
        >
          <Txt
            text={'Client   →   Rate Limiter (Token Bucket)   →   Server'}
            fontFamily={THEME.font}
            fontSize={THEME.fontSize.small}
            fontWeight={700}
            fill={THEME.colors.textMuted}
          />
        </Rect>

        {/* Three hero pillar cards */}
        <Layout y={-40} layout direction={'row'} gap={44}>
          {pillars.map((item, idx) => (
            <Rect
              ref={wordRefs[idx]}
              layout
              direction={'column'}
              alignItems={'center'}
              justifyContent={'center'}
              gap={14}
              width={430}
              height={220}
              radius={THEME.radius.card}
              fill={THEME.colors.surface}
              stroke={item.color}
              lineWidth={3}
              shadowColor={'#00000066'}
              shadowBlur={24}
              shadowOffsetY={10}
              opacity={0}
              scale={0.85}
            >
              <Txt
                text={item.word}
                fontFamily={THEME.font}
                fontSize={THEME.fontSize.hero}
                fontWeight={800}
                fill={item.color}
                textAlign={'center'}
              />
              <Txt
                text={item.desc}
                fontFamily={THEME.font}
                fontSize={THEME.fontSize.body}
                fontWeight={600}
                fill={THEME.colors.textMuted}
                textAlign={'center'}
              />
            </Rect>
          ))}
        </Layout>

        {/* Core takeaway */}
        <Txt
          ref={takeaway}
          y={190}
          text={
            "A rate limiter decides which requests get through,\nso one client can't overwhelm your service."
          }
          fontFamily={THEME.font}
          fontSize={38}
          lineHeight={54}
          fontWeight={700}
          fill={THEME.colors.text}
          textAlign={'center'}
          opacity={0}
        />

        <Rect
          ref={footerPill}
          y={340}
          width={420}
          height={52}
          radius={THEME.radius.pill}
          fill={THEME.colors.surfaceElevated}
          stroke={THEME.colors.accent}
          lineWidth={2}
          shadowColor={'#00000066'}
          shadowBlur={14}
          shadowOffsetY={6}
          opacity={0}
        >
          <Txt
            text={'Token Bucket  •  HTTP 429'}
            fontFamily={THEME.font}
            fontSize={THEME.fontSize.badge}
            fontWeight={700}
            fill={THEME.colors.accent}
          />
        </Rect>
      </Node>
    </Node>,
  );

  // 0.0 - 1.2s: Reveal architecture reminder
  yield* flowStrip().opacity(1, 0.7, THEME.easing.out);
  yield* waitFor(0.5);

  // 1.2 - 5.4s: Reveal Fair. Protected. Predictable. one by one while shifting ambient glow
  for (let i = 0; i < wordRefs.length; i++) {
    const card = wordRefs[i]();
    yield* all(
      card.opacity(1, 0.45, THEME.easing.out),
      card.scale(1, 0.55, THEME.easing.pop),
      backdrop().setGlow(pillars[i].color, [(i - 1) * 420, -40], 0.5),
    );
    yield* waitFor(0.85);
  }

  // 5.4 - 7.5s: Reveal core takeaway and badge, recentering ambient glow
  yield* all(
    takeaway().opacity(1, 0.7, THEME.easing.out),
    takeaway().y(175, 0.7, THEME.easing.out),
    backdrop().setGlow(THEME.colors.accent, [0, 30], 0.7),
  );
  yield* footerPill().opacity(1, 0.5, THEME.easing.out);

  // 7.5 - 14.0s: Gentle slow cinematic push-in during final hold
  yield* focusView(world(), [0, 0], 1.04, 7.4, THEME.easing.inOut);

  // 14.0 - 15.0s: Smooth fade out
  yield* root().opacity(0, 1.0, THEME.easing.in);
});
