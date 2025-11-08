import { NextRequest, NextResponse } from "next/server";
import { ClobClient, Chain, OrderType, Side } from "@polymarket/clob-client";
import { Wallet } from "@ethersproject/wallet";

// WARNING: For production, never keep private keys in server env without KMS.
const HOST = process.env.POLY_CLOB_HOST || "https://clob.polymarket.com";
const CHAIN_ID = Number(process.env.POLY_CHAIN_ID) || Chain.POLYGON;
const PRIVATE_KEY = process.env.POLY_PRIVATE_KEY || "";
const FUNDER = process.env.POLY_FUNDER_ADDRESS || "";
const API_KEY = process.env.POLY_API_KEY || "";
const API_SECRET = process.env.POLY_API_SECRET || "";
const API_PASSPHRASE = process.env.POLY_API_PASSPHRASE || "";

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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { slug, shares, maxPrice, side } = body as {
      slug: string;
      shares: number;
      maxPrice?: number;
      side: "UP" | "DOWN";
    };

    if (!PRIVATE_KEY || !FUNDER) {
      return NextResponse.json(
        { error: "Server not configured for trading" },
        { status: 400 }
      );
    }
    if (!side || (side !== "UP" && side !== "DOWN")) {
      return NextResponse.json({ error: "Invalid side" }, { status: 400 });
    }
    if (!slug || !shares || shares <= 0) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const signer = new Wallet(PRIVATE_KEY);
    let clob: ClobClient;
    if (API_KEY && API_SECRET && API_PASSPHRASE) {
      clob = new ClobClient(
        HOST,
        CHAIN_ID,
        signer,
        { key: API_KEY, secret: API_SECRET, passphrase: API_PASSPHRASE },
        1,
        FUNDER
      );
    } else {
      // Fallback: derive or create API key
      const base = new ClobClient(HOST, CHAIN_ID, signer, undefined, 1, FUNDER);
      const creds = await base.createOrDeriveApiKey();
      clob = new ClobClient(HOST, CHAIN_ID, signer, creds, 1, FUNDER);
    }

    const { tokenIds } = await resolveSlug(slug);
    const tokenId = side === "UP" ? tokenIds[0] : tokenIds[1];
    const book = await clob.getOrderBook(tokenId);
    const askStr = book?.asks?.[book.asks.length - 1]?.price;
    if (!askStr) {
      return NextResponse.json({ error: "Missing ask" }, { status: 400 });
    }
    const ask = parseFloat(askStr);
    if (typeof maxPrice === "number" && ask > maxPrice) {
      return NextResponse.json(
        { error: "Ask exceeds price cap" },
        { status: 412 }
      );
    }

    await clob.createAndPostOrder(
      { tokenID: tokenId, price: ask, side: Side.BUY, size: shares },
      undefined,
      OrderType.GTC
    );

    return NextResponse.json({ ok: true, side, price: ask }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "error" }, { status: 500 });
  }
}
