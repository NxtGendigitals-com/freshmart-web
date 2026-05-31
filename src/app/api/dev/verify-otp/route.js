import { NextResponse } from 'next/server';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';

export async function POST(req) {
  const { phone, otp } = await req.json();

  if (!phone || !otp) {
    return NextResponse.json({ success: false, message: 'Phone and OTP required' }, { status: 400 });
  }

  try {
    const backendRes = await fetch(`${API_BASE}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, otp }),
    });

    // Forward the backend response verbatim (includes tokens + user on success).
    const data = await backendRes.json();
    return NextResponse.json(data, { status: backendRes.status });
  } catch (err) {
    console.error('[DEV] verify-otp proxy error:', err.message);
    return NextResponse.json({ success: false, message: 'Backend unavailable' }, { status: 502 });
  }
}
