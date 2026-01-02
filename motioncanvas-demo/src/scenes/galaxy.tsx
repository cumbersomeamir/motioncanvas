import {Circle, Line, Rect, Txt, makeScene2D} from '@motion-canvas/2d';
import {
  Vector2,
  all,
  chain,
  createRef,
  createSignal,
  easeInOutCubic,
  easeOutCubic,
  range,
  waitFor,
} from '@motion-canvas/core';

const TAU = Math.PI * 2;

function hash01(n: number) {
  // Small deterministic hash -> [0, 1).
  const x = Math.sin(n * 999.123 + 0.123) * 43758.5453123;
  return x - Math.floor(x);
}

export default makeScene2D(function* (view) {
  // Background
  view.add(<Rect size={[1280, 720]} fill={'#050814'} />);

  const centerGlow = createRef<Circle>();
  const spiral = createRef<Line>();
  const pulse = createRef<Circle>();
  const title = createRef<Txt>();

  // A subtle center glow
  view.add(
    <Circle
      ref={centerGlow}
      size={240}
      fill={'#0B1030'}
      shadowBlur={60}
      shadowColor={'#5CE7FF'}
      opacity={0.9}
    />,
  );

  // Spiral path (precomputed points)
  const turns = 4.5;
  const points: Vector2[] = [];
  const maxR = 320;
  const pointCount = 420;
  for (let i = 0; i < pointCount; i++) {
    const t = i / (pointCount - 1);
    const a = t * turns * TAU;
    const r = Math.pow(t, 0.92) * maxR;
    points.push(new Vector2(Math.cos(a) * r, Math.sin(a) * r));
  }

  view.add(
    <Line
      ref={spiral}
      points={points}
      lineWidth={6}
      stroke={'#A8E9FF'}
      end={0}
      shadowBlur={24}
      shadowColor={'#7B61FF'}
      lineCap={'round'}
      lineJoin={'round'}
      opacity={0.85}
    />,
  );

  // Particles: orbit + slowly collapse into the center
  const progress = createSignal(0);
  const particleCount = 48;
  for (const i of range(particleCount)) {
    const base = hash01(i + 1);
    const baseAngle = base * TAU;
    const speed = 0.65 + hash01(i + 20) * 1.1;
    const startR = 180 + hash01(i + 60) * 260;
    const size = 2.0 + hash01(i + 100) * 3.2;
    const hueMix = hash01(i + 200);
    const fill = hueMix < 0.5 ? '#7DF7FF' : '#CFA8FF';

    const particle = createRef<Circle>();
    view.add(
      <Circle
        ref={particle}
        size={size}
        fill={fill}
        shadowBlur={18}
        shadowColor={fill}
        opacity={0.0}
      />,
    );

    particle().position(() => {
      const p = easeInOutCubic(progress());
      const a =
        baseAngle +
        speed * TAU * (p * 2.2) +
        0.35 * Math.sin((p * TAU + baseAngle) * 2);
      const r = (1 - p) * startR + 18 * Math.sin(p * TAU * 3 + baseAngle * 3);
      return new Vector2(Math.cos(a) * r, Math.sin(a) * r * 0.85);
    });
    particle().opacity(() => {
      const p = progress();
      // Fade in early, then fade a bit as it collapses.
      const inA = Math.min(p / 0.2, 1);
      const outA = 1 - Math.max((p - 0.8) / 0.2, 0) * 0.6;
      return 0.9 * inA * outA;
    });
  }

  // Title with gentle parallax drift
  const titleIn = createSignal(0);
  const drift = createSignal(0);
  view.add(
    <Txt
      ref={title}
      text={'Galaxy Swirl'}
      fontFamily={'Poppins, system-ui, -apple-system, Segoe UI, sans-serif'}
      fontWeight={700}
      fontSize={72}
      fill={'#F5F7FF'}
      shadowBlur={26}
      shadowColor={'#7DF7FF'}
      opacity={0}
    />,
  );
  title().position(() => {
    const p = easeOutCubic(titleIn());
    const d = drift();
    const base = new Vector2(0, -220 + (1 - p) * 26);
    const offset = new Vector2(
      Math.sin(d * TAU) * 14,
      Math.cos(d * TAU * 0.9) * 8,
    );
    return base.add(offset);
  });

  // Lens pulse overlay at the end
  view.add(
    <Circle
      ref={pulse}
      size={520}
      stroke={'#EAF6FF'}
      lineWidth={4}
      opacity={0}
      scale={0.8}
      shadowBlur={40}
      shadowColor={'#7DF7FF'}
    />,
  );

  // Timeline (~6 seconds total)
  yield* all(
    // Main motion
    spiral().end(1, 3.0, easeInOutCubic),
    progress(1, 5.4, easeInOutCubic),
    drift(1, 6.0),

    // Title enters a bit after start, then keeps drifting via `drift`.
    chain(waitFor(0.55), all(titleIn(1, 0.9, easeOutCubic), title().opacity(1, 0.9))),

    // Quick pulse near the end.
    chain(
      waitFor(5.25),
      all(
        pulse().opacity(0.85, 0.12),
        pulse().scale(1.0, 0.12),
        centerGlow().opacity(1.0, 0.12),
      ),
      all(
        pulse().opacity(0, 0.55, easeInOutCubic),
        pulse().scale(2.7, 0.55, easeOutCubic),
        centerGlow().opacity(0.92, 0.55),
      ),
    ),
  );
});


