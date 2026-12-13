"use client";

import React from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

// ─────────────────────────────────────────────────────────────────────────────
// Clean, light-forward charts — semantic slate/emerald/sky palette.
// ─────────────────────────────────────────────────────────────────────────────

const DONUT_COLORS = ["#0F766E", "#0284C7", "#64748B"];

export function DonutChart({ segments }: { segments: { value: number; label: string }[] }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
  const r = 52;
  const cx = 64;
  const cy = 64;
  const circ = 2 * Math.PI * r;
  let cumulative = 0;
  return (
    <div className="flex items-center gap-6">
      <svg width="128" height="128" viewBox="0 0 128 128" className="shrink-0 text-(--text-primary)">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="currentColor" strokeOpacity={0.07} strokeWidth="14" />
        {segments.map((seg, i) => {
          const pct = seg.value / total;
          const dash = pct * circ;
          const offset = -cumulative * circ;
          cumulative += pct;
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={DONUT_COLORS[i % DONUT_COLORS.length]}
              strokeWidth="14"
              strokeDasharray={`${dash} ${circ - dash}`}
              strokeDashoffset={offset}
              style={{ transform: "rotate(-90deg)", transformOrigin: "center", transition: "all 0.8s ease" }}
            />
          );
        })}
        <text x={cx} y={cy - 5} textAnchor="middle" fill="currentColor" fontSize="18" fontWeight="bold" fontFamily="monospace">{total}</text>
        <text x={cx} y={cy + 11} textAnchor="middle" fill="currentColor" opacity="0.5" fontSize="8" fontFamily="monospace" letterSpacing="2">TOTAL</text>
      </svg>
      <div className="space-y-2.5 flex-1">
        {segments.map((seg, i) => (
          <div key={i} className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }}
            />
            <span className="text-[11px] text-(--text-muted) flex-1">{seg.label}</span>
            <span className="text-[11px] font-mono font-bold text-(--text-primary) tabular-nums">{seg.value}</span>
            <span className="text-[10px] text-(--text-muted) tabular-nums w-8 text-right">
              {((seg.value / total) * 100).toFixed(0)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Hairline meter — crisp teal fill on a soft track, mono amount.
export function HairlineMeter({ label, value, max, amount }: { label: string; value: number; max: number; amount: string }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-[11px] font-semibold text-(--text-muted)">{label}</span>
        <span className="text-[11px] font-mono font-bold text-(--text-primary) tabular-nums">{amount}</span>
      </div>
      <div className="h-1.5 rounded-full bg-(--text-primary)/8 overflow-hidden">
        <div
          className="h-full rounded-full bg-emerald-600/80 dark:bg-emerald-400/80 transition-all duration-1000 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-end">
        <span className="text-[9px] font-mono text-(--text-muted) tabular-nums">{pct.toFixed(0)}%</span>
      </div>
    </div>
  );
}

// Recharts dual-series daily bar chart for revenue vs payouts (admin cashflow trend).
export function TrendBarChart({
  series,
  revenueLabel = "Revenue",
  payoutLabel = "Payouts",
}: {
  series: { date: string; revenue_bdt: number; payouts_bdt: number }[];
  revenueLabel?: string;
  payoutLabel?: string;
}) {
  if (!series || series.length === 0) {
    return (
      <div className="h-36 flex items-center justify-center text-xs text-(--text-muted)">
        No time-series data yet
      </div>
    );
  }
  const maxVal = Math.max(
    1,
    ...series.map((d) => Math.max(d.revenue_bdt || 0, d.payouts_bdt || 0))
  );
  const visible = series.slice(-30);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-[10px] font-mono text-(--text-muted)">
        <span>Peak: ৳{maxVal.toLocaleString()}</span>
        <span>Last {visible.length} days</span>
      </div>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={visible} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap="22%">
            <CartesianGrid stroke="rgba(148,163,184,0.25)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: "currentColor" }}
              minTickGap={28}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              width={48}
              tick={{ fontSize: 10, fill: "currentColor" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) =>
                v >= 1000 ? `৳${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k` : `৳${v}`
              }
            />
            <Tooltip
              formatter={(value) => [`৳${Number(value ?? 0).toLocaleString()}`]}
              cursor={{ fill: "rgba(148,163,184,0.12)" }}
              contentStyle={{
                backgroundColor: "rgba(15,23,42,0.92)",
                border: "none",
                borderRadius: 8,
                color: "#fff",
                fontSize: 12,
              }}
              labelStyle={{ color: "#fff", fontWeight: 600 }}
              itemStyle={{ color: "#fff" }}
            />
            <Bar dataKey="revenue_bdt" name={revenueLabel} fill="#059669" radius={[3, 3, 0, 0]} maxBarSize={16} />
            <Bar dataKey="payouts_bdt" name={payoutLabel} fill="#94A3B8" radius={[3, 3, 0, 0]} maxBarSize={12} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center justify-between text-[10px] font-mono text-(--text-muted)">
        <span>{visible[0]?.date}</span>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-xs bg-emerald-600/85" /> {revenueLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-xs bg-slate-400/85" /> {payoutLabel}
          </span>
        </div>
        <span>{visible[visible.length - 1]?.date}</span>
      </div>
    </div>
  );
}
