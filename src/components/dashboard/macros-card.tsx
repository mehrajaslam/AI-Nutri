'use client';

import { Bar, BarChart, XAxis, YAxis } from 'recharts';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';

const chartData = [
  { macro: 'Protein', consumed: 120, goal: 150 },
  { macro: 'Carbs', consumed: 180, goal: 250 },
  { macro: 'Fats', consumed: 50, goal: 70 },
];

const chartConfig = {
  consumed: {
    label: 'Consumed',
    color: 'hsl(var(--chart-1))',
  },
  goal: {
    label: 'Goal',
    color: 'hsl(var(--muted))',
  },
};

export function MacrosCard() {
  return (
    <Card className="bg-card/30 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Macronutrients</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-52 w-full">
          <BarChart accessibilityLayer data={chartData} layout="vertical">
            <XAxis type="number" hide />
            <YAxis
              dataKey="macro"
              type="category"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              width={60}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Bar
              dataKey="goal"
              stackId="a"
              radius={5}
              fill="var(--color-goal)"
              className="[color:hsl(var(--muted-foreground))]"
            >
            </Bar>
            <Bar
              dataKey="consumed"
              stackId="a"
              radius={5}
              fill="var(--color-consumed)"
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
