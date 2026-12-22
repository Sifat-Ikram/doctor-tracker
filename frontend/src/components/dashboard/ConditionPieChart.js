"use client";

import { Activity } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import EmptyState from "@/components/ui/EmptyState";
import { CONDITION_COLORS } from "@/constants";
import { formatNumber } from "@/lib/utils";
import ChartTooltip from "./ChartTooltip";

export default function ConditionPieChart({ data = [] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  if (!data.length || total === 0) {
    return (
      <EmptyState
        icon={Activity}
        title="No conditions recorded yet"
        description="The condition breakdown appears when patients are added."
        className="py-10"
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="h-[200px] w-full max-w-[260px] sm:h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              content={
                <ChartTooltip
                  labelFormatter={(_label, item) =>
                    `${item?.name ?? ""} · ${Math.round((Number(item?.value) / total) * 100)}%`
                  }
                />
              }
            />
            <Pie
              data={data}
              dataKey="count"
              nameKey="condition"
              innerRadius="62%"
              outerRadius="92%"
              paddingAngle={3}
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell
                  key={entry.condition}
                  fill={CONDITION_COLORS[entry.condition] || "#94a3b8"}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="grid w-full grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
        {data.map((item) => (
          <li key={item.condition} className="flex items-center gap-2 text-xs">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-sm"
              style={{ backgroundColor: CONDITION_COLORS[item.condition] || "#94a3b8" }}
            />
            <span className="flex-1 truncate text-slate-600">{item.condition}</span>
            <span className="font-semibold text-slate-800">{formatNumber(item.count)}</span>
            <span className="w-10 text-right text-slate-400">
              {Math.round((item.count / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
