
"use client"

import { FC, useState, useMemo, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronRight, Calendar, ArrowLeft, Archive, Inbox } from "lucide-react"
import { Button } from "@/components/ui/button"
import { format, startOfMonth, endOfMonth, isWithinInterval, parseISO } from "date-fns"
import type { FinancialData } from "@/app/page"

interface HistoryViewProps {
  isOpen: boolean
  onClose: () => void
  initialMode: 'monthly' | 'yearly'
  data: FinancialData
  viewDate: Date
}

const HistoryView: FC<HistoryViewProps> = ({ isOpen, onClose, data, initialMode, viewDate }) => {
  const [selectedYear, setSelectedYear] = useState<number | null>(null)
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null)

  // Initialize navigation state based on mode
  useEffect(() => {
    if (isOpen) {
      if (initialMode === 'monthly') {
        setSelectedYear(viewDate.getFullYear());
      } else {
        setSelectedYear(null);
      }
      setSelectedMonth(null);
    }
  }, [isOpen, initialMode, viewDate]);

  // Identify years and months that actually contain data
  const activeKeys = useMemo(() => {
    const keys = new Set<string>();
    
    // Check incomes
    Object.keys(data.monthlyIncomes).forEach(key => {
      if (data.monthlyIncomes[key] > 0) keys.add(key);
    });
    
    // Check transactions
    data.transactions.forEach(t => {
      keys.add(format(parseISO(t.date), "yyyy-MM"));
    });
    
    return Array.from(keys).sort().reverse();
  }, [data]);

  const availableYears = useMemo(() => {
    const years = new Set<number>();
    activeKeys.forEach(k => years.add(parseInt(k.split('-')[0])));
    return Array.from(years).sort((a, b) => b - a);
  }, [activeKeys]);

  const getAvailableMonthsForYear = (year: number) => {
    return activeKeys
      .filter(k => k.startsWith(`${year}-`))
      .map(k => parseInt(k.split('-')[1]) - 1)
      .sort((a, b) => b - a);
  };

  const getStatsForMonth = (year: number, month: number) => {
    const key = `${year}-${String(month + 1).padStart(2, '0')}`;
    const income = data.monthlyIncomes[key] || 0;
    
    const start = startOfMonth(new Date(year, month));
    const end = endOfMonth(new Date(year, month));
    const monthTransactions = data.transactions.filter(t => {
      const d = parseISO(t.date);
      return isWithinInterval(d, { start, end });
    });
    
    const expenses = monthTransactions.reduce((sum, t) => sum + t.amount, 0);
    const savings = income - expenses;
    
    return { income, expenses, savings, transactions: monthTransactions };
  };

  const renderEmptyState = (title: string, message: string) => (
    <div className="flex flex-col items-center justify-center py-24 text-center space-y-6 animate-in fade-in zoom-in duration-500">
      <div className="p-6 bg-muted/10 rounded-full">
        <Inbox className="h-12 w-12 text-muted-foreground/20" />
      </div>
      <div className="space-y-2">
        <p className="text-sm font-bold font-headline uppercase text-muted-foreground/50 tracking-widest">{title}</p>
        <p className="text-xs text-muted-foreground/30 max-w-[200px] mx-auto leading-relaxed">{message}</p>
      </div>
    </div>
  );

  const renderYearList = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {availableYears.length > 0 ? (
        availableYears.map(year => (
          <Card 
            key={year} 
            className="card-premium cursor-pointer active:scale-[0.98]" 
            onClick={() => setSelectedYear(year)}
          >
            <CardContent className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-xl">
                    <Archive className="h-5 w-5 text-primary" />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold font-headline uppercase tracking-tight text-lg">{year} Archives</span>
                  <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                    {getAvailableMonthsForYear(year).length} active months
                  </span>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground opacity-50" />
            </CardContent>
          </Card>
        ))
      ) : renderEmptyState("No Yearly Archives", "Start recording your finances to build your yearly history.")}
    </div>
  )

  const renderMonthList = () => {
    const months = getAvailableMonthsForYear(selectedYear!);
    return (
      <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setSelectedYear(null)} 
          className="mb-2 h-auto py-2 text-muted-foreground hover:text-primary transition-colors font-headline uppercase text-[10px] font-bold tracking-widest"
        >
          <ArrowLeft className="mr-2 h-3 w-3" /> All Years
        </Button>
        <div className="flex flex-col gap-1 mb-6">
            <h3 className="text-3xl font-bold font-headline uppercase tracking-tighter">{selectedYear}</h3>
            <p className="text-[10px] text-muted-foreground font-bold tracking-[0.3em] uppercase">Select month for details</p>
        </div>
        {months.length > 0 ? (
          months.map(month => {
            const stats = getStatsForMonth(selectedYear!, month);
            return (
              <Card 
                key={month} 
                className="card-premium cursor-pointer active:scale-[0.98]" 
                onClick={() => setSelectedMonth(month)}
              >
                <CardContent className="p-5 flex items-center justify-between">
                  <div className="space-y-2">
                    <span className="font-bold text-lg uppercase font-headline">{format(new Date(selectedYear!, month), 'MMMM')}</span>
                    <div className="flex gap-4 text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                      <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500"/> ₹{stats.income.toLocaleString()}</span>
                      <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-red-500"/> ₹{stats.expenses.toLocaleString()}</span>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground opacity-50" />
                </CardContent>
              </Card>
            );
          })
        ) : renderEmptyState("No Data for Year", "There are no entries for this specific year.")}
      </div>
    );
  }

  const renderMonthDetails = () => {
    const stats = getStatsForMonth(selectedYear!, selectedMonth!);
    return (
      <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
         <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setSelectedMonth(null)} 
          className="h-auto py-2 text-muted-foreground hover:text-primary font-headline uppercase text-[10px] font-bold tracking-widest"
        >
          <ArrowLeft className="mr-2 h-3 w-3" /> {selectedYear} Archive
        </Button>
        <div className="space-y-2 border-b pb-6">
          <h3 className="text-3xl font-bold font-headline uppercase tracking-tighter text-primary">
            {format(new Date(selectedYear!, selectedMonth!), 'MMMM')} {selectedYear}
          </h3>
          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-[0.4em]">Financial Summary Report</p>
        </div>
        
        <div className="grid grid-cols-3 gap-3">
           <div className="p-4 bg-primary/5 rounded-2xl text-center border border-primary/10 transition-transform hover:scale-105">
              <p className="text-[9px] uppercase text-muted-foreground font-bold tracking-widest mb-1">Income</p>
              <p className="text-sm font-bold text-foreground">₹{stats.income.toLocaleString()}</p>
           </div>
           <div className="p-4 bg-red-500/5 rounded-2xl text-center border border-red-500/10 transition-transform hover:scale-105">
              <p className="text-[9px] uppercase text-muted-foreground font-bold tracking-widest mb-1">Spent</p>
              <p className="text-sm font-bold text-foreground">₹{stats.expenses.toLocaleString()}</p>
           </div>
           <div className="p-4 bg-green-500/5 rounded-2xl text-center border border-green-500/10 transition-transform hover:scale-105">
              <p className="text-[9px] uppercase text-muted-foreground font-bold tracking-widest mb-1">Savings</p>
              <p className={`text-sm font-bold ${stats.savings >= 0 ? 'text-green-600' : 'text-red-600'}`}>₹{stats.savings.toLocaleString()}</p>
           </div>
        </div>

        <div className="space-y-4">
           <div className="flex items-center justify-between">
               <p className="text-[11px] font-bold uppercase text-muted-foreground tracking-[0.2em]">Transaction Ledger</p>
               <div className="h-[1px] flex-1 bg-border/50 ml-4"></div>
           </div>
           {stats.transactions.length > 0 ? (
             stats.transactions.slice().reverse().map((item, i) => (
               <div key={i} className="flex justify-between items-center p-4 bg-card rounded-2xl text-sm border border-border/50 shadow-sm transition-all hover:border-accent/50 group">
                 <div className="flex flex-col gap-0.5">
                    <span className="font-bold text-foreground group-hover:text-primary transition-colors">{item.description}</span>
                    <span className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">{item.category}</span>
                 </div>
                 <span className="font-bold text-lg text-primary">₹{item.amount.toLocaleString()}</span>
               </div>
             ))
           ) : (
             <p className="text-center text-[10px] text-muted-foreground py-16 italic uppercase font-bold opacity-30 tracking-widest">No entries recorded for this period.</p>
           )}
        </div>
      </div>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg h-[85vh] p-0 bg-background border-none shadow-2xl overflow-hidden rounded-t-[2rem] md:rounded-2xl">
        <DialogHeader className="p-8 border-b bg-card/50 backdrop-blur-md sticky top-0 z-10">
          <DialogTitle className="font-headline font-black uppercase tracking-[0.3em] text-[11px] text-primary/80 flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            FinAI Historical Portal
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-full p-8 pt-6">
          {!selectedYear ? renderYearList() : (selectedMonth === null ? renderMonthList() : renderMonthDetails())}
          <div className="h-20"></div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

export default HistoryView
