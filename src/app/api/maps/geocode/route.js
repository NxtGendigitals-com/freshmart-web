import { NextResponse } from 'next/server';

const KEY = process.env.GOOGLE_MAPS_KEY ?? '';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');
  if (!lat || !lng) return NextResponse.json({ error: 'lat and lng required' }, { status: 400 });

  const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${KEY}&language=en`;
  const res  = await fetch(url);
  const data = await res.json();
  return NextResponse.json(data);
}
