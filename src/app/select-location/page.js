'use client';

import { useRouter } from 'next/navigation';
import MapPicker from '@/components/MapPicker';
import { useAppDispatch } from '@/redux/hooks';
import { setLocation } from '@/redux/slices/locationSlice';
import { checkServiceability } from '@/lib/users';

export default function SelectLocationPage() {
  const router   = useRouter();
  const dispatch = useAppDispatch();

  async function handleConfirm({ lat, lng, fullAddress, shortAddress }) {
    let serviceable = true;
    try {
      const res = await checkServiceability(lat, lng);
      serviceable = res?.serviceable !== false;
    } catch {}

    dispatch(setLocation({
      coords:  { lat, lng },
      address: { label: shortAddress || fullAddress.split(',')[0], line1: fullAddress },
      serviceable,
      activeAddressId: null, // ad-hoc pin, not a saved address — clear any stale active id
    }));
    router.back();
  }

  return <MapPicker onConfirm={handleConfirm} confirmLabel="Confirm Location" />;
}
