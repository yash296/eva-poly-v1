"use client"

import { Card } from "@/components/ui/card"

interface OrderBookProps {
  data: {
    slug: string
    yes: { asks: number[] }
    no: { asks: number[] }
  }
}

export default function OrderBook({ data }: OrderBookProps) {
  return (
    <Card className="border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
      <div className="p-6 space-y-8">
        {/* YES Column */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">YES Asks</h2>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">
              Buy YES
            </span>
          </div>

          <div className="space-y-2">
            {data.yes.asks.map((price, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-green-50/50 dark:from-green-900/10 dark:to-green-900/5 rounded-lg border border-green-200 dark:border-green-800/30 hover:border-green-300 dark:hover:border-green-700/50 transition-colors"
              >
                <div>
                  <p className="text-sm text-muted-foreground">Ask {idx + 1}</p>
                  <p className="text-lg font-bold text-green-600 dark:text-green-400">${price.toFixed(4)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Depth</p>
                  <p className="text-sm font-medium text-foreground">{(100 - idx * 15).toLocaleString()} shares</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-border" />

        {/* NO Column */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">NO Asks</h2>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300">
              Buy NO
            </span>
          </div>

          <div className="space-y-2">
            {data.no.asks.map((price, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-gradient-to-r from-red-50 to-red-50/50 dark:from-red-900/10 dark:to-red-900/5 rounded-lg border border-red-200 dark:border-red-800/30 hover:border-red-300 dark:hover:border-red-700/50 transition-colors"
              >
                <div>
                  <p className="text-sm text-muted-foreground">Ask {idx + 1}</p>
                  <p className="text-lg font-bold text-red-600 dark:text-red-400">${price.toFixed(4)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Depth</p>
                  <p className="text-sm font-medium text-foreground">{(100 - idx * 15).toLocaleString()} shares</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  )
}
