"use client"

import { FC, useMemo } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, Info, Lightbulb } from "lucide-react"
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts"
import { ChartContainer, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import type { FinancialData } from "@/app/page"
import { format, startOfMonth, endOfMonth, isWithinInterval, parseISO } from "date-fns"

interface AnalyticsViewProps {
  isOpen: boolean
  onClose: () => void
  data: FinancialData
  viewDate: Date
}

const chartConfig = {
  spend: {
    label: "Spending",
    color: "hsl(var(--chart-2))",
  },
  savings: {
    label: "Savings",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig

const AnalyticsView: FC<AnalyticsViewProps> = ({ isOpen, onClose, data, viewDate }) => {
  const currentYear = viewDate.getFullYear();

  const trendData = useMemo(() => {
    const results = [];
    // Show 6 months of trend data ending at the selected month
    for (let i = 5; i >= 0; i--) {
      const date = new Date(viewDate.getFullYear(), viewDate.getMonth() - i, 1);
      const key = format(date, "yyyy-MM");
      const income = data.monthlyIncomes[key] || 0;
      
      const start = startOfMonth(date);
      const end = endOfMonth(date);
      const monthTransactions = data.transactions.filter(t => {
        const d = parseISO(t.date);
        return isWithinInterval(d, { start, end });
      });

      const expenses = monthTransactions.reduce((sum, t) => sum + t.amount, 0);
      const savings = income - expenses;
      
      results.push({
        name: format(date, "MMM"),
        spend: expenses,
        savings: savings
      });
    }
    return results;
  }, [data, viewDate]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl h-[85vh] p-0 bg-background">
        <DialogHeader className="p-6 border-b">
          <DialogTitle className="font-headline font-bold flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-accent" />
            Analytics & Insights
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-full p-6">
          <div className="space-y-8 pb-10">
            {/* Spending vs Savings Trend */}
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm font-headline">6-Month Trend Analysis</CardTitle>
              </CardHeader>
              <CardContent className="h-[250px]">
                <ChartContainer config={chartConfig} className="h-full w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData}>
                      <defs>
                        <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--color-spend)" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="var(--color-spend)" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--color-savings)" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="var(--color-savings)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                      <YAxis hide />
                      <Tooltip content={<ChartTooltipContent />} />
                      <Area type="monotone" dataKey="spend" stroke="var(--color-spend)" fillOpacity={1} fill="url(#colorSpend)" />
                      <Area type="monotone" dataKey="savings" stroke="var(--color-savings)" fillOpacity={1} fill="url(#colorSavings)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            {/* Smart Suggestions */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold font-headline flex items-center gap-2">
                 <Lightbulb className="h-4 w-4 text-accent" /> Personal Insights
              </h3>
              <div className="grid gap-3">
                 <div className="p-4 bg-accent/5 rounded-lg border-l-4 border-accent">
                    <p className="text-sm">Viewing data for <strong>{format(viewDate, 'MMMM yyyy')}</strong>. Switch months on the Home tab to see different periods.</p>
                 </div>
                 <div className="p-4 bg-primary/5 rounded-lg border-l-4 border-primary">
                    <p className="text-sm">Your data is saved locally on this device. Start adding transactions to see trends.</p>
                 </div>
              </div>
            </div>

            {/* Persistence Note */}
            <Card className="bg-primary/5 border-none">
               <CardContent className="p-4 flex gap-4">
                  <div className="p-3 bg-primary/10 rounded-full h-fit">
                    <Info className="h-5 w-5 text-primary" />
                  </div>
                  <div className="space-y-1">
                     <p className="text-sm font-bold font-headline">Dynamic Archiving Enabled</p>
                     <p className="text-xs text-muted-foreground">The app automatically categorizes data into year and month buckets based on your manual selection.</p>
                  </div>
               </CardContent>
            </Card>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

export default AnalyticsView
