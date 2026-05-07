
"use client"

import type { FC } from "react"
import { Target } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface GoalsTabProps {
  budgetPlan: {
    goalName: string;
    currentSavings: number;
    targetSavings: number;
    monthsToGoal: number;
  };
  setBudgetPlan: (plan: Partial<Omit<GoalsTabProps['budgetPlan'], 'currentSavings'>>) => void;
}

const GoalsTab: FC<GoalsTabProps> = ({ budgetPlan, setBudgetPlan }) => {
  const progressPercentage = (budgetPlan.currentSavings / budgetPlan.targetSavings) * 100 || 0;

  const handlePlanChange = (field: string, value: string) => {
    // If it's the goal name, treat it as a string
    if (field === 'goalName') {
      setBudgetPlan({ [field]: value });
      return;
    }

    // For numeric fields, handle the empty string / zero case
    if (value === '') {
      setBudgetPlan({ [field]: 0 });
      return;
    }
    
    const val = parseInt(value, 10);
    setBudgetPlan({ [field]: isNaN(val) ? 0 : Math.max(0, val) });
  };
  
  const requiredMonthlySavings = budgetPlan.monthsToGoal > 0 
    ? Math.max(0, (budgetPlan.targetSavings - budgetPlan.currentSavings) / budgetPlan.monthsToGoal) 
    : 0;

  return (
    <Card className="w-full shadow-lg border-none bg-card text-card-foreground">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <Target className="h-6 w-6 text-accent" />
          Savings Goal
        </CardTitle>
        <CardDescription>
          Set and track your financial target.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <Label htmlFor="goalName">Goal Name</Label>
            <Input 
              id="goalName" 
              placeholder="e.g., New Laptop, Vacation"
              value={budgetPlan.goalName} 
              onChange={e => handlePlanChange('goalName', e.target.value)} 
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="targetSavings">Target (₹)</Label>
                <Input 
                  id="targetSavings" 
                  type="number" 
                  value={budgetPlan.targetSavings === 0 ? "" : budgetPlan.targetSavings} 
                  placeholder="0"
                  onChange={e => handlePlanChange('targetSavings', e.target.value)} 
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="monthsToGoal">Time (Months)</Label>
                <Input 
                  id="monthsToGoal" 
                  type="number" 
                  value={budgetPlan.monthsToGoal === 0 ? "" : budgetPlan.monthsToGoal} 
                  placeholder="0"
                  onChange={e => handlePlanChange('monthsToGoal', e.target.value)} 
                />
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t">
            <div className="flex justify-between text-sm font-medium">
                <span className="text-primary/70">Progress: {budgetPlan.goalName || 'Untitled Goal'}</span>
                <span className="text-primary font-bold">{progressPercentage.toFixed(1)}%</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
            
            <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="p-3 bg-background/50 rounded-lg text-center border border-border/30">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Monthly Target</p>
                    <p className="text-lg font-bold text-primary">₹{requiredMonthlySavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                </div>
                <div className="p-3 bg-background/50 rounded-lg text-center border border-border/30">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Current Saved</p>
                    <p className="text-lg font-bold text-primary">₹{budgetPlan.currentSavings.toLocaleString()}</p>
                </div>
            </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default GoalsTab;
