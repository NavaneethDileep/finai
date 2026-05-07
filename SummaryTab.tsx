
"use client"

import { FC, useMemo } from "react"
import { TrendingUp, TrendingDown, PiggyBank, Calendar } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { format, parseISO } from "date-fns"

interface SummaryTabProps {
  monthlyData: {
    income: number
    expenses: number
    savings: number
  }
  setMonthlyData: (data: { income: number }) => void;
  viewDate: Date;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
  transactions: any[];
  monthlyIncomes: Record<string, number>;
}

const SummaryTab: FC<SummaryTabProps> = ({ 
  monthlyData, 
  setMonthlyData, 
  viewDate, 
  onMonthChange, 
  onYearChange,
  transactions,
  monthlyIncomes
}) => {
  const savings = monthlyData.income - monthlyData.expenses;
  const expenseRatio = monthlyData.income > 0 ? (monthlyData.expenses / monthlyData.income) * 100 : 0;
  const savingsRatio = monthlyData.income > 0 ? (savings / monthlyData.income) * 100 : 0;

  const handleDataChange = (value: string) => {
    if (value === "") {
      setMonthlyData({ income: 0 });
      return;
    }
    const numberValue = parseInt(value, 10);
    setMonthlyData({
      income: isNaN(numberValue) ? 0 : Math.max(0, numberValue),
    });
  };

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Dynamically determine available years based on real user data + current year
  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const yearSet = new Set<number>([currentYear]);
    
    transactions.forEach(t => {
      yearSet.add(parseISO(t.date).getFullYear());
    });
    
    Object.keys(monthlyIncomes).forEach(key => {
      yearSet.add(parseInt(key.split('-')[0]));
    });

    return Array.from(yearSet).sort((a, b) => b - a);
  }, [transactions, monthlyIncomes]);

  return (
    <div className="space-y-6">
      <div className="flex gap-2 items-center">
        <Select value={String(viewDate.getMonth())} onValueChange={(v) => onMonthChange(Number(v))}>
          <SelectTrigger className="w-full bg-card/50 backdrop-blur-sm border-none shadow-sm font-bold transition-all hover:bg-card">
            <Calendar className="mr-2 h-4 w-4 text-accent" />
            <SelectValue placeholder="Month" />
          </SelectTrigger>
          <SelectContent>
            {months.map((m, i) => (
              <SelectItem key={i} value={String(i)}>{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={String(viewDate.getFullYear())} onValueChange={(v) => onYearChange(Number(v))}>
          <SelectTrigger className="w-full bg-card/50 backdrop-blur-sm border-none shadow-sm font-bold transition-all hover:bg-card">
            <SelectValue placeholder="Year" />
          </SelectTrigger>
          <SelectContent>
            {years.map(y => (
              <SelectItem key={y} value={String(y)}>{y}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {/* Income Card */}
        <Card className="shadow-lg border-none bg-card transition-all hover:scale-[1.01]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Monthly Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-1">
              <span className="text-2xl font-bold text-green-600">₹</span>
              <Input 
                id="income"
                type="number"
                value={monthlyData.income === 0 ? "" : monthlyData.income}
                placeholder="0"
                onChange={(e) => handleDataChange(e.target.value)}
                className="text-2xl font-bold text-green-600 bg-transparent border-none h-auto p-0 focus-visible:ring-0 w-full" 
              />
            </div>
          </CardContent>
        </Card>

        {/* Expenses Card */}
        <Card className="shadow-lg border-none bg-card transition-all hover:scale-[1.01]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">₹{monthlyData.expenses.toLocaleString()}</div>
          </CardContent>
        </Card>

        {/* Savings Card */}
        <Card className="shadow-lg border-none bg-card transition-all hover:scale-[1.01]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Savings</CardTitle>
            <PiggyBank className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">₹{savings.toLocaleString()}</div>
          </CardContent>
        </Card>

        {/* Budget Allocation Progress */}
        <Card className="shadow-lg border-none bg-card transition-all hover:scale-[1.01]">
          <CardHeader>
            <CardTitle className="text-lg font-headline text-primary uppercase tracking-tighter">Budget Allocation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-muted-foreground uppercase font-semibold">Expenses</span>
                <span className="font-bold text-red-600">{expenseRatio.toFixed(1)}%</span>
              </div>
              <Progress value={expenseRatio} className="h-2 bg-muted transition-all duration-1000" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-muted-foreground uppercase font-semibold">Savings</span>
                <span className="font-bold text-green-600">{savingsRatio.toFixed(1)}%</span>
              </div>
              <Progress value={savingsRatio} className="h-2 bg-muted transition-all duration-1000" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SummaryTab;
