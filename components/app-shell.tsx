"use client"

import { useState } from "react"
import { Calculator, Languages, Footprints } from "lucide-react"
import { cn } from "@/lib/utils"
import CalculatorView from "./calculator-view"
import TranslatorView from "./translator-view"
import PedometerView from "./pedometer-view"

type Tab = "translator" | "calculator" | "pedometer"

const tabs = [
  { id: "translator" as Tab, label: "Переводчик", icon: Languages },
  { id: "calculator" as Tab, label: "Калькулятор", icon: Calculator },
  { id: "pedometer" as Tab, label: "Шагомер", icon: Footprints },
]

export default function AppShell() {
  const [activeTab, setActiveTab] = useState<Tab>("translator")

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Main Content */}
      <main className="flex-1 overflow-auto pb-20">
        {activeTab === "translator" && <TranslatorView />}
        {activeTab === "calculator" && <CalculatorView />}
        {activeTab === "pedometer" && <PedometerView />}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border">
        <div className="flex justify-around items-center h-16 max-w-md mx-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-xl transition-all",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className={cn("w-6 h-6", isActive && "scale-110")} />
                <span className="text-xs font-medium">{tab.label}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
