
"use client"

import { useState, useMemo, useEffect } from "react"
import { Wallet } from "lucide-react"
import { format, startOfMonth, endOfMonth, isWithinInterval, parseISO, setMonth, setYear } from "date-fns"

import type { CategorizeExpensesOutput } from '@/ai/flows/categorize-expenses'
import CategorizeTab from "@/components/finai/CategorizeTab"
import SummaryTab from "@/components/finai/SummaryTab"
import SavingsTipsTab from "@/components/finai/SavingsTipsTab"
import AlertsTab from "@/components/finai/AlertsTab"
import GoalsTab from "@/components/finai/GoalsTab"
import SubscriptionsTab from "@/components/finai/SubscriptionsTab"
import BottomNavBar from "@/components/finai/BottomNavBar"
import MoreOptionsMenu from "@/components/finai/MoreOptionsMenu"
import { type CategoryKey } from "@/lib/constants"

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  startDate: Date;
  duration: 'monthly' | 'yearly' | 'weekly' | 'custom';
  durationUnit?: 'day' | 'week' | 'month' | 'year';
  durationValue?: number;
  alertBeforeDays: number;
}

export interface FinancialData {
  transactions: CategorizeExpensesOutput[];
  monthlyIncomes: Record<string, number>;
  subscriptions: Subscription[];
  budgetPlan: {
    goalName: string;
    targetSavings: number;
    monthsToGoal: number;
  };
  savingsTips: string[];
}

const STORAGE_KEY = "finai_data_v2";

export default function FinAI() {
  const [activeTab, setActiveTab] = useState("home")
  const [mounted, setMounted] = useState(false);
  
  // Initialize with current date but allow hydration to finish
  const [viewDate, setViewDate] = useState(new Date());

  // Local State
  const [transactions, setTransactions] = useState<CategorizeExpensesOutput[]>([]);
  const [monthlyIncomes, setMonthlyIncomes] = useState<Record<string, number>>({});
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [budgetPlan, setBudgetPlan] = useState({
    goalName: "",
    targetSavings: 0,
    monthsToGoal: 0
  });

  // Handle Hydration and Initial Data Load
  useEffect(() => {
    setMounted(true);
    setViewDate(new Date());

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setTransactions(parsed.transactions || []);
        setMonthlyIncomes(parsed.monthlyIncomes || {});
        setSubscriptions((parsed.subscriptions || []).map((s: any) => ({
          ...s,
          startDate: new Date(s.startDate)
        })));
        setBudgetPlan(parsed.budgetPlan || { goalName: "", targetSavings: 0, monthsToGoal: 0 });
      } catch (e) {
        console.error("Failed to load data", e);
      }
    }
  }, []);

  // Persistence: Save
  useEffect(() => {
    if (!mounted) return;
    const data = {
      transactions,
      monthlyIncomes,
      subscriptions,
      budgetPlan
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [transactions, monthlyIncomes, subscriptions, budgetPlan, mounted]);

  const currentKey = useMemo(() => format(viewDate, "yyyy-MM"), [viewDate]);
  const currentMonthIncome = monthlyIncomes[currentKey] || 0

  const currentMonthExpenses = useMemo(() => {
    const start = startOfMonth(viewDate);
    const end = endOfMonth(viewDate);
    return transactions.filter(t => {
      const d = parseISO(t.date);
      return isWithinInterval(d, { start, end });
    });
  }, [transactions, viewDate]);

  const summaryData = useMemo(() => {
    const totalExpenses = currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    return {
      income: currentMonthIncome,
      expenses: totalExpenses,
      savings: currentMonthIncome - totalExpenses,
    };
  }, [currentMonthIncome, currentMonthExpenses]);

  const spendingAlert = useMemo(() => {
    if (currentMonthIncome === 0) return { show: false, message: "" };
    const percentage = (summaryData.expenses / currentMonthIncome) * 100
    return {
      show: percentage >= 80,
      message: "Warning: You've used over 80% of your budget this month."
    };
  }, [summaryData.expenses, currentMonthIncome])

  // Handlers
  const handleAddExpense = (expense: { description: string; amount: number; category: CategoryKey }) => {
    const newTransaction: CategorizeExpensesOutput = {
      ...expense,
      date: viewDate.toISOString()
    };
    setTransactions(prev => [...prev, newTransaction]);
  };

  const handleSetIncome = (income: number) => {
    setMonthlyIncomes(prev => ({
      ...prev,
      [currentKey]: income
    }));
  };

  const handleUpdateGoal = (plan: Partial<typeof budgetPlan>) => {
    setBudgetPlan(prev => ({ ...prev, ...plan }));
  };

  const renderContent = () => {
    if (!mounted) return null;

    switch (activeTab) {
      case "home":
        return (
          <div className="p-4 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <SummaryTab 
              monthlyData={summaryData} 
              setMonthlyData={(d) => handleSetIncome(d.income)}
              viewDate={viewDate}
              onMonthChange={(m) => setViewDate(prev => setMonth(prev, m))}
              onYearChange={(y) => setViewDate(prev => setYear(prev, y))}
              transactions={transactions}
              monthlyIncomes={monthlyIncomes}
            />
          </div>
        )
      case "expenses":
        return (
          <div className="animate-in fade-in zoom-in-95 duration-500">
            <CategorizeTab
              onAddExpense={handleAddExpense}
              categorizedExpenses={currentMonthExpenses}
              isLoading={false}
              error={null}
            />
          </div>
        )
      case "savings":
        return (
          <div className="p-4 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <GoalsTab 
              budgetPlan={{...budgetPlan, currentSavings: summaryData.savings}}
              setBudgetPlan={handleUpdateGoal}
              />
            <SavingsTipsTab tips={[]} setTips={() => {}} />
          </div>
        )
      case "notifications":
         return (
          <div className="p-4 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <SubscriptionsTab 
              subscriptions={subscriptions} 
              setSubscriptions={setSubscriptions} 
            />
            <AlertsTab alert={spendingAlert} />
          </div>
        )
      default:
        return null;
    }
  }

  return (
    <div className="relative flex size-full min-h-screen flex-col bg-background justify-between overflow-x-hidden">
      <main className="flex-1 overflow-y-auto pb-24">
         <header className="flex items-center bg-background/80 backdrop-blur-md p-4 pb-2 justify-between border-b sticky top-0 z-40">
            <div className="text-foreground flex size-10 shrink-0 items-center">
              <Wallet className="h-6 w-6 text-accent transition-transform hover:rotate-12"/>
            </div>
            <h2 className="text-foreground text-lg font-bold flex-1 text-center font-headline uppercase tracking-widest">FinAI Portal</h2>
            <div className="flex items-center gap-1">
              <MoreOptionsMenu data={{
                transactions,
                monthlyIncomes,
                subscriptions,
                budgetPlan,
                savingsTips: []
              }} viewDate={viewDate} />
            </div>
          </header>
          {renderContent()}
      </main>
      <BottomNavBar activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  )
}
