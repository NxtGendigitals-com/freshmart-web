import { NextResponse } from 'next/server';

const KEY = process.env.GOOGLE_MAPS_KEY ?? '';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const input = searchParams.get('input');
  if (!input) return NextResponse.json({ predictions: [] });

  const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(input)}&key=${KEY}&components=country:in&language=en`;
  const res  = await fetch(url);
  const data = await res.json();
  return NextResponse.json(data);
}
