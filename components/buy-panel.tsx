"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"

interface BuyPanelProps {
  data: {
    slug: string
    yes: { asks: number[] }
    no: { asks: number[] }
  }
}

export default function BuyPanel({ data }: BuyPanelProps) {
  const [side, setSide] = useState<"yes" | "no">("yes")
  const [size, setSize] = useState<string>("")
  const [price, setPrice] = useState<string>("")
  const [isPlacing, setIsPlacing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const currentAsks = side === "yes" ? data.yes.asks : data.no.asks
  const bestPrice = currentAsks[0]
  const effectivePrice = price !== "" ? Number.parseFloat(price) : bestPrice
  const totalCost = size ? (Number.parseFloat(size) * effectivePrice).toFixed(4) : "0.00"

  const handleBuy = async () => {
    if (!size || Number.parseFloat(size) <= 0) {
      alert("Please enter a valid size")
      return
    }
    if (!(effectivePrice > 0 && effectivePrice < 1)) {
      alert("Please enter a valid limit price between 0 and 1")
      return
    }
    setIsPlacing(true)
    setError(null)
    try {
      const payload = {
        slug: data.slug,
        shares: Number.parseInt(size, 10),
        side: side === "yes" ? "UP" : "DOWN",
        price: effectivePrice,
      }
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(json?.error || `Order failed (${res.status})`)
      }
      const confirmedPrice = typeof json?.price === "number" ? json.price : effectivePrice
      alert(`Order placed: ${size} shares ${side.toUpperCase()} @ $${confirmedPrice.toFixed(4)}`)
      setSize("")
      setPrice("")
    } catch (e: any) {
      setError(e?.message || "Failed to place order")
    } finally {
      setIsPlacing(false)
    }
  }

  return (
    <Card className="border-slate-200 dark:border-slate-700 shadow-sm sticky top-4">
      <div className="p-6 space-y-6">
        {/* Side Selector */}
        <div className="space-y-3">
          <p className="text-sm font-semibold text-foreground">Order Side</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setSide("yes")}
              className={`py-2 px-3 rounded-lg font-semibold text-sm transition-all ${side === "yes"
                ? "bg-green-600 text-white shadow-md"
                : "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50"
                }`}
            >
              Buy YES
            </button>
            <button
              onClick={() => setSide("no")}
              className={`py-2 px-3 rounded-lg font-semibold text-sm transition-all ${side === "no"
                ? "bg-red-600 text-white shadow-md"
                : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50"
                }`}
            >
              Buy NO
            </button>
          </div>
        </div>

        {/* Price Controls */}
        <div className="space-y-2">
          <label className="block">
            <span className="text-sm font-semibold text-foreground mb-2 block">Limit Price (0 - 1)</span>
            <Input
              type="number"
              placeholder={bestPrice.toFixed(4)}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600"
              min="0"
              max="1"
              step="0.0001"
            />
          </label>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Best Ask</span>
            <button
              type="button"
              onClick={() => setPrice(bestPrice.toFixed(4))}
              className="text-foreground underline-offset-2 hover:underline"
            >
              Use ${bestPrice.toFixed(4)}
            </button>
          </div>
        </div>

        {/* Size Input */}
        <div className="space-y-2">
          <label className="block">
            <span className="text-sm font-semibold text-foreground mb-2 block">Size (Shares)</span>
            <Input
              type="number"
              placeholder="Enter number of shares"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className="bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600"
              min="0"
              step="1"
            />
          </label>
        </div>

        {/* Cost Breakdown */}
        <div className="space-y-2 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Unit Price</span>
            <span className="font-medium text-foreground">${effectivePrice.toFixed(4)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Quantity</span>
            <span className="font-medium text-foreground">{size || "0"}</span>
          </div>
          <div className="border-t border-slate-200 dark:border-slate-700 pt-2 flex justify-between">
            <span className="font-semibold text-foreground">Total Cost</span>
            <span className="font-bold text-lg text-foreground">${totalCost}</span>
          </div>
        </div>

        {/* Buy Button */}
        <Button
          onClick={handleBuy}
          disabled={isPlacing || !size || Number.parseFloat(size) <= 0}
          className={`w-full py-6 font-semibold text-base rounded-lg transition-all ${side === "yes"
            ? "bg-green-600 hover:bg-green-700 text-white disabled:bg-slate-300 dark:disabled:bg-slate-700"
            : "bg-red-600 hover:bg-red-700 text-white disabled:bg-slate-300 dark:disabled:bg-slate-700"
            }`}
        >
          {isPlacing ? "Placing..." : `${side === "yes" ? "Buy YES" : "Buy NO"} ${size ? `(${size})` : ""}`}
        </Button>

        {/* Info Text */}
        <p className="text-xs text-muted-foreground text-center">Limit orders only. Best price execution.</p>
        {error && (
          <p className="text-xs text-red-600 dark:text-red-400 text-center">{error}</p>
        )}
      </div>
    </Card>
  )
}
