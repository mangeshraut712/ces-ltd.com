import { NextResponse } from 'next/server';

// This prototype has no authentication provider. Never collect or persist credentials.
export async function POST() {
  return NextResponse.json({ error: 'Authentication is unavailable in this prototype.' }, { status: 503 });
}

export async function GET() {
  return NextResponse.json({ error: 'Authentication is required.' }, { status: 401 });
}
