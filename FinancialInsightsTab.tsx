"use client"

import type { FC } from "react"
import { BarChart as BarChartIcon, TrendingUp, AlertTriangle } from "lucide-react"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltipContent, ChartConfig } from "@/components/ui/chart"
import { CATEGORIES, type CategoryKey } from "@/lib/constants"

interface InsightsTabProps {
  expenseChartData: { name: string; value: number; fill: string }[]
}

const chartConfig = Object.keys(CATEGORIES).reduce((acc, key) => {
  acc[CATEGORIES[key as CategoryKey].name] = {
    label: CATEGORIES[key as CategoryKey].name,
    color: CATEGORIES[key as CategoryKey].color
  };
  return acc;
}, {} as ChartConfig);

const InsightsTab: FC<InsightsTabProps> = ({ expenseChartData }) => {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="shadow-lg border-none bg-card text-card-foreground">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline">
            <BarChartIcon className="h-6 w-6 text-accent" />
            Spending Patterns
          </CardTitle>
          <CardDescription>Your expenses by category.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={expenseChartData} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                <Tooltip
                  cursor={{ fill: 'hsla(var(--background), 0.5)' }}
                  content={<ChartTooltipContent
                      formatter={(value) => `₹${value.toLocaleString()}`}
                      />}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card className="shadow-lg border-none bg-card text-card-foreground">
        <CardHeader>
          <CardTitle className="font-headline">Financial Insights</CardTitle>
          <CardDescription>AI-powered analysis of your habits.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-primary/10 rounded-lg border-l-4 border-primary">
            <h4 className="font-semibold text-primary/90 font-headline flex items-center gap-2">💡 Top Insight</h4>
            <p className="text-sm text-primary/80">
              Your food expenses are 35% of total spending. Cooking at home 2-3 times a week could save ₹1,000/month.
            </p>
          </div>
          <div className="p-4 bg-green-500/10 rounded-lg border-l-4 border-green-500">
            <h4 className="font-semibold text-green-600 font-headline flex items-center gap-2"><TrendingUp className="h-4 w-4" /> Good Habit</h4>
            <p className="text-sm text-green-700">
              You're maintaining a healthy 22.5% savings rate. Keep this up to reach your financial goals!
            </p>
          </div>
          <div className="p-4 bg-destructive/10 rounded-lg border-l-4 border-destructive/50">
            <h4 className="font-semibold text-destructive/90 font-headline flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> Watch Out</h4>
            <p className="text-sm text-destructive/80">
              Subscription costs are ₹1,527/month. Consider sharing or pausing unused services.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default InsightsTab
