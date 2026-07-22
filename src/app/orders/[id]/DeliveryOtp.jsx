'use client';

import { useEffect, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { api } from '@/lib/api';
import { getSocket } from '@/lib/socket';

/**
 * Delivery OTP for the handoff. Fetched client-side (needs the user's auth) and
 * kept live over the `order:delivery-otp` socket. Renders nothing until an OTP
 * exists for this order.
 */
export default function DeliveryOtp({ orderId }) {
  const [otp, setOtp] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api.get('/api/delivery/customer/active-otps')
      .then((d) => { if (!cancelled) setOtp(d?.otps?.[orderId]?.deliveryOtp ?? null); })
      .catch(() => {});

    const socket = getSocket();
    const onOtp = ({ otp: o } = {}) => { if (o) setOtp(o); };
    socket.on('order:delivery-otp', onOtp);
    return () => { cancelled = true; socket.off('order:delivery-otp', onOtp); };
  }, [orderId]);

  if (!otp) return null;

  return (
    <div className="bg-primary-d text-white rounded-[24px] p-6 bg-hero-gradient">
      <div className="text-[11.5px] tracking-widest uppercase font-extrabold opacity-70 flex items-center gap-1.5"><KeyRound size={13} /> Delivery OTP</div>
      <div className="font-serif font-bold text-[36px] tracking-[0.15em] mt-1">{otp}</div>
      <p className="text-[12.5px] opacity-85 mt-1">Share this with the rider to confirm delivery.</p>
    </div>
  );
}
