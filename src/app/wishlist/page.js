'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import Shell, { PageHeader } from '@/components/Shell';
import ProductCard from '@/components/ProductCard';
import { useAppSelector } from '@/redux/hooks';
import { getProduct } from '@/lib/products';
import { getServerWishlist } from '@/lib/users';
import { setAll } from '@/redux/slices/wishlistSlice';
import { useAppDispatch } from '@/redux/hooks';

export default function WishlistPage() {
  const dispatch = useAppDispatch();
  const ids = useAppSelector((s) => s.wishlist.ids);
  const accessToken = useAppSelector((s) => s.auth.accessToken);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pull the canonical wishlist from the server when authed and replace local.
  useEffect(() => {
    if (!accessToken) return;
    getServerWishlist()
      .then((data) => {
        const serverIds = Array.isArray(data) ? data.map((x) => x.productId || x._id || x) : [];
        if (serverIds.length) dispatch(setAll(serverIds));
      })
      .catch(() => {});
  }, [accessToken, dispatch]);

  // Resolve each wishlisted id into a full product.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const resolved = await Promise.all(ids.map((id) => getProduct(id)));
      if (!cancelled) { setItems(resolved.filter(Boolean)); setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [ids]);

  return (
    <Shell>
      <main className="max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
        <PageHeader eyebrow="Wishlist" title={<>Saved for <em className="italic text-primary">later</em>.</>} sub={items.length === 0 ? 'Heart any item to keep an eye on it.' : `${items.length} item${items.length > 1 ? 's' : ''} saved`} />
        {loading && ids.length > 0 ? (
          <p className="text-[13.5px] text-ink-3">Loading…</p>
        ) : items.length === 0 ? (
          <div className="bg-white border border-line rounded-[24px] p-16 text-center">
            <span className="w-20 h-20 rounded-full bg-tint text-primary grid place-items-center mx-auto mb-5"><Heart size={32} /></span>
            <h2 className="font-serif font-semibold text-[22px]">Nothing here yet</h2>
            <p className="text-ink-3 mt-2 mb-6">Tap the heart on any product to save it for later.</p>
            <Link href="/browse" className="btn-shadow inline-flex items-center gap-2 bg-primary text-white! px-6 h-[50px] rounded-[13px] font-extrabold">Browse products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {items.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </main>
    </Shell>
  );
}
