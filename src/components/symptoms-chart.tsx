
"use client";

import { Activity } from "lucide-react";
import { format, parseISO } from "date-fns";
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import type { GutHealthEntry } from "@/lib/types";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig
} from "@/components/ui/chart";

interface SymptomsChartProps {
  entries: GutHealthEntry[];
}

const chartConfig = {
    flatulence: {
      label: "Flatulence",
      color: "hsl(var(--chart-1))",
    },
    bowelHabits: {
      label: "Bowel Movements",
      color: "hsl(var(--chart-2))",
    },
} satisfies ChartConfig

export default function SymptomsChart({ entries }: SymptomsChartProps) {
  const chartData = entries
    .map((entry) => ({
      date: format(parseISO(entry.date), "MMM d"),
      flatulence: entry.flatulence.frequency,
      bowelHabits: entry.bowel_habits.frequency,
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-6 w-6 text-primary" />
          Symptom Trends
        </CardTitle>
        <CardDescription>
          Your flatulence and bowel movement frequency over time.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length > 1 ? (
          <div className="h-[250px]">
            <ChartContainer config={chartConfig} className="w-full h-full">
              <BarChart accessibilityLayer data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Legend />
                <Bar dataKey="flatulence" name="Flatulence" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="bowelHabits" name="Bowel Movements" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </div>
        ) : (
          <div className="h-[250px] flex items-center justify-center">
            <p className="text-sm text-muted-foreground text-center">
              Add more entries to see your symptom trends.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
