'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Briefcase, CheckCircle, Home, MapPin, Navigation } from 'lucide-react';
import MapPicker from '@/components/MapPicker';
import { api } from '@/lib/api';
import { getAddresses, updateAddress, checkServiceability } from '@/lib/users';
import { friendlyMessage } from '@/lib/friendlyError';

const LABELS = [
  { id: 'Home',  Icon: Home },
  { id: 'Work',  Icon: Briefcase },
  { id: 'Other', Icon: MapPin },
];

/* ─── Step 1: Map ─────────────────────────────────────────────────────────── */
function MapStep({ onNext }) {
  return <MapPicker onConfirm={onNext} confirmLabel="Continue to details →" />;
}

/* ─── Checking overlay ────────────────────────────────────────────────────── */
function CheckingOverlay() {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-7">
      <div className="bg-white rounded-3xl px-8 py-10 w-full max-w-sm flex flex-col items-center gap-4">
        <div className="relative w-24 h-24 flex items-center justify-center mb-2">
          <div className="absolute inset-0 rounded-full border-2 border-primary/10 animate-pulse" />
          <div className="absolute w-[72px] h-[72px] rounded-full border-[2.5px] border-t-primary/60 border-primary/20 animate-spin" />
          <div className="w-[52px] h-[52px] rounded-full bg-primary flex items-center justify-center">
            <MapPin size={24} className="text-white" strokeWidth={2.2} />
          </div>
        </div>
        <p className="font-extrabold text-[18px] text-ink text-center">Checking service in your area</p>
        <p className="text-[13.5px] text-ink-3 text-center">Searching for nearby vendors…</p>
      </div>
    </div>
  );
}

const IS_TEST_MODE = process.env.NEXT_PUBLIC_TEST_MODE === 'true';

/* ─── Not serviceable overlay ─────────────────────────────────────────────── */
function NotServiceableOverlay({ onChangeAddress, onSkip }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-7">
      <div className="bg-white rounded-3xl px-8 py-10 w-full max-w-sm flex flex-col items-center gap-4">
        <div className="w-[72px] h-[72px] rounded-full bg-red-600 flex items-center justify-center mb-2">
          <MapPin size={28} className="text-white" strokeWidth={2} />
        </div>
        <p className="font-extrabold text-[20px] text-ink text-center">Service Not Available</p>
        <p className="text-[13.5px] text-ink-3 text-center leading-[1.6]">
          We're not delivering in this area right now. Try a different address.
        </p>
        <button
          onClick={onChangeAddress}
          className="w-full h-[52px] rounded-[14px] bg-primary text-white font-extrabold text-[15px] flex items-center justify-center gap-2 mt-2 hover:bg-[#154d18] transition-colors"
        >
          <MapPin size={16} strokeWidth={2.2} /> Change Address
        </button>
        {IS_TEST_MODE && (
          <button
            onClick={onSkip}
            className="w-full py-2.5 rounded-xl border border-dashed border-yellow-400 bg-yellow-50 text-yellow-700 text-[12px] font-semibold hover:bg-yellow-100 transition-colors"
          >
            ⚙ TEST MODE — Skip this popup
          </button>
        )}
      </div>
    </div>
  );
}

/* ─── Step 2: Details form ────────────────────────────────────────────────── */
function DetailsStep({ location, onBack, onSave, isEdit }) {
  const { shortAddress, fullAddress, parsedAddr = {} } = location;

  const [label,    setLabel]    = useState(location.prefill?.label    ?? 'Home');
  const [flat,     setFlat]     = useState(location.prefill?.flat     ?? '');
  const [floor,    setFloor]    = useState(location.prefill?.floor    ?? '');
  const [street,   setStreet]   = useState(location.prefill?.street   ?? parsedAddr.street   ?? '');
  const [landmark, setLandmark] = useState(location.prefill?.landmark ?? '');
  const [city,     setCity]     = useState(location.prefill?.city     ?? parsedAddr.city     ?? '');
  const [state,    setState]    = useState(location.prefill?.state    ?? parsedAddr.state    ?? '');
  const [zip,      setZip]      = useState(location.prefill?.zip      ?? parsedAddr.zip      ?? '');
  const [saving,   setSaving]   = useState(false);
  const [err,      setErr]      = useState('');

  async function handleSave() {
    if (!flat.trim()) { setErr('Flat / House no. is required'); return; }
    setSaving(true); setErr('');
    try {
      const parts = [flat, floor, street, landmark, city, state, zip].filter(Boolean);
      const builtAddress = parts.join(', ') || fullAddress;
      await onSave({
        label,
        lat:         location.lat,
        lng:         location.lng,
        fullAddress: builtAddress,
        flat: flat.trim(), floor: floor.trim(), landmark: landmark.trim(),
        street: street.trim(), city: city.trim(), state: state.trim(), zip: zip.trim(),
      });
    } catch (e) {
      setErr(friendlyMessage(e, 'Could not save the address. Please try again.'));
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-bg overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-line flex items-center gap-3 px-4 h-[60px]">
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-xl border border-line bg-white grid place-items-center hover:bg-line-2 transition-colors"
        >
          <ArrowLeft size={18} strokeWidth={2.2} />
        </button>
        <h1 className="font-serif font-semibold text-[18px]">
          {isEdit ? 'Edit address' : 'Address details'}
        </h1>
      </div>

      <div className="max-w-[560px] mx-auto px-4 py-6 space-y-5">

        {/* Pin summary */}
        <div className="bg-white border border-line rounded-2xl p-4 flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-tint flex items-center justify-center shrink-0 mt-0.5">
            <Navigation size={15} className="text-primary" strokeWidth={2.2} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-[14px] text-ink">{shortAddress || label}</p>
            <p className="text-[12px] text-ink-3 mt-0.5 line-clamp-2">{fullAddress}</p>
          </div>
          {!isEdit && (
            <button onClick={onBack} className="text-[11.5px] font-bold text-primary hover:underline shrink-0 mt-1">
              Change
            </button>
          )}
        </div>

        {/* Save as label */}
        <div>
          <p className="text-[11px] font-extrabold tracking-widest uppercase text-ink-3 mb-2">Save as</p>
          <div className="flex gap-2">
            {LABELS.map(({ id, Icon }) => (
              <button
                key={id}
                onClick={() => setLabel(id)}
                className={`flex items-center gap-1.5 px-4 h-9 rounded-full border font-bold text-[13px] transition-colors ${
                  label === id ? 'bg-primary border-primary text-white' : 'border-line bg-white text-ink-3 hover:border-ink-3'
                }`}
              >
                <Icon size={13} strokeWidth={2.2} />
                {id}
              </button>
            ))}
          </div>
        </div>

        {/* Your door */}
        <div className="bg-white border border-line rounded-2xl overflow-hidden divide-y divide-line">
          <div className="px-4 pt-3 pb-1.5 text-[10.5px] font-extrabold tracking-widest uppercase text-ink-3">Your door</div>
          <Field label="Flat / House no. *"><input value={flat} onChange={e => setFlat(e.target.value)} placeholder="e.g. Flat 304, Tower B" className="flex-1 outline-none bg-transparent text-[14.5px]" /></Field>
          <Field label="Floor (optional)"><input value={floor} onChange={e => setFloor(e.target.value)} placeholder="e.g. 3rd floor" className="flex-1 outline-none bg-transparent text-[14.5px]" /></Field>
          <Field label="Landmark (optional)"><input value={landmark} onChange={e => setLandmark(e.target.value)} placeholder="e.g. Near the bus stop" className="flex-1 outline-none bg-transparent text-[14.5px]" /></Field>
        </div>

        {/* Location details */}
        <div className="bg-white border border-line rounded-2xl overflow-hidden divide-y divide-line">
          <div className="px-4 pt-3 pb-1.5 text-[10.5px] font-extrabold tracking-widest uppercase text-ink-3">
            Location details <span className="font-normal normal-case text-ink-4">· auto-filled, edit if needed</span>
          </div>
          <Field label="Street / Area"><input value={street} onChange={e => setStreet(e.target.value)} placeholder="e.g. MG Road" className="flex-1 outline-none bg-transparent text-[14.5px]" /></Field>
          <div className="grid grid-cols-2 divide-x divide-line">
            <Field label="City"><input value={city} onChange={e => setCity(e.target.value)} placeholder="e.g. Noida" className="flex-1 outline-none bg-transparent text-[14.5px] w-full" /></Field>
            <Field label="State"><input value={state} onChange={e => setState(e.target.value)} placeholder="e.g. UP" className="flex-1 outline-none bg-transparent text-[14.5px] w-full" /></Field>
          </div>
          <Field label="PIN code"><input value={zip} onChange={e => setZip(e.target.value)} placeholder="e.g. 201301" maxLength={6} inputMode="numeric" className="flex-1 outline-none bg-transparent text-[14.5px]" /></Field>
        </div>

        {err && <p className="text-red-600 text-[13px]">{err}</p>}

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full h-[52px] rounded-[14px] bg-primary text-white font-extrabold text-[15px] disabled:opacity-60 hover:bg-[#154d18] transition-colors flex items-center justify-center gap-2"
          style={{ boxShadow: 'inset 0 -2px 0 #0F3D13' }}
        >
          {saving ? 'Saving…' : <><CheckCircle size={17} strokeWidth={2.5} />{isEdit ? 'Save changes' : 'Save address'}</>}
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="px-4 py-3">
      <p className="text-[10.5px] font-bold text-ink-3 mb-1">{label}</p>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

/* ─── Page ────────────────────────────────────────────────────────────────── */
export default function NewAddressPage() {
  return (
    <Suspense fallback={null}>
      <NewAddressInner />
    </Suspense>
  );
}

function NewAddressInner() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const editId       = searchParams.get('editId');

  const [step, setStep]         = useState(editId ? 'form' : 'map');
  const [location, setLocation] = useState(null);
  const [loadingEdit, setLoadingEdit] = useState(!!editId);

  // Load existing address when in edit mode
  useEffect(() => {
    if (!editId) return;
    getAddresses().then((data) => {
      const list = Array.isArray(data) ? data : (data?.addresses ?? []);
      const addr = list.find(a => (a._id || a.id) === editId);
      if (addr) {
        setLocation({
          lat:          addr.lat ?? 0,
          lng:          addr.lng ?? 0,
          fullAddress:  addr.fullAddress ?? '',
          shortAddress: addr.label ?? '',
          parsedAddr:   {},
          prefill: {
            label:    addr.label,
            flat:     addr.flat,
            floor:    addr.floor,
            landmark: addr.landmark,
            street:   addr.street,
            city:     addr.city,
            state:    addr.state,
            zip:      addr.zip,
          },
        });
      }
      setLoadingEdit(false);
    }).catch(() => setLoadingEdit(false));
  }, [editId]);

  async function handleMapConfirm(data) {
    setLocation(data);
    setStep('checking');
    try {
      const res = await checkServiceability(data.lat, data.lng);
      if (res?.serviceable === false) {
        setStep('not_serviceable');
      } else {
        setStep('form');
      }
    } catch {
      setStep('form');
    }
  }

  async function handleSave(data) {
    if (editId) {
      await updateAddress(editId, data);
    } else {
      await api.post('/api/users/me/addresses', data);
    }
    router.push('/saved-addresses');
  }

  if (loadingEdit) {
    return (
      <div className="fixed inset-0 z-50 bg-bg flex items-center justify-center">
        <p className="text-ink-3 text-[14px]">Loading address…</p>
      </div>
    );
  }

  if (step === 'checking') return <CheckingOverlay />;

  if (step === 'not_serviceable') {
    return <NotServiceableOverlay onChangeAddress={() => setStep('map')} onSkip={() => setStep('form')} />;
  }

  if (step === 'map') {
    return <MapStep onNext={handleMapConfirm} />;
  }

  return (
    <DetailsStep
      location={location}
      onBack={editId ? () => router.push('/saved-addresses') : () => setStep('map')}
      onSave={handleSave}
      isEdit={!!editId}
    />
  );
}
