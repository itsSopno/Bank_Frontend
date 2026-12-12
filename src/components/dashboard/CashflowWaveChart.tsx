"use client";

import { useId } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

interface ChartDataPoint {
  name: string;
  value: number;
}

interface CashflowWaveChartProps {
  title?: string;
  percentageLabel?: string;
  dateLabel?: string;
  data: ChartDataPoint[];
}

export default function CashflowWaveChart({
  title = "Monthly volume",
  percentageLabel,
  dateLabel = "Last 6 months",
  data,
}: CashflowWaveChartProps) {
  // Unique per instance, so two charts on one page don't share a gradient
  const fillId = `cashflow-fill-${useId().replace(/:/g, "")}`;

  return (
    <div className="flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[var(--text-muted)]">{title}</p>
          {percentageLabel && (
            <p className="mt-1 text-3xl font-medium tabular-nums tracking-tight">
              {percentageLabel}
            </p>
          )}
        </div>
        <span className="text-xs leading-5 text-[var(--text-muted)]">{dateLabel}</span>
      </div>

      <div className="h-44 w-full">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-[var(--text-muted)]">
            No chart data yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 12 }}>
              <defs>
                <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FF5A1F" stopOpacity={0.16} />
                  <stop offset="100%" stopColor="#FF5A1F" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--border-subtle)" />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                tick={{ fill: "var(--text-muted)", fontSize: 12 }}
              />
              <YAxis hide />
              <Tooltip
                cursor={{ stroke: "var(--text-muted)", strokeWidth: 1 }}
                contentStyle={{
                  backgroundColor: "var(--bg-elevated)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: 8,
                  color: "var(--text-primary)",
                  fontSize: 12,
                  fontVariantNumeric: "tabular-nums",
                }}
                itemStyle={{ color: "var(--text-primary)" }}
                formatter={(val: any) => [
                  `$${Number(val).toLocaleString("en-US")}`,
                  "Volume",
                ]}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#FF5A1F"
                strokeWidth={2}
                fill={`url(#${fillId})`}
                fillOpacity={1}
                activeDot={{ r: 4, stroke: "var(--bg-surface)", strokeWidth: 2 }}
                animationDuration={400}
                animationEasing="ease-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}