'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, Home, MapPin, Wallet, X } from 'lucide-react';
import Shell, { PageHeader } from '@/components/Shell';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { clearCart, lineQty, selectCartItems, selectCartSubtotal } from '@/redux/slices/cartSlice';
import { setActiveAddressId } from '@/redux/slices/locationSlice';
import { getAddresses } from '@/lib/users';
import { cancelOrder, checkStock, confirmCod, createPaymentOrder, placeOrder as apiPlaceOrder, validateCoupon } from '@/lib/orders';
import { useActiveOrder } from '@/lib/activeOrderContext';
import { deriveStatus, statusLabel } from '@/lib/orderStatus';

// UPI/PhonePe is built end-to-end but gated: it only appears when the flag is on
// AND the backend gateway has PhonePe keys configured. Off by default → COD only.
const UPI_ENABLED = process.env.NEXT_PUBLIC_PAYMENTS_UPI_ENABLED === 'true';

// Payment ids must match the backend enum: 'upi' | 'cod'. (Card is not yet
// supported server-side, so it is intentionally not offered here.)
const PAYMENTS = [
  UPI_ENABLED && { id: 'upi', label: 'PhonePe / UPI', sub: 'Pay via UPI app', ic: <Wallet size={18} /> },
  { id: 'cod', label: 'Cash on delivery', sub: 'Pay the rider in cash', ic: <Home size={18} /> },
].filter(Boolean);

// Derived statuses that mean a rider is on board → the order is really placed.
const SUCCESS_STATUSES = new Set(['rider_assigned', 'on_the_way', 'partially_delivered', 'delivered']);

export default function CheckoutPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const subtotal = useAppSelector(selectCartSubtotal);
  const activeAddressId = useAppSelector((s) => s.location.activeAddressId);
  const { activeOrder, cancelDeadline, refresh: refreshActiveOrder } = useActiveOrder();

  const [addresses, setAddresses] = useState([]);
  const [pay,  setPay]  = useState(UPI_ENABLED ? 'upi' : 'cod');
  const [promo, setPromo] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  // Post-placement flow (mirrors the app): the order isn't "done" until a vendor
  // accepts AND a rider is assigned. `flow` drives the live finding screens.
  const [flow, setFlow] = useState('form'); // form | placing | finding | error
  const [placedId, setPlacedId] = useState(null);
  const seenActiveRef = useRef(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await getAddresses();
        const list = Array.isArray(data) ? data : (data?.addresses || []);
        setAddresses(list);
        if (!activeAddressId && list.length > 0) {
          dispatch(setActiveAddressId(list[0]._id || list[0].id));
        }
      } catch {
        setAddresses([]);
      }
    })();
  }, []);

  const activeAddr = addresses.find((a) => (a._id || a.id) === activeAddressId) ?? addresses[0] ?? null;

  const delivery = subtotal >= 399 ? 0 : 29;
  const total = Math.max(0, subtotal + delivery - discount);

  async function applyCoupon() {
    setCouponMsg('');
    if (!promo) return;
    try {
      const res = await validateCoupon(promo, subtotal);
      const d = res?.discountAmount ?? res?.discount ?? res?.amount ?? 0;
      setDiscount(d);
      setCouponMsg(d > 0 ? `Applied — saving ₹${d}` : 'Coupon accepted');
    } catch (e) { setDiscount(0); setCouponMsg(e.message || 'Invalid code'); }
  }

  async function placeOrder() {
    if (items.length === 0) { setErr('Your cart is empty'); return; }
    if (!activeAddr) { setErr('Please select a delivery address'); return; }
    if (activeAddr.lat == null || activeAddr.lng == null) {
      setErr('This address has no map location. Please edit it and set a pin on the map.');
      return;
    }
    setBusy(true); setErr(''); setFlow('placing');
    try {
      // Backend contract: items use `quantity`, and a full deliveryAddress
      // object with coordinates is required (it never resolves an addressId).
      // `quantity` is the chosen weight in kg (the weight multiplier), exactly
      // like the mobile app — NOT the integer line count. Sending `1` for a
      // 250 g pick made the backend ask vendors for 1 kg of stock, so no vendor
      // could cover the order ("no vendor available"). `lineQty` resolves to
      // `weight.multiplier`, falling back to the legacy integer qty.
      const cartItems = items.map((i) => ({ productId: i.productId, quantity: lineQty(i) }));
      const deliveryAddress = {
        lat: activeAddr.lat,
        lng: activeAddr.lng,
        fullAddress: activeAddr.fullAddress || [activeAddr.line1, activeAddr.city, activeAddr.pin].filter(Boolean).join(', '),
        label: activeAddr.label || undefined,
      };
      // Pre-check serviceability so we fail before opening a payment.
      let stockRes;
      try { stockRes = await checkStock(cartItems, deliveryAddress); }
      catch (e) { throw new Error(e.message || 'Some items are out of stock'); }
      if (stockRes && stockRes.serviceable === false) {
        throw new Error(stockRes.reason || 'Not serviceable in your area');
      }

      const order = await apiPlaceOrder({
        deliveryAddress,
        paymentMethod: pay,
        couponCode: promo || undefined,
        items: cartItems,
      });
      // The backend returns the canonical id and total. Use them — never a
      // client-side estimate — so the charged amount matches the placed order.
      const orderId = order?.orderId || order?._id;
      if (!orderId) throw new Error('Could not create the order. Please try again.');
      const serverTotal = order?.totalAmount ?? total;

      if (pay === 'cod') {
        // COD confirm triggers backend vendor routing. Enter the live finding
        // flow — success only after a rider is assigned (never optimistic).
        setPlacedId(orderId);
        seenActiveRef.current = false;
        setFlow('finding');
        await confirmCod(orderId).catch(() => {});
        dispatch(clearCart());
        refreshActiveOrder();
        return;
      }

      // UPI: hand off to PhonePe. redirectUrl brings the user back to our
      // status page; callbackUrl is the gateway's server-to-server webhook.
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const payRes = await createPaymentOrder({
        orderId,
        amount: serverTotal,
        redirectUrl: `${origin}/payment/status?orderId=${orderId}&total=${serverTotal}`,
        // Route the payment webhook through our own origin (Next proxies it to
        // the backend), so the backend address isn't exposed to the client.
        callbackUrl: `${origin}/api/payments/callback`,
      });
      dispatch(clearCart());
      const payUrl = payRes?.paymentUrl || payRes?.redirectUrl;
      if (payUrl) { window.location.href = payUrl; return; }
      // No hosted page returned — fall back to polling by transaction id.
      const txnId = payRes?.merchantTransactionId || payRes?.txnId;
      router.push(`/payment/status?txnId=${txnId}&orderId=${orderId}&total=${serverTotal}`);
    } catch (e) {
      setErr(e.message);
      setFlow('form');
    } finally { setBusy(false); }
  }

  // Drive the finding flow off the global active-order engine: advance to the
  // success page only once a rider is assigned; if the order object disappears
  // after we'd seen it, it ended without success (the global popup explains why).
  useEffect(() => {
    if (flow !== 'finding' || !placedId) return;
    const mine = activeOrder && activeOrder._id === placedId ? activeOrder : null;
    if (mine) {
      seenActiveRef.current = true;
      if (SUCCESS_STATUSES.has(deriveStatus(mine))) {
        const t = mine.totalAmount ?? '';
        router.push(`/order-success?orderId=${placedId}${t ? `&total=${t}` : ''}`);
      }
      return;
    }
    if (seenActiveRef.current) { setFlow('form'); router.push('/'); }
  }, [flow, placedId, activeOrder, router]);

  // Safety net so the finding screen never hangs forever if no event arrives.
  useEffect(() => {
    if (flow !== 'finding') return;
    const t = setTimeout(() => setFlow('error'), 120000);
    return () => clearTimeout(t);
  }, [flow]);

  async function cancelWhileFinding() {
    if (!placedId) return;
    try { await cancelOrder(placedId, 'customer_cancelled'); } catch {}
    refreshActiveOrder();
    setFlow('form');
    router.push('/');
  }

  /* ── Live finding / placing screen ── */
  if (flow === 'placing' || flow === 'finding') {
    const mine = activeOrder && activeOrder._id === placedId ? activeOrder : null;
    const derived = mine ? deriveStatus(mine) : 'finding_vendor';
    const label = flow === 'placing' ? 'Placing your order…' : statusLabel(derived);
    // Cancel is allowed during the finding phase; the backend enforces the
    // exact window, so we don't recompute time-left during render.
    const canCancel = flow === 'finding' && Boolean(cancelDeadline);
    return (
      <Shell>
        <main className="max-w-[560px] mx-auto px-4 sm:px-8 py-20 text-center">
          <span className="w-16 h-16 rounded-full border-4 border-tint border-t-primary animate-spin mx-auto mb-6 block" />
          <h1 className="font-serif font-semibold text-[30px] tracking-tight">{label}</h1>
          <p className="text-ink-3 mt-2">
            {derived === 'finding_rider'
              ? 'A store confirmed your order — finding a delivery partner now.'
              : 'Sending your order to the nearest store. This usually takes a few seconds.'}
          </p>
          {placedId && <p className="text-[12.5px] text-ink-4 mt-4 font-mono">Order #{placedId.slice(-6).toUpperCase()}</p>}
          {canCancel && (
            <button onClick={cancelWhileFinding} className="mt-8 h-12 px-6 rounded-[13px] border-[1.5px] border-line bg-white text-accent font-extrabold text-[13px] inline-flex items-center justify-center gap-2 mx-auto">
              <X size={15} /> Cancel order
            </button>
          )}
        </main>
      </Shell>
    );
  }

  /* ── Connection/error fallback ── */
  if (flow === 'error') {
    return (
      <Shell>
        <main className="max-w-[560px] mx-auto px-4 sm:px-8 py-20 text-center">
          <h1 className="font-serif font-semibold text-[30px] tracking-tight">We lost connection</h1>
          <p className="text-ink-3 mt-2">Your order may still be placed. Check your orders for the latest status.</p>
          <div className="mt-8 flex gap-3 justify-center">
            <Link href="/orders" className="btn-shadow h-[52px] px-6 rounded-[13px] bg-primary text-white! font-extrabold inline-flex items-center justify-center">View my orders</Link>
            <Link href="/" className="h-[52px] px-6 rounded-[13px] border-[1.5px] border-line bg-white font-bold inline-flex items-center justify-center">Home</Link>
          </div>
        </main>
      </Shell>
    );
  }

  return (
    <Shell>
      <main className="max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
        <PageHeader eyebrow="Checkout" title="Almost there." sub="Confirm where, when, and how — your fridge does the rest." />

        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
          <div className="space-y-5">
            {/* ADDRESS */}
            <Section title="Delivery address" right={<Link href="/saved-addresses" className="text-[13px] font-bold text-primary">Change</Link>}>
              {!activeAddr ? (
                <p className="text-[13px] text-ink-3">No saved addresses yet. <Link href="/saved-addresses/new" className="text-primary font-bold">Add one →</Link></p>
              ) : (
                <div className="flex items-start gap-3 p-4 rounded-[14px] border border-primary bg-tint">
                  <span className="w-9 h-9 rounded-xl bg-primary grid place-items-center shrink-0 mt-0.5">
                    <MapPin size={15} className="text-white" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[14px] text-ink">{activeAddr.label || 'Address'}</p>
                    <p className="text-[13px] text-ink-2 mt-0.5 line-clamp-2">
                      {activeAddr.fullAddress || [activeAddr.line1, activeAddr.city, activeAddr.pin].filter(Boolean).join(', ')}
                    </p>
                  </div>
                </div>
              )}
            </Section>

            {/* PROMO */}
            <Section title="Have a promo code?">
              <div className="flex gap-2.5">
                <input value={promo} onChange={(e) => setPromo(e.target.value)} placeholder="e.g. FRESH150" className="flex-1 h-12 px-4 rounded-[12px] border-[1.5px] border-line bg-white text-[14px] outline-none focus:border-primary" />
                <button onClick={applyCoupon} className="h-12 px-5 rounded-[12px] bg-primary text-white! font-extrabold text-[13px]">Apply</button>
              </div>
              {couponMsg && <p className={`text-[12.5px] mt-2 ${discount > 0 ? 'text-primary' : 'text-accent'}`}>{couponMsg}</p>}
            </Section>

            {/* PAYMENT */}
            <Section title="Payment method">
              <div className="space-y-2.5">
                {PAYMENTS.map((p) => (
                  <button key={p.id} onClick={() => setPay(p.id)} className={`w-full text-left p-4 rounded-[14px] border-[1.5px] flex items-center gap-3 transition-all ${pay === p.id ? 'border-primary bg-tint' : 'border-line bg-white hover:border-ink-4'}`}>
                    <span className="w-10 h-10 rounded-xl bg-white border border-line grid place-items-center text-primary">{p.ic}</span>
                    <div className="flex-1">
                      <div className="font-bold text-[14px]">{p.label}</div>
                      <div className="text-[12.5px] text-ink-3">{p.sub}</div>
                    </div>
                    <span className={`w-5 h-5 rounded-full border-2 grid place-items-center ${pay === p.id ? 'border-primary bg-primary' : 'border-line'}`}>
                      {pay === p.id && <Check size={12} className="text-white" strokeWidth={3} />}
                    </span>
                  </button>
                ))}
              </div>
            </Section>
          </div>

          {/* SUMMARY */}
          <aside className="bg-white border border-line rounded-[24px] p-6 h-fit sticky top-24">
            <h3 className="font-serif font-semibold text-[22px] mb-3">Order summary</h3>
            <div className="divide-y divide-line">
              {items.map((i) => (
                <div key={i.productId} className="py-2.5 flex items-center justify-between text-[13.5px]">
                  <span className="truncate pr-3">{i.em} {i.name} <span className="text-ink-3">× {i.qty}</span></span>
                  <span className="font-semibold">₹{i.qty * i.price}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-line mt-3 pt-3 space-y-2 text-[14px]">
              <Row k="Subtotal" v={`₹${subtotal}`} />
              <Row k="Delivery" v={delivery === 0 ? <span className="text-primary font-bold">FREE</span> : `₹${delivery}`} />
              {discount > 0 && <Row k={`Coupon ${promo}`} v={<span className="text-primary font-bold">−₹{discount}</span>} />}
              <div className="border-t border-line pt-3 flex justify-between">
                <span className="font-bold">Total</span>
                <span className="font-serif font-bold text-[24px]">₹{total}</span>
              </div>
            </div>
            {err && <p className="text-red-600 text-[12.5px] mt-3">{err}</p>}
            <button onClick={placeOrder} disabled={busy} className="btn-shadow mt-5 h-[54px] w-full rounded-[13px] bg-primary text-white! font-extrabold flex items-center justify-center gap-2.5 disabled:opacity-60">
              {busy ? 'Placing order…' : <>Place order · ₹{total} <ArrowRight size={16} strokeWidth={2.6} /></>}
            </button>
            <p className="text-[11.5px] text-ink-4 leading-[1.5] mt-3 text-center">By placing this order you agree to Khetan Mart's <Link href="/terms" className="underline">Terms</Link>.</p>
          </aside>
        </div>
      </main>
    </Shell>
  );
}

function Section({ title, right, children }) {
  return (
    <div className="bg-white border border-line rounded-[24px] p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif font-semibold text-[20px]">{title}</h3>
        {right}
      </div>
      {children}
    </div>
  );
}
function Row({ k, v }) { return <div className="flex justify-between"><span className="text-ink-3">{k}</span><span className="font-semibold">{v}</span></div>; }
