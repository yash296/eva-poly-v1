"use client"
import TradingInterface from "@/components/trading-interface"

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-background">
      <div className="container mx-auto px-4 py-8 sm:py-12">
        <TradingInterface />
      </div>
    </main>
  )
}
