import Link from 'next/link';
import { ArrowRight, Compass } from 'lucide-react';
import Shell from '@/components/Shell';

export default function NotFound() {
  return (
    <Shell>
      <main className="max-w-[640px] mx-auto px-4 py-24 text-center">
        <span className="w-20 h-20 rounded-full bg-tint text-primary grid place-items-center mx-auto mb-5"><Compass size={32} /></span>
        <h1 className="font-serif font-semibold text-[44px] tracking-tight">Off the map.</h1>
        <p className="text-ink-3 mt-3 max-w-[420px] mx-auto">The page you're looking for isn't here. It might've moved — or never existed.</p>
        <div className="mt-7 flex gap-3 justify-center flex-wrap">
          <Link href="/" className="btn-shadow h-[52px] px-6 rounded-[13px] bg-primary text-white! font-extrabold inline-flex items-center justify-center gap-2.5">
            Back to home <ArrowRight size={16} strokeWidth={2.6} />
          </Link>
          <Link href="/browse" className="h-[52px] px-6 rounded-[13px] border-[1.5px] border-line bg-white font-bold inline-flex items-center justify-center">Browse the aisles</Link>
        </div>
      </main>
    </Shell>
  );
}
