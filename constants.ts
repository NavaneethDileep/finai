
export type CategoryKey = "food" | "transport" | "entertainment" | "bills" | "others";

export const CATEGORIES: Record<CategoryKey, { name: string; color: string; icon: string }> = {
  food: { name: "Food", color: "hsl(var(--chart-1))", icon: "🍽️" },
  transport: { name: "Transport", color: "hsl(var(--chart-2))", icon: "🚗" },
  entertainment: { name: "Entertainment", color: "hsl(var(--chart-3))", icon: "🎬" },
  bills: { name: "Bills", color: "hsl(var(--chart-4))", icon: "📄" },
  others: { name: "Others", color: "hsl(var(--chart-5))", icon: "📦" },
}
