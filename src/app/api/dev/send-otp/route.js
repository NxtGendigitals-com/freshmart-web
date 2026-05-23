import { NextResponse } from 'next/server';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';

export async function POST(req) {
  const { phone } = await req.json();

  if (!phone) {
    return NextResponse.json({ success: false, message: 'Phone required' }, { status: 400 });
  }

  try {
    const backendRes = await fetch(`${API_BASE}/api/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone }),
    });

    const data = await backendRes.json();

    if (!backendRes.ok) {
      return NextResponse.json({ success: false, message: data.message || 'Failed to send OTP' }, { status: backendRes.status });
    }

    // Backend returns devOtp in dev mode (no SMS token) — print it to the terminal
    if (data.data?.devOtp) {
      console.log('\n' + '='.repeat(50));
      console.log(`  [DEV OTP]  Phone : ${phone}`);
      console.log(`  [DEV OTP]  Code  : ${data.data.devOtp}`);
      console.log('='.repeat(50) + '\n');
    }

    return NextResponse.json({ success: true, message: 'OTP sent' });
  } catch (err) {
    console.error('[DEV] send-otp proxy error:', err.message);
    return NextResponse.json({ success: false, message: 'Backend unavailable' }, { status: 502 });
  }
}
