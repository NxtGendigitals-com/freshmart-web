'use client';

import Link from 'next/link';
import { ArrowRight, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import Shell, { PageHeader } from '@/components/Shell';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { removeItem, updateQty, selectCartItems, selectCartSubtotal } from '@/redux/slices/cartSlice';
import { productImageFor } from '@/lib/categoryAssets';
import { rupees, useDeliveryFee } from '@/lib/deliveryFee';

export default function CartPage() {
  const items = useAppSelector(selectCartItems);
  const subtotal = useAppSelector(selectCartSubtotal);
  const dispatch = useAppDispatch();
  const delivery = useDeliveryFee(subtotal);
  const total = subtotal + (delivery ?? 0);

  return (
    <Shell>
      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
        <PageHeader eyebrow="Your basket" title={<>Ready when you are.</>} sub={items.length === 0 ? 'Your cart is empty — let’s fix that.' : `${items.length} item${items.length > 1 ? 's' : ''} · ₹${subtotal} subtotal`} />

        {items.length === 0 ? (
          <div className="bg-white border border-line rounded-[24px] p-16 text-center">
            <span className="w-20 h-20 rounded-full bg-tint text-primary grid place-items-center mx-auto mb-5"><ShoppingCart size={32} /></span>
            <h2 className="font-serif font-semibold text-[26px] mb-1.5">Cart is empty</h2>
            <p className="text-ink-3 mb-6">Browse the aisles and add what you need.</p>
            <Link href="/browse" className="btn-shadow inline-flex items-center gap-2.5 bg-primary text-white! px-6 h-[50px] rounded-[13px] font-extrabold">
              Start shopping <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1.5fr_1fr] gap-6">
            <div className="bg-white border border-line rounded-[24px] divide-y divide-line">
              {items.map((i) => {
                const img = productImageFor(i);
                return (
                <div key={i.productId} className="p-4 sm:p-5 grid grid-cols-[auto_1fr_auto] sm:flex sm:items-center gap-3 sm:gap-4">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden grid place-items-center shrink-0" style={{ backgroundColor: img.bg }}>
                    {img.isReal
                      ? <img src={img.src} alt={i.name || ''} loading="lazy" className="w-full h-full object-cover" />
                      : <img src={img.src} alt={i.category || ''} loading="lazy" className="w-3/5 h-auto object-contain" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-[14px] sm:text-[15px] truncate">{i.name}</h3>
                    <div className="text-[12px] sm:text-[12.5px] text-ink-3 mt-0.5">₹{i.price} each</div>
                    <div className="sm:hidden font-serif font-bold text-[15px] mt-1">₹{i.qty * i.price}</div>
                  </div>
                  <button onClick={() => dispatch(removeItem(i.productId))} className="sm:hidden self-start w-9 h-9 rounded-lg grid place-items-center text-ink-3 hover:text-accent hover:bg-line-2"><Trash2 size={16} /></button>
                  <div className="col-span-3 sm:col-span-1 flex items-center justify-between gap-3 sm:gap-4 sm:contents">
                    <div className="flex items-center border-[1.5px] border-line rounded-xl">
                      <button onClick={() => dispatch(updateQty({ productId: i.productId, qty: i.qty - 1 }))} className="w-9 h-9 grid place-items-center"><Minus size={14} /></button>
                      <span className="px-2.5 font-extrabold font-serif">{i.qty}</span>
                      <button onClick={() => dispatch(updateQty({ productId: i.productId, qty: i.qty + 1 }))} className="w-9 h-9 grid place-items-center"><Plus size={14} /></button>
                    </div>
                    <div className="hidden sm:block w-20 text-right font-serif font-bold text-[16px]">₹{i.qty * i.price}</div>
                    <button onClick={() => dispatch(removeItem(i.productId))} className="hidden sm:grid w-9 h-9 rounded-lg place-items-center text-ink-3 hover:text-accent hover:bg-line-2"><Trash2 size={16} /></button>
                  </div>
                </div>
                );
              })}
            </div>

            <aside className="bg-white border border-line rounded-[24px] p-6 h-fit sticky top-24">
              <h3 className="font-serif font-semibold text-[22px] mb-4">Order summary</h3>
              <div className="space-y-3 text-[14px]">
                <Row k="Subtotal" v={`₹${subtotal}`} />
                <Row k="Delivery" v={delivery === null ? '…' : delivery === 0 ? <span className="text-primary font-bold">FREE</span> : rupees(delivery)} />
                <div className="border-t border-line pt-3 flex justify-between">
                  <span className="font-bold">Total</span>
                  <span className="font-serif font-bold text-[24px]">{rupees(total)}</span>
                </div>
              </div>
              <Link href="/checkout" className="btn-shadow mt-5 h-[54px] w-full rounded-[13px] bg-primary text-white! font-extrabold flex items-center justify-center gap-2.5">
                Proceed to checkout <ArrowRight size={16} strokeWidth={2.6} />
              </Link>
              <Link href="/browse" className="block text-center text-primary font-bold text-[13.5px] mt-3">Continue shopping</Link>
            </aside>
          </div>
        )}
      </main>
    </Shell>
  );
}

function Row({ k, v }) {
  return <div className="flex justify-between"><span className="text-ink-3">{k}</span><span className="font-semibold">{v}</span></div>;
}
