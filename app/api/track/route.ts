import { NextResponse } from 'next/server';

export async function POST() {
  // No-op analytics endpoint
  return NextResponse.json({ ok: true });
}
