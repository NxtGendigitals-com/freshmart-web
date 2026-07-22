'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Briefcase, CheckCircle2, Edit3, Home, MapPin, Plus, Trash2 } from 'lucide-react';
import Shell, { PageHeader } from '@/components/Shell';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setLocation } from '@/redux/slices/locationSlice';
import { deleteAddress, getAddresses } from '@/lib/users';

function iconFor(label) {
  const l = (label || '').toLowerCase();
  if (l.includes('home')) return Home;
  if (l.includes('office') || l.includes('work')) return Briefcase;
  return MapPin;
}

export default function AddressesPage() {
  const dispatch         = useAppDispatch();
  const activeAddressId  = useAppSelector((s) => s.location.activeAddressId);
  const [list, setList]  = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const data = await getAddresses();
      setList(Array.isArray(data) ? data : (data?.addresses || []));
    } catch { setList([]); }
    finally { setLoading(false); }
  }

  // Selecting a saved address updates the ONE location object — coords (delivery),
  // the shown address label, and the active id — so the top-bar address and the
  // checkout delivery target always agree. Mirrors the app's updateLocationManually.
  function selectAddress(a) {
    const id = a._id || a.id;
    dispatch(setLocation({
      coords:  (a.lat != null && a.lng != null) ? { lat: a.lat, lng: a.lng } : undefined,
      address: { label: a.label || 'Address', line1: a.fullAddress || [a.line1, a.city, a.pin].filter(Boolean).join(', ') },
      activeAddressId: id,
    }));
  }

  async function onDelete(id) {
    setList((c) => c.filter((a) => (a._id || a.id) !== id));
    try { await deleteAddress(id); } catch { load(); }
  }

  useEffect(() => { load(); }, []);

  return (
    <Shell>
      <main className="max-w-[1000px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
        <PageHeader
          eyebrow="Delivery"
          title="Saved addresses"
          sub="Select an address as active — it will be used at checkout."
          right={
            <Link href="/saved-addresses/new" className="btn-shadow h-[46px] px-5 bg-primary text-white! rounded-[12px] font-extrabold inline-flex items-center gap-2"><Plus size={16} /> Add new</Link>
          }
        />
        {loading ? (
          <p className="text-[13.5px] text-ink-3">Loading addresses…</p>
        ) : list.length === 0 ? (
          <div className="bg-white border border-line rounded-[24px] p-12 text-center">
            <MapPin size={40} className="text-ink-4 mx-auto mb-3" strokeWidth={1.5} />
            <p className="font-serif font-semibold text-[20px]">No saved addresses yet</p>
            <p className="text-[13.5px] text-ink-3 mt-1.5">Add a delivery address to use it at checkout.</p>
            <Link href="/saved-addresses/new" className="btn-shadow inline-flex items-center gap-2 mt-5 h-[46px] px-5 bg-primary text-white! rounded-[12px] font-extrabold"><Plus size={16} /> Add an address</Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {list.map((a) => {
              const Ic     = iconFor(a.label);
              const id     = a._id || a.id;
              const active = activeAddressId === id;
              return (
                <div
                  key={id}
                  className={`bg-white border rounded-[20px] p-5 transition-all ${active ? 'border-primary ring-1 ring-primary bg-tint' : 'border-line'}`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-11 h-11 rounded-xl grid place-items-center shrink-0 ${active ? 'bg-primary text-white' : 'bg-tint text-primary'}`}>
                      {active ? <CheckCircle2 size={18} /> : <Ic size={18} />}
                    </span>
                    <div className="flex-1 flex items-center gap-2 min-w-0">
                      <span className="font-bold text-[15px]">{a.label || 'Address'}</span>
                      {active && <span className="text-[10px] font-extrabold bg-primary text-white px-1.5 py-0.5 rounded shrink-0">ACTIVE</span>}
                    </div>
                    <Link href={`/saved-addresses/new?editId=${id}`} className="w-9 h-9 rounded-lg grid place-items-center text-ink-3 hover:text-primary hover:bg-line-2"><Edit3 size={15} /></Link>
                    <button onClick={() => onDelete(id)} className="w-9 h-9 rounded-lg grid place-items-center text-ink-3 hover:text-accent hover:bg-line-2"><Trash2 size={15} /></button>
                  </div>
                  <p className="text-[13.5px] text-ink-2 mt-3 line-clamp-2">
                    {a.fullAddress || [a.line1, a.city, a.pin].filter(Boolean).join(', ')}
                  </p>
                  {!active && (
                    <div className="mt-3 flex justify-end">
                      <button
                        onClick={() => selectAddress(a)}
                        className="text-[12px] font-extrabold text-primary bg-tint border border-tint2 px-3 py-1.5 rounded-lg hover:bg-tint2 transition-colors"
                      >
                        Set as active
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </Shell>
  );
}
