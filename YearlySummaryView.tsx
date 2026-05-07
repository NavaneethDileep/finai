
"use client"

import { FC, useMemo } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from "recharts"
import { ChartContainer, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { ScrollArea } from "@/components/ui/scroll-area"
import { TrendingUp, TrendingDown, Info, Inbox } from "lucide-react"
import type { FinancialData } from "@/app/page"
import { format, startOfMonth, endOfMonth, isWithinInterval, parseISO } from "date-fns"

interface YearlySummaryViewProps {
  isOpen: boolean
  onClose: () => void
  data: FinancialData
  viewDate: Date
}

const chartConfig = {
  expense: {
    label: "Expenses",
    color: "hsl(var(--chart-2))",
  },
  savings: {
    label: "Savings",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig

const YearlySummaryView: FC<YearlySummaryViewProps> = ({ isOpen, onClose, data, viewDate }) => {
  const currentYear = viewDate.getFullYear();

  const yearlyStats = useMemo(() => {
    let totalIncome = 0;
    let totalExpenses = 0;
    const categoryTotals: Record<string, number> = {};
    const monthlyData: { month: string; expense: number; savings: number }[] = [];
    
    let bestSavingsMonth = { name: "N/A", value: -Infinity };
    let worstSpendingMonth = { name: "N/A", value: -Infinity };
    let hasAnyData = false;

    for (let m = 0; m < 12; m++) {
      const date = new Date(currentYear, m, 1);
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
      
      if (income > 0 || expenses > 0) hasAnyData = true;

      totalIncome += income;
      totalExpenses += expenses;

      monthTransactions.forEach(t => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      });

      const monthName = format(date, "MMM");
      monthlyData.push({ month: monthName, expense: expenses, savings });

      if ((income > 0 || expenses > 0) && savings > bestSavingsMonth.value) {
        bestSavingsMonth = { name: format(date, "MMMM"), value: savings };
      }
      if (expenses > worstSpendingMonth.value && expenses > 0) {
        worstSpendingMonth = { name: format(date, "MMMM"), value: expenses };
      }
    }

    const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
    
    return {
      hasAnyData,
      income: totalIncome,
      expenses: totalExpenses,
      savings: totalIncome - totalExpenses,
      monthlyTrend: monthlyData,
      categorySplit: sortedCategories.map(([name, value], i) => ({
        name,
        value,
        fill: `hsl(var(--chart-${(i % 5) + 1}))`
      })),
      bestSavingsMonth: bestSavingsMonth.name,
      worstSpendingMonth: worstSpendingMonth.name,
      highestCategory: sortedCategories[0]?.[0] || "N/A"
    };
  }, [data, currentYear]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl h-[90vh] p-0 overflow-hidden bg-background border-none rounded-t-[2rem] md:rounded-2xl shadow-2xl">
        <DialogHeader className="p-8 border-b bg-card/50 backdrop-blur-md">
          <DialogTitle className="text-2xl font-headline font-black uppercase tracking-tight">{currentYear} Financial Pulse</DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-full p-8">
          {!yearlyStats.hasAnyData ? (
             <div className="flex flex-col items-center justify-center py-32 text-center space-y-6">
                <div className="p-6 bg-muted/10 rounded-full">
                    <Inbox className="h-12 w-12 text-muted-foreground/20" />
                </div>
                <div className="space-y-2">
                    <p className="text-sm font-bold font-headline uppercase text-muted-foreground/50 tracking-[0.2em]">Archive Empty for {currentYear}</p>
                    <p className="text-xs text-muted-foreground/40 max-w-[250px] mx-auto leading-relaxed">Yearly analytics will generate automatically once you record entries for this calendar year.</p>
                </div>
            </div>
          ) : (
            <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <Card className="p-4 bg-primary/5 border-none shadow-sm transition-transform hover:scale-105">
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mb-1">Inflow</p>
                    <p className="text-lg font-black text-primary">₹{yearlyStats.income.toLocaleString()}</p>
                  </Card>
                  <Card className="p-4 bg-red-500/5 border-none shadow-sm transition-transform hover:scale-105">
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mb-1">Outflow</p>
                    <p className="text-lg font-black text-red-600">₹{yearlyStats.expenses.toLocaleString()}</p>
                  </Card>
                  <Card className="p-4 bg-green-500/5 border-none shadow-sm transition-transform hover:scale-105">
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mb-1">Savings</p>
                    <p className={`text-lg font-black ${yearlyStats.savings >= 0 ? 'text-green-600' : 'text-red-600'}`}>₹{yearlyStats.savings.toLocaleString()}</p>
                  </Card>
                  <Card className="p-4 bg-accent/5 border-none shadow-sm transition-transform hover:scale-105">
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mb-1">Primary</p>
                    <p className="text-lg font-black text-accent uppercase tracking-tighter">{yearlyStats.highestCategory}</p>
                  </Card>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <Card className="border-none shadow-sm bg-card/30">
                    <CardHeader>
                      <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Monthly Flow</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[220px]">
                      <ChartContainer config={chartConfig} className="h-full w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={yearlyStats.monthlyTrend}>
                            <XAxis dataKey="month" fontSize={10} axisLine={false} tickLine={false} />
                            <YAxis hide />
                            <Tooltip content={<ChartTooltipContent />} />
                            <Bar dataKey="expense" fill="var(--color-expense)" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="savings" fill="var(--color-savings)" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </ChartContainer>
                    </CardContent>
                  </Card>

                  <Card className="border-none shadow-sm bg-card/30">
                    <CardHeader>
                      <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Allocation</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[220px] flex items-center justify-center">
                       <ChartContainer config={{}} className="h-full w-full">
                         <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={yearlyStats.categorySplit} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={70} stroke="none">
                              {yearlyStats.categorySplit.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.fill} />)}
                            </Pie>
                            <Tooltip content={<ChartTooltipContent />} />
                          </PieChart>
                         </ResponsiveContainer>
                       </ChartContainer>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2 p-5 bg-muted/20 rounded-[1.5rem] border border-border/50 transition-all hover:bg-muted/30">
                      <p className="text-[9px] font-black uppercase text-muted-foreground flex items-center gap-2 tracking-[0.2em]"><TrendingUp className="h-3 w-3 text-green-500" /> High Saver</p>
                      <p className="text-lg font-bold font-headline">{yearlyStats.bestSavingsMonth}</p>
                   </div>
                   <div className="space-y-2 p-5 bg-muted/20 rounded-[1.5rem] border border-border/50 transition-all hover:bg-muted/30">
                      <p className="text-[9px] font-black uppercase text-muted-foreground flex items-center gap-2 tracking-[0.2em]"><TrendingDown className="h-3 w-3 text-red-500" /> High Spender</p>
                      <p className="text-lg font-bold font-headline">{yearlyStats.worstSpendingMonth}</p>
                   </div>
                </div>

                <div className="p-6 bg-accent/10 rounded-[1.5rem] border-l-8 border-accent">
                    <div className="flex items-center gap-3 mb-2">
                        <TrendingUp className="h-5 w-5 text-accent" />
                        <h4 className="font-black uppercase tracking-widest text-xs text-accent">FinAI Insight</h4>
                    </div>
                    <p className="text-sm text-foreground/80 leading-relaxed italic">
                        {yearlyStats.highestCategory !== "N/A" ? 
                          `Your {currentYear} spending profile is led by {yearlyStats.highestCategory}. Optimize your activity in {yearlyStats.worstSpendingMonth} to improve your next fiscal year forecast.` :
                          "Start tracking consistently to receive personalized FinAI insights for your yearly progress."
                        }
                    </p>
                </div>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

export default YearlySummaryView
