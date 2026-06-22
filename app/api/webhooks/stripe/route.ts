import { NextResponse } from 'next/server'

// Stub — wired in now so the endpoint exists when Stripe is activated
export async function POST() {
  // TODO: verify Stripe signature, handle subscription events
  return NextResponse.json({ received: true }, { status: 200 })
}