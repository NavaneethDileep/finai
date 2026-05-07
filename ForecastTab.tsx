
"use client"

import type { FC } from "react"
import { Calendar, Target, RefreshCw, Loader2 } from "lucide-react"
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import type { ForecastWeeklyExpensesOutput } from "@/ai/flows/forecast-weekly-expenses"
import { Button } from "../ui/button"

interface ForecastTabProps {
  weeklyChartData: { week: string; expense: number }[]
  forecast: ForecastWeeklyExpensesOutput | null
  isLoading: boolean
  onRefresh: () => void;
}

const chartConfig = {
  expense: {
    label: "Expense",
    color: "hsl(var(--primary))",
  },
}

const ForecastTab: FC<ForecastTabProps> = ({ weeklyChartData, forecast, isLoading, onRefresh }) => {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="shadow-lg border-none bg-card text-card-foreground">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline">
            <Calendar className="h-6 w-6 text-accent" />
            Weekly Expense Trend
          </CardTitle>
          <CardDescription>Your spending pattern over the last 4 weeks.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weeklyChartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.5)" />
                <XAxis dataKey="week" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                <Tooltip
                  cursor={{ stroke: 'hsl(var(--accent))', strokeWidth: 1, strokeDasharray: '3 3' }}
                  content={<ChartTooltipContent formatter={(value) => `₹${value.toLocaleString()}`} />}
                />
                <Line type="monotone" dataKey="expense" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4, fill: 'hsl(var(--accent))' }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-none bg-card text-card-foreground">
        <CardHeader className="flex flex-row items-center justify-between">
            <div className="space-y-1.5">
                <CardTitle className="font-headline">Next Week's Prediction</CardTitle>
                <CardDescription>AI-powered forecast of your upcoming expenses.</CardDescription>
            </div>
             <Button variant="outline" size="sm" onClick={onRefresh} disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 animate-spin" /> : <RefreshCw className="mr-2" />}
                {isLoading ? "Forecasting..." : "Refresh Forecast"}
            </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center space-y-2 p-6 bg-background/50 rounded-lg">
            {isLoading ? (
              <Skeleton className="h-10 w-32 mx-auto" />
            ) : (
              <div className="text-4xl font-bold text-primary font-headline">
                {forecast ? `₹${forecast.prediction.toLocaleString()}` : 'N/A'}
              </div>
            )}
            <p className="text-sm text-muted-foreground">Predicted expense for next week</p>
          </div>

          {isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : forecast && (
            <Alert className="bg-primary/10 border-primary/20">
              <Target className="h-5 w-5 !text-primary" />
              <AlertTitle className="font-semibold text-primary/90">Recommendation</AlertTitle>
              <AlertDescription className="text-primary/80">
                Set aside <strong>₹{forecast.suggestion.toLocaleString()}</strong> to stay within budget. Based on your spending pattern, this should cover your needs with a small buffer.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default ForecastTab
