type BuildingConfig = {
  x: number;
  top: number;
  width: number;
  floors: number;
  windowCols: number;
  isMain?: boolean;
};

function Building({
  x,
  top,
  width,
  floors,
  windowCols,
  groundY,
  isMain,
}: BuildingConfig & { groundY: number }) {
  const height = groundY - top;
  const floorH = height / floors;
  const padX = 8;
  const gap = 5;
  const winW = (width - padX * 2 - gap * (windowCols - 1)) / windowCols;
  const winH = floorH * 0.44;
  const winOffY = floorH * 0.28;

  return (
    <g>
      {/* 건물 외벽 */}
      <rect
        x={x}
        y={top}
        width={width}
        height={height}
        fill="white"
        stroke="var(--color-foreground)"
        strokeWidth={isMain ? 1.75 : 1.25}
      />
      {/* 층간 구분선 */}
      {Array.from({ length: floors - 1 }, (_, i) => (
        <line
          key={i}
          x1={x + 1}
          y1={top + (i + 1) * floorH}
          x2={x + width - 1}
          y2={top + (i + 1) * floorH}
          stroke="var(--color-border)"
          strokeWidth={0.5}
        />
      ))}
      {/* 창문 */}
      {Array.from({ length: floors }, (_, r) =>
        Array.from({ length: windowCols }, (_, c) => (
          <rect
            key={`${r}-${c}`}
            x={x + padX + c * (winW + gap)}
            y={top + r * floorH + winOffY}
            width={winW}
            height={winH}
            fill="var(--color-surface)"
            stroke="var(--color-border)"
            strokeWidth={0.5}
          />
        )),
      )}
    </g>
  );
}

export function BuildingIllustration() {
  const groundY = 282;

  const buildings: BuildingConfig[] = [
    { x: 18, top: 245, width: 62, floors: 2, windowCols: 2 },
    { x: 90, top: 172, width: 82, floors: 6, windowCols: 3 },
    { x: 182, top: 60, width: 108, floors: 11, windowCols: 4, isMain: true },
    { x: 300, top: 175, width: 82, floors: 5, windowCols: 3 },
    { x: 392, top: 243, width: 68, floors: 3, windowCols: 2 },
  ];

  const main = buildings[2];
  const mainCenterX = main.x + main.width / 2; // 236
  const mainRightX = main.x + main.width; // 290

  return (
    <svg
      viewBox="0 0 480 310"
      width="100%"
      style={{ maxWidth: 480 }}
      aria-hidden="true"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id="bbGrid"
          x="0"
          y="0"
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M40 0H0V40"
            fill="none"
            stroke="var(--color-border)"
            strokeWidth="0.4"
            strokeDasharray="2 6"
          />
        </pattern>
      </defs>

      {/* 배경 격자 */}
      <rect width="480" height="310" fill="url(#bbGrid)" opacity="0.5" />

      {/* 건물들 */}
      {buildings.map((b, i) => (
        <Building key={i} {...b} groundY={groundY} />
      ))}

      {/* 지면선 */}
      <line
        x1="8"
        y1={groundY}
        x2="472"
        y2={groundY}
        stroke="var(--color-foreground)"
        strokeWidth={2}
      />
      {/* 지면 보조선 */}
      <line
        x1="8"
        y1={groundY + 5}
        x2="472"
        y2={groundY + 5}
        stroke="var(--color-border)"
        strokeWidth={0.75}
      />

      {/* ── 어노테이션 1: IRR — 메인 건물 상단에서 우상단으로 ── */}
      <circle
        cx={mainCenterX}
        cy={main.top}
        r={2.5}
        fill="var(--color-foreground)"
      />
      <polyline
        points={`${mainCenterX},${main.top - 2} ${mainCenterX},28 332,28`}
        fill="none"
        stroke="var(--color-muted)"
        strokeWidth={0.75}
        strokeDasharray="3 3"
      />
      {/* IRR 박스 */}
      <rect
        x={332}
        y={16}
        width={98}
        height={22}
        fill="white"
        stroke="var(--color-border-strong)"
        strokeWidth={1}
      />
      <text
        x={342}
        y={27}
        fontSize={8.5}
        fontWeight={600}
        fill="var(--color-muted)"
      >
        IRR
      </text>
      <text
        x={368}
        y={27.5}
        fontSize={12}
        fontWeight={700}
        fill="var(--color-accent)"
        fontFamily="monospace"
      >
        8.4%
      </text>

      {/* ── 어노테이션 2: Cap Rate — 메인 건물 우측 중상단에서 우로 ── */}
      <circle cx={mainRightX} cy={112} r={2.5} fill="var(--color-foreground)" />
      <line
        x1={mainRightX + 2}
        y1={112}
        x2={393}
        y2={112}
        stroke="var(--color-muted)"
        strokeWidth={0.75}
        strokeDasharray="3 3"
      />
      {/* Cap Rate 박스 (2행) */}
      <rect
        x={393}
        y={100}
        width={76}
        height={28}
        fill="white"
        stroke="var(--color-border-strong)"
        strokeWidth={1}
      />
      <text
        x={402}
        y={112}
        fontSize={7}
        fontWeight={600}
        fill="var(--color-muted)"
        letterSpacing="0.05em"
      >
        CAP RATE
      </text>
      <text
        x={402}
        y={124}
        fontSize={11}
        fontWeight={700}
        fill="var(--color-foreground)"
        fontFamily="monospace"
      >
        5.8%
      </text>
    </svg>
  );
}
