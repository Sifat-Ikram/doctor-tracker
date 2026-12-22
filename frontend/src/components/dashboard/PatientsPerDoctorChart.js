"use client";

import { Stethoscope } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import EmptyState from "@/components/ui/EmptyState";
import ChartTooltip from "./ChartTooltip";

export default function PatientsPerDoctorChart({ data = [] }) {
  if (!data.length) {
    return (
      <EmptyState
        icon={Stethoscope}
        title="No patient assignments yet"
        description="Add patients under a doctor to see this chart."
        className="py-10"
      />
    );
  }

  const height = Math.max(260, data.length * 42 + 16);
  const longestName = Math.max(...data.map((item) => item.name.length));
  const axisWidth = Math.min(170, Math.max(96, longestName * 6.6 + 14));

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 20, bottom: 0, left: 4 }}
          barSize={18}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fontSize: 12, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={axisWidth}
            interval={0}
            tick={{ fontSize: 12, fill: "#475569" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => (value.length > 20 ? `${value.slice(0, 19)}…` : value)}
          />
          <Tooltip
            cursor={{ fill: "#f1f5f9" }}
            content={
              <ChartTooltip
                labelFormatter={(label, item) =>
                  item?.payload?.specialization
                    ? `${label} · ${item.payload.specialization}`
                    : label
                }
              />
            }
          />
          <Bar dataKey="patients" name="Patients" fill="#0d9488" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
