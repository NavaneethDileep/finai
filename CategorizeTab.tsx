
"use client"

import { FC, useState } from "react"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { CATEGORIES, type CategoryKey } from "@/lib/constants"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { CategorizeExpensesOutput } from "@/ai/flows/categorize-expenses"
import { ShoppingCart, Car, FilmSlate, Receipt, Question } from './Icons'

interface CategorizeTabProps {
  onAddExpense: (expense: { description: string; amount: number; category: CategoryKey }) => void;
  categorizedExpenses: CategorizeExpensesOutput[];
  isLoading: boolean
  error: string | null
}

const CategoryIcon: FC<{ category: string, className?: string }> = ({ category, className }) => {
  const cat = category.toLowerCase();
  switch (cat) {
    case 'food': return <ShoppingCart className={className} />;
    case 'transport': return <Car className={className} />;
    case 'entertainment': return <FilmSlate className={className} />;
    case 'bills': return <Receipt className={className} />;
    default: return <Question className={className} />;
  }
};

const CategorizeTab: FC<CategorizeTabProps> = ({
  onAddExpense,
  categorizedExpenses,
  isLoading,
}) => {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<CategoryKey | "">("");

  const handleAddExpense = () => {
    if (!description || !amount || !category) return;
    
    onAddExpense({
      description,
      amount: Number(amount),
      category: category as CategoryKey,
    });

    setDescription("");
    setAmount("");
    setCategory("");
  };

  return (
    <div className="bg-background p-4 space-y-6">
        <Card className="shadow-lg border-none bg-card text-card-foreground">
            <CardHeader>
                <CardTitle className="text-lg font-headline">Track Expense</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="description">What did you buy?</Label>
                    <Input
                        id="description"
                        placeholder="Zomato, Coffee, etc."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        disabled={isLoading}
                    />
                </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="amount">Amount (₹)</Label>
                        <Input
                            id="amount"
                            type="number"
                            value={amount === "0" ? "" : amount}
                            placeholder="0"
                            onChange={(e) => setAmount(e.target.value)}
                            disabled={isLoading}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="category">Type</Label>
                         <Select
                            value={category}
                            onValueChange={(value) => setCategory(value as CategoryKey)}
                            disabled={isLoading}
                        >
                            <SelectTrigger id="category">
                                <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.keys(CATEGORIES).map((key) => (
                                    <SelectItem key={key} value={key}>
                                        {CATEGORIES[key as CategoryKey].name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                 <Button onClick={handleAddExpense} disabled={isLoading || !description || !amount || !category} className="w-full font-headline">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Add Expense'}
                </Button>
            </CardContent>
        </Card>

        <div className="space-y-3 px-2">
            {categorizedExpenses.slice().reverse().map((expense, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-card/50 rounded-lg border border-border/50">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-accent/10 rounded-full">
                            <CategoryIcon category={expense.category} className="h-4 w-4 text-accent" />
                        </div>
                        <p className="font-medium text-[13px] text-foreground/90">{expense.description}</p>
                    </div>
                    <p className="font-bold text-[13px] text-primary">₹{expense.amount.toLocaleString()}</p>
                </div>
            ))}
            {categorizedExpenses.length === 0 && (
              <p className="text-center text-xs text-muted-foreground py-10 italic">No expenses added yet this session.</p>
            )}
        </div>
      </div>
  )
}

export default CategorizeTab;
