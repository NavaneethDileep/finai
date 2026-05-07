
"use client"

import { type FC, useState, useMemo } from "react"
import { CreditCard, Bell, PlusCircle, Trash2 } from "lucide-react"
import { addMonths, format, isAfter, startOfDay, differenceInDays, addYears, addWeeks, addDays } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Netflix, AmazonPrime, Hotstar, Spotify } from "@/components/finai/Icons";
import type { Subscription } from "@/app/page"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"

interface SubscriptionsTabProps {
  subscriptions: Subscription[]
  setSubscriptions: (subscriptions: Subscription[]) => void
}

const SubscriptionLogo: FC<{ name: string }> = ({ name }) => {
  const lowerCaseName = name.toLowerCase();
  if (lowerCaseName.includes("netflix")) return <Netflix />;
  if (lowerCaseName.includes("amazon prime")) return <AmazonPrime />;
  if (lowerCaseName.includes("hotstar")) return <Hotstar />;
  if (lowerCaseName.includes("spotify")) return <Spotify />;
  return <CreditCard className="h-6 w-6 text-accent" />;
}

const calculateNextDueDate = (sub: Subscription): Date => {
  if (!sub.startDate) return new Date();
  
  let date = startOfDay(new Date(sub.startDate));
  const today = startOfDay(new Date());

  while (isAfter(today, date) || date.getTime() === today.getTime() ) {
    switch (sub.duration) {
      case 'monthly':
        date = addMonths(date, 1);
        break;
      case 'yearly':
        date = addYears(date, 1);
        break;
      case 'weekly':
        date = addWeeks(date, 1);
        break;
    }
  }
  return date;
};

const SubscriptionsTab: FC<SubscriptionsTabProps> = ({ subscriptions, setSubscriptions }) => {

  const subscriptionsWithDueDates = useMemo(() => {
    return subscriptions.map(sub => ({
        ...sub,
        nextDueDate: calculateNextDueDate(sub)
    }))
  }, [subscriptions])
  
  const upcomingReminders = useMemo(() => {
    const today = startOfDay(new Date());
    return subscriptionsWithDueDates
      .filter(sub => differenceInDays(sub.nextDueDate, today) <= sub.alertBeforeDays && isAfter(sub.nextDueDate, today));
  }, [subscriptionsWithDueDates]);

  const totalMonthlyCost = useMemo(() => {
    return subscriptions.reduce((total, sub) => {
        switch (sub.duration) {
            case 'monthly': return total + sub.amount;
            case 'yearly': return total + sub.amount / 12;
            case 'weekly': return total + sub.amount * 4.33;
            default: return total;
        }
    }, 0)
  }, [subscriptions])

  const handleSubscriptionChange = (id: string, field: keyof Subscription, value: any) => {
    setSubscriptions(subscriptions.map(sub => 
        sub.id === id ? { ...sub, [field]: value } : sub
    ));
  };

  const handleAddSubscription = () => {
    const newSubscription: Subscription = {
      id: Math.random().toString(36).substr(2, 9),
      name: "New Subscription",
      amount: 0,
      startDate: new Date(),
      duration: 'monthly',
      alertBeforeDays: 3
    }
    setSubscriptions([...subscriptions, newSubscription])
  }

  const handleDeleteSubscription = (id: string) => {
    setSubscriptions(subscriptions.filter(sub => sub.id !== id))
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-none bg-card text-card-foreground">
        <CardHeader>
          <CardTitle className="flex items-center justify-between font-headline text-lg">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-accent" />
              Subscriptions
            </div>
            <Button variant="outline" size="sm" onClick={handleAddSubscription}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
            <div className="space-y-4">
                {subscriptionsWithDueDates.map((sub) => (
                    <div key={sub.id} className="p-3 bg-background/50 rounded-lg border border-border/50 space-y-3">
                        <div className="flex items-center justify-between">
                             <div className="flex items-center gap-2 flex-1">
                                <SubscriptionLogo name={sub.name} />
                                <Input
                                    value={sub.name}
                                    onChange={(e) => handleSubscriptionChange(sub.id, 'name', e.target.value)}
                                    className="bg-transparent border-none h-8 font-bold focus-visible:ring-0 p-0 text-sm"
                                />
                            </div>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => handleDeleteSubscription(sub.id)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                                <p className="text-[10px] text-muted-foreground uppercase font-bold">Amount (₹)</p>
                                <Input
                                    type="number"
                                    value={sub.amount === 0 ? "" : sub.amount}
                                    placeholder="0"
                                    onChange={(e) => handleSubscriptionChange(sub.id, 'amount', Number(e.target.value))}
                                    className="h-8 text-sm"
                                />
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] text-muted-foreground uppercase font-bold">Billing Cycle</p>
                                <Select value={sub.duration} onValueChange={(value) => handleSubscriptionChange(sub.id, 'duration', value)}>
                                    <SelectTrigger className="h-8 text-sm">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="weekly">Weekly</SelectItem>
                                        <SelectItem value="monthly">Monthly</SelectItem>
                                        <SelectItem value="yearly">Yearly</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            {subscriptions.length > 0 && (
                <div className="mt-4 pt-4 border-t flex justify-between items-center px-2">
                    <span className="text-sm font-semibold text-muted-foreground uppercase">Monthly Total</span>
                    <span className="text-xl font-bold text-primary">₹{totalMonthlyCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                </div>
            )}
        </CardContent>
      </Card>
      
      {upcomingReminders.length > 0 && (
        <Card className="shadow-lg border-none bg-card">
            <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline text-lg">
                <Bell className="h-5 w-5 text-accent" />
                Upcoming Due
            </CardTitle>
            </CardHeader>
            <CardContent>
            <div className="space-y-3">
                {upcomingReminders.map((reminder) => (
                    <Alert key={reminder.id} className="bg-primary/5 border-primary/20">
                    <AlertDescription className="text-primary/90 text-xs">
                        <strong>{reminder.name}</strong> due in {differenceInDays(reminder.nextDueDate, new Date())} days ({format(reminder.nextDueDate, 'MMM dd')}).
                    </AlertDescription>
                    </Alert>
                ))}
            </div>
            </CardContent>
        </Card>
      )}
    </div>
  )
}

export default SubscriptionsTab;
