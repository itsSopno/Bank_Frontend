"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";

const ACCENT = "#FF5A1F";

// The landing page shows amounts in taka (৳). Set this to "৳" if these amounts are taka too.
const CURRENCY = "$";
const money = (v: number | string) => `${CURRENCY}${Number(v).toLocaleString()}`;

// One accent for the thing that leads, quiet neutral steps for the rest
const MUTED = (percent: number) => `color-mix(in srgb, var(--text-muted) ${percent}%, transparent)`;
const NEUTRAL_STEPS = [70, 50, 35, 25, 18].map(MUTED);

/** The biggest slice gets the accent, the others get neutral steps in order of size */
function sliceColors(data: { value: number }[]) {
  const order = data.map((_, i) => i).sort((a, b) => data[b].value - data[a].value);
  const colors: string[] = [];
  order.forEach((idx, rank) => {
    colors[idx] = rank === 0 ? ACCENT : NEUTRAL_STEPS[(rank - 1) % NEUTRAL_STEPS.length];
  });
  return colors;
}

const tooltipStyle = {
  backgroundColor: "var(--bg-elevated)",
  borderColor: "var(--border-subtle)",
  borderRadius: "10px",
  boxShadow: "none",
  fontSize: "12px",
};
const tooltipItemStyle = { color: "var(--text-muted)" };

export function DepositWithdrawalBarChart({
  deposits,
  withdrawals,
}: {
  deposits: number;
  withdrawals: number;
}) {
  const data = [
    { name: "Deposits", amount: deposits },
    { name: "Withdrawals", amount: withdrawals },
  ];

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
      <div className="mb-4">
        <h3 className="text-base font-medium">Deposits vs withdrawals</h3>
        <p className="text-xs text-[var(--text-muted)]">Completed transactions</p>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barSize={48}>
            <CartesianGrid stroke="var(--border-subtle)" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: "var(--text-muted)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{
                fill: "var(--text-muted)",
                fontSize: 12,
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              }}
              axisLine={false}
              tickLine={false}
              tickFormatter={money}
            />
            <Tooltip
              cursor={{ fill: "var(--bg-elevated)" }}
              contentStyle={tooltipStyle}
              itemStyle={tooltipItemStyle}
              formatter={(value) => [money(Number(value)), "Amount"]}
            />
            <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
              <Cell fill={ACCENT} />
              <Cell fill={MUTED(45)} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function DistributionPieChart({
  title,
  subtitle,
  data,
}: {
  title: string;
  subtitle: string;
  data: { name: string; value: number }[];
}) {
  const colors = sliceColors(data);

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
      <div className="mb-4">
        <h3 className="text-base font-medium">{title}</h3>
        <p className="text-xs text-[var(--text-muted)]">{subtitle}</p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-52 items-center justify-center text-xs text-[var(--text-muted)]">
          No data yet
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="h-52 w-full sm:w-1/2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={44}
                  outerRadius={76}
                  paddingAngle={4}
                  stroke="none"
                >
                  {data.map((_, idx) => (
                    <Cell key={idx} fill={colors[idx]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="w-full space-y-2 sm:w-1/2">
            {data.map((item, idx) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: colors[idx] }} />
                  <span className="font-medium capitalize">{item.name.replace(/_/g, " ")}</span>
                </div>
                <span className="font-medium tabular-nums">{item.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}