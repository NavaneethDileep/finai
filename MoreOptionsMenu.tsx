
"use client"

import { FC, useState } from "react"
import { MoreVertical, Calendar, History, TrendingUp, BarChart3 } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import YearlySummaryView from "./YearlySummaryView"
import HistoryView from "./HistoryView"
import AnalyticsView from "./AnalyticsView"
import type { FinancialData } from "@/app/page"

interface MoreOptionsMenuProps {
  data: FinancialData;
  viewDate: Date;
}

const MoreOptionsMenu: FC<MoreOptionsMenuProps> = ({ data, viewDate }) => {
  const [openView, setOpenView] = useState<'yearly-summary' | 'monthly-history' | 'yearly-history' | 'analytics' | null>(null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="text-foreground transition-transform hover:scale-110">
            <MoreVertical className="h-5 w-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60 p-2 font-headline card-premium animate-in zoom-in-95 duration-200">
          <DropdownMenuItem 
            className="rounded-xl py-3 cursor-pointer"
            onClick={() => setOpenView("yearly-summary")}
          >
            <BarChart3 className="mr-3 h-4 w-4 text-accent" />
            Yearly Summary
          </DropdownMenuItem>
          <DropdownMenuItem 
            className="rounded-xl py-3 cursor-pointer"
            onClick={() => setOpenView("monthly-history")}
          >
            <Calendar className="mr-3 h-4 w-4 text-accent" />
            Monthly History
          </DropdownMenuItem>
          <DropdownMenuItem 
            className="rounded-xl py-3 cursor-pointer"
            onClick={() => setOpenView("yearly-history")}
          >
            <History className="mr-3 h-4 w-4 text-accent" />
            Yearly History
          </DropdownMenuItem>
          <DropdownMenuItem 
            className="rounded-xl py-3 cursor-pointer"
            onClick={() => setOpenView("analytics")}
          >
            <TrendingUp className="mr-3 h-4 w-4 text-accent" />
            Analytics & Insights
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {openView === "yearly-summary" && (
        <YearlySummaryView isOpen={true} onClose={() => setOpenView(null)} data={data} viewDate={viewDate} />
      )}
      {(openView === "monthly-history" || openView === "yearly-history") && (
        <HistoryView 
          isOpen={true} 
          onClose={() => setOpenView(null)} 
          initialMode={openView === "monthly-history" ? "monthly" : "yearly"}
          data={data}
          viewDate={viewDate}
        />
      )}
      {openView === "analytics" && (
        <AnalyticsView isOpen={true} onClose={() => setOpenView(null)} data={data} viewDate={viewDate} />
      )}
    </>
  )
}

export default MoreOptionsMenu
