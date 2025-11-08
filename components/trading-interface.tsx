"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import OrderBook from "./order-book"
import BuyPanel from "./buy-panel"

interface OrderBookData {
  slug: string
  yes: { asks: number[] }
  no: { asks: number[] }
}

export default function TradingInterface() {
  const [slug, setSlug] = useState("bitcoin-will-reach-100k-by-year-end-2024")
  const [activeSlug, setActiveSlug] = useState<string | null>(null)
  const [orderBookData, setOrderBookData] = useState<OrderBookData>({
    slug: "bitcoin-will-reach-100k-by-year-end-2024",
    yes: { asks: [0.75, 0.74, 0.73] },
    no: { asks: [0.25, 0.26, 0.27] },
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isFetchingRef = useRef(false)

  const fetchAndSetBooks = async (targetSlug: string, { silent }: { silent: boolean }) => {
    if (!targetSlug.trim()) {
      setError("Please enter a market slug")
      return
    }

    if (isFetchingRef.current) return
    isFetchingRef.current = true
    if (!silent) setIsLoading(true)
    setError(null)

    try {
      const res = await fetch(`/api/books?slug=${encodeURIComponent(targetSlug)}`, { method: "GET", cache: "no-store" })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.error || `Failed to fetch books (${res.status})`)
      }
      const json = await res.json()
      const outcome0 = json?.outcome0
      const outcome1 = json?.outcome1
      const asks0: number[] = Array.isArray(outcome0?.asks)
        ? outcome0.asks
          .slice(-3)
          .map((a: any) => Number.parseFloat(a?.price ?? a))
          .filter((n: number) => Number.isFinite(n))
          .reverse()
        : []
      const asks1: number[] = Array.isArray(outcome1?.asks)
        ? outcome1.asks
          .slice(-3)
          .map((a: any) => Number.parseFloat(a?.price ?? a))
          .filter((n: number) => Number.isFinite(n))
          .reverse()
        : []

      if (asks0.length === 0 && asks1.length === 0) {
        throw new Error("No asks available for this market")
      }

      setOrderBookData({
        slug: targetSlug,
        yes: { asks: asks0.length ? asks0 : [0] },
        no: { asks: asks1.length ? asks1 : [0] },
      })
    } catch (err) {
      if (!silent) setError("Failed to fetch market data. Please try again.")
    } finally {
      if (!silent) setIsLoading(false)
      isFetchingRef.current = false
    }
  }

  const handleFetchMarket = async () => {
    await fetchAndSetBooks(slug, { silent: false })
    setActiveSlug(slug)
  }

  useEffect(() => {
    if (!activeSlug) return
    const intervalId = setInterval(() => {
      fetchAndSetBooks(activeSlug, { silent: true })
    }, 1000)
    return () => clearInterval(intervalId)
  }, [activeSlug])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">Polymarket Trading</h1>
        <p className="text-muted-foreground text-lg">Simple, elegant limit order placement</p>
      </div>

      {/* Market Input Section */}
      <Card className="border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="p-6 space-y-4">
          <label className="block">
            <span className="text-sm font-semibold text-foreground mb-2 block">Market Slug</span>
            <div className="flex gap-2">
              <Input
                placeholder="Enter market slug (e.g., bitcoin-will-reach-100k-by-year-end-2024)"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="flex-1 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600"
                disabled={isLoading}
              />
              <Button
                onClick={handleFetchMarket}
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isLoading ? "Loading..." : "Load Market"}
              </Button>
            </div>
          </label>

          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
            </div>
          )}
        </div>
      </Card>

      {/* Trading Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Book */}
        <div className="lg:col-span-2">
          <OrderBook data={orderBookData} />
        </div>

        {/* Buy Panel */}
        <div className="lg:col-span-1">
          <BuyPanel data={orderBookData} />
        </div>
      </div>
    </div>
  )
}

