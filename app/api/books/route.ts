import { NextRequest, NextResponse } from "next/server";
import { ClobClient, Chain } from "@polymarket/clob-client";

const HOST = process.env.POLY_CLOB_HOST || "https://clob.polymarket.com";
const CHAIN_ID = Number(process.env.POLY_CHAIN_ID) || Chain.POLYGON;

async function resolveSlug(slug: string) {
  const url = `https://gamma-api.polymarket.com/markets?slug=${encodeURIComponent(
    slug
  )}&limit=1`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Gamma API error");
  const data = await res.json();
  if (!Array.isArray(data) || data.length === 0) throw new Error("Not found");
  const market = data[0];
  const tokenIds: string[] = JSON.parse(market.clobTokenIds);
  return { tokenIds };
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const slug =
      searchParams.get("slug") || "ethereum-up-or-down-october-23-1am-et";
    const { tokenIds } = await resolveSlug(slug);
    const client = new ClobClient(HOST, CHAIN_ID);
    const [book0, book1] = await Promise.all([
      client.getOrderBook(tokenIds[0]),
      client.getOrderBook(tokenIds[1]),
    ]);
    return NextResponse.json(
      { outcome0: book0, outcome1: book1 },
      { status: 200 }
    );
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "error" }, { status: 500 });
  }
}
