export default function LogoMark({
  size = 34,
  className = "",
  stroke = "currentColor",
}: {
  size?: number;
  className?: string;
  stroke?: string;
}) {
  const center = 50;
  const turns = 2.4;
  const growth = 2.1;
  const r0 = 7;
  const tau = Math.PI * 2;
  const total = turns * tau;
  const radiusAt = (a: number) => r0 * Math.pow(growth, a / tau);

  const outline: string[] = [];
  const steps = 220;
  for (let i = 0; i <= steps; i += 1) {
    const a = (total * i) / steps;
    const r = radiusAt(a);
    const x = center + Math.cos(a) * r;
    const y = center + Math.sin(a) * r;
    outline.push(`${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`);
  }

  const septa: string[] = [];
  const chamberCount = 18;
  for (let i = 1; i < chamberCount; i += 1) {
    const a = (total * i) / chamberCount;
    const rOut = radiusAt(a);
    const rIn = Math.max(1.5, rOut / growth);
    septa.push(
      `M${(center + Math.cos(a) * rIn).toFixed(2)} ${(center + Math.sin(a) * rIn).toFixed(2)} L${(center + Math.cos(a) * rOut).toFixed(2)} ${(center + Math.sin(a) * rOut).toFixed(2)}`,
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round">
        <path d={outline.join(" ")} />
        {septa.map((d) => (
          <path key={d} d={d} strokeWidth="1.1" opacity="0.55" />
        ))}
      </g>
    </svg>
  );
}
