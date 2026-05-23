import { NextResponse } from 'next/server';

const KEY = process.env.GOOGLE_MAPS_KEY ?? '';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const placeId = searchParams.get('place_id');
  if (!placeId) return NextResponse.json({ error: 'place_id required' }, { status: 400 });

  const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=geometry&key=${KEY}`;
  const res  = await fetch(url);
  const data = await res.json();
  return NextResponse.json(data);
}
