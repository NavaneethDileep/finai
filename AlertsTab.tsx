"use client"

import type { FC } from "react"
import { Bell, AlertTriangle, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface AlertsTabProps {
  alert: {
    show: boolean
    message: string
  }
}

const AlertsTab: FC<AlertsTabProps> = ({ alert }) => {
  return (
    <Card className="w-full shadow-lg border-none bg-card text-card-foreground">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <Bell className="h-6 w-6 text-accent" />
          Spending Alerts
        </CardTitle>
        <CardDescription>
          Stay informed about your spending habits.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {alert.show ? (
          <Alert variant="destructive" className="bg-destructive/10 border-destructive/30">
            <AlertTriangle className="h-5 w-5 !text-destructive" />
            <AlertTitle className="font-semibold">Budget Warning!</AlertTitle>
            <AlertDescription className="text-destructive/90">
              {alert.message}
            </AlertDescription>
          </Alert>
        ) : (
          <Alert className="bg-primary/10 border-primary/30">
            <TrendingUp className="h-5 w-5 !text-primary" />
             <AlertTitle className="font-semibold text-primary/90">All Good!</AlertTitle>
            <AlertDescription className="text-primary/80">
              Great job! You're staying within your budget limits. Keep up the good work! 🎉
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}

export default AlertsTab
