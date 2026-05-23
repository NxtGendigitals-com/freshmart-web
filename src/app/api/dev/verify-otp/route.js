import { NextResponse } from 'next/server';
import { otpStore } from '../send-otp/route';

export async function POST(req) {
  const { phone, otp } = await req.json();

  if (!phone || !otp) {
    return NextResponse.json({ success: false, message: 'Phone and OTP required' }, { status: 400 });
  }

  const entry = otpStore.get(phone);

  if (!entry) {
    return NextResponse.json({ success: false, message: 'OTP not found — request a new one' }, { status: 400 });
  }

  if (Date.now() > entry.expiresAt) {
    otpStore.delete(phone);
    return NextResponse.json({ success: false, message: 'OTP has expired' }, { status: 400 });
  }

  if (entry.otp !== otp) {
    return NextResponse.json({ success: false, message: 'Incorrect OTP' }, { status: 400 });
  }

  otpStore.delete(phone);
  return NextResponse.json({ success: true, message: 'OTP verified' });
}
