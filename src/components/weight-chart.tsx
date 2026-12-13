import type { Weight } from "@/lib/types";
import { daysBetween, nf, shortDate } from "@/lib/format";

export function WeightChart({ weights, target }: { weights: Weight[]; target: number | null }) {
  const pts = weights.slice(-90);
  if (pts.length < 2) return <div className="flex h-40 items-center justify-center text-sm text-muted">Regista o peso mais alguns dias para veres o gráfico.</div>;
  const W = 340, H = 160, pad = 24;
  const vals = pts.map((p) => Number(p.kg));
  const lo = Math.min(...vals, target ?? Infinity) - 0.5;
  const hi = Math.max(...vals) + 0.5;
  const span = Math.max(1, daysBetween(pts[0].date, pts.at(-1)!.date));
  const x = (d: string) => pad + (daysBetween(pts[0].date, d) / span) * (W - pad * 2);
  const y = (v: number) => 8 + (1 - (v - lo) / (hi - lo)) * (H - 28);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${x(p.date).toFixed(1)},${y(Number(p.kg)).toFixed(1)}`).join(" ");
  const area = `${line} L${x(pts.at(-1)!.date)},${H - 20} L${x(pts[0].date)},${H - 20}Z`;
  const last = pts.at(-1)!;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Evolução do peso: de ${nf(vals[0], 1)} para ${nf(vals.at(-1)!, 1)} kg`}>
      <path d={area} fill="#1E6B4A" opacity=".08" />
      {target != null && target > lo && (
        <>
          <line x1={pad} x2={W - pad} y1={y(target)} y2={y(target)} stroke="#B4501A" strokeDasharray="4 4" strokeWidth="1.2" />
          <text x={W - pad} y={y(target) - 4} textAnchor="end" fontSize="10" fill="#B4501A">Meta {nf(target, 1)}</text>
        </>
      )}
      <path d={line} fill="none" stroke="#1E6B4A" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x(last.date)} cy={y(Number(last.kg))} r="4.5" fill="#1E6B4A" stroke="#fff" strokeWidth="2" />
      <text x={pad} y={H - 4} fontSize="10" fill="#58635C">{shortDate(pts[0].date)}</text>
      <text x={W - pad} y={H - 4} fontSize="10" fill="#58635C" textAnchor="end">Hoje</text>
    </svg>
  );
}
