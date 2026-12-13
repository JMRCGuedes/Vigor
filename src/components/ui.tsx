"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "./icons";

const NAV = [
  { href: "/", label: "Hoje", icon: "home", match: ["/", "/metabolismo", "/habitos"] },
  { href: "/treino", label: "Treino", icon: "dumbbell", match: ["/treino", "/equipamento"] },
  { href: "/alimentacao", label: "Comida", icon: "fork", match: ["/alimentacao", "/registo", "/receitas", "/despensa", "/compras"] },
  { href: "/progresso", label: "Progresso", icon: "chart", match: ["/progresso", "/objetivos"] },
  { href: "/mais", label: "Mais", icon: "dots", match: ["/mais", "/perfil", "/lembretes"] },
];

export function BottomNav() {
  const path = usePathname();
  const active = (m: string[]) => m.some((x) => (x === "/" ? path === "/" : path.startsWith(x)));
  return (
    <nav aria-label="Navegação principal" className="sticky bottom-0 z-20 flex border-t border-line bg-white px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),12px)]">
      {NAV.map((n) => {
        const on = active(n.match);
        return (
          <Link key={n.href} href={n.href} className={`flex min-h-[52px] flex-1 flex-col items-center justify-center gap-1 text-[11px] ${on ? "font-bold text-green" : "font-medium text-muted"}`}>
            <Icon name={n.icon} />
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Screen({ title, subtitle, back, action, children, nav = true, footer }: {
  title: React.ReactNode; subtitle?: React.ReactNode; back?: boolean | string; action?: React.ReactNode; children: React.ReactNode; nav?: boolean; footer?: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-bg">
      <header className="flex items-center gap-3 px-5 pt-5 pb-2">
        {back && (
          <button aria-label="Voltar" onClick={() => (typeof back === "string" ? router.push(back) : router.back())} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-ink active:bg-line">
            <Icon name="back" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          {subtitle && <div className="text-[13px] text-muted">{subtitle}</div>}
          <h1 className="font-display text-[26px] font-bold leading-tight text-balance">{title}</h1>
        </div>
        {action}
      </header>
      <main className="flex flex-1 flex-col gap-3.5 px-5 pt-2 pb-6">{children}</main>
      {footer && <div className="sticky bottom-0 z-10 bg-bg/95 px-5 pt-2 pb-[max(env(safe-area-inset-bottom),16px)] backdrop-blur">{footer}</div>}
      {nav && !footer && <BottomNav />}
    </div>
  );
}

export function Card({ children, className = "", as: As = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "section" }) {
  return <As className={`rounded-[20px] border border-line bg-white p-4 ${className}`}>{children}</As>;
}

export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`text-xs font-semibold uppercase tracking-[.06em] text-muted ${className}`}>{children}</div>;
}

export function Ring({ value, size = 140, stroke = 13, color = "#1E6B4A", children, label }: { value: number; size?: number; stroke?: number; color?: string; children?: React.ReactNode; label: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} role="img" aria-label={label} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E2E5DE" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} style={{ transition: "stroke-dashoffset .5s" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

export function Bar({ value, color = "#1E6B4A", h = 6 }: { value: number; color?: string; h?: number }) {
  return (
    <div className="overflow-hidden rounded-full bg-line" style={{ height: h }}>
      <div className="h-full rounded-full transition-all" style={{ width: `${Math.max(0, Math.min(100, value * 100))}%`, background: color }} />
    </div>
  );
}

export function Button({ children, onClick, type = "button", variant = "primary", disabled, className = "", href }: {
  children: React.ReactNode; onClick?: () => void; type?: "button" | "submit"; variant?: "primary" | "soft" | "ghost" | "dark"; disabled?: boolean; className?: string; href?: string;
}) {
  const cls = {
    primary: "bg-green text-white active:bg-green-dark",
    soft: "bg-green-soft text-green",
    ghost: "border border-line bg-white text-ink",
    dark: "bg-ink text-white",
  }[variant];
  const all = `flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 text-[15px] font-semibold disabled:opacity-50 ${cls} ${className}`;
  if (href) return <Link href={href} className={all}>{children}</Link>;
  return <button type={type} onClick={onClick} disabled={disabled} className={all}>{children}</button>;
}

export function Chip({ on, children, onClick }: { on?: boolean; children: React.ReactNode; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={!!on} className={`min-h-[40px] shrink-0 rounded-full px-4 text-sm font-semibold ${on ? "bg-ink text-white" : "border border-line bg-white text-ink"}`}>
      {children}
    </button>
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-medium text-muted">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </label>
  );
}
export const inputCls = "min-h-[48px] w-full rounded-[14px] border border-line bg-white px-3.5 text-base text-ink outline-none focus:border-green";

export function Row({ href, icon, iconBg = "#E2EFE7", iconColor = "#1E6B4A", title, sub, right }: { href?: string; icon?: string; iconBg?: string; iconColor?: string; title: React.ReactNode; sub?: React.ReactNode; right?: React.ReactNode }) {
  const inner = (
    <>
      {icon && (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: iconBg }}>
          <Icon name={icon} size={20} color={iconColor} />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="font-semibold">{title}</div>
        {sub && <div className="text-[13px] text-muted">{sub}</div>}
      </div>
      {right ?? (href && <Icon name="chevron" size={18} color="#58635C" />)}
    </>
  );
  const cls = "flex min-h-[60px] items-center gap-3 py-2";
  return href ? <Link href={href} className={cls}>{inner}</Link> : <div className={cls}>{inner}</div>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-[20px] border border-dashed border-line p-5 text-center text-sm text-muted">{children}</div>;
}

export function Loading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg">
      <div className="font-display text-2xl font-bold text-green">Vigor</div>
    </div>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div role="dialog" aria-label={title} className="max-h-[90dvh] w-full max-w-[480px] overflow-y-auto rounded-t-3xl bg-white p-5 pb-[max(env(safe-area-inset-bottom),20px)]" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{title}</h2>
          <button aria-label="Fechar" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full active:bg-line">
            <Icon name="x" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
