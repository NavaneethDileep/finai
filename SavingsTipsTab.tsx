
"use client"

import type { FC } from "react"
import { Lightbulb, PlusCircle, Trash2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface SavingsTipsTabProps {
  tips: string[]
  setTips: (tips: string[]) => void
}

const SavingsTipsTab: FC<SavingsTipsTabProps> = ({ tips, setTips }) => {
  const handleTipChange = (index: number, value: string) => {
    const newTips = [...tips]
    newTips[index] = value
    setTips(newTips)
  }

  const handleAddTip = () => {
    setTips([...tips, ""])
  }

  const handleDeleteTip = (index: number) => {
    const newTips = tips.filter((_, i) => i !== index)
    setTips(newTips)
  }

  return (
    <Card className="w-full shadow-lg border-none bg-card text-card-foreground">
      <CardHeader>
        <CardTitle className="flex items-center justify-between font-headline">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-6 w-6 text-accent" />
            Savings Tips
          </div>
          <Button variant="ghost" size="sm" onClick={handleAddTip}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add
          </Button>
        </CardTitle>
        <CardDescription>Keep track of your own saving strategies.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {tips.map((tip, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-2 bg-background/50 rounded-lg border-l-4 border-accent"
            >
              <Input
                value={tip}
                onChange={(e) => handleTipChange(index, e.target.value)}
                placeholder="Type your tip here..."
                className="bg-transparent border-none focus-visible:ring-0 text-sm p-0 h-auto"
              />
              <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground" onClick={() => handleDeleteTip(index)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {tips.length === 0 && (
            <p className="text-center text-muted-foreground py-4 text-xs italic">No tips yet. Add one to stay motivated!</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default SavingsTipsTab;
