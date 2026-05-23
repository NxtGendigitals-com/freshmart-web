
import Link from 'next/link';

export default function Logo({ href = '/', size = 'md', white = false }) {
  const mark = size === 'sm' ? 'w-9 h-9 text-[19px]' : 'w-10 h-10 text-[22px]';
  const text = size === 'sm' ? 'text-[20px]' : 'text-[22px]';

  // On dark backgrounds the mark switches to a warm fill so it actually pops.
  const markBg = white ? 'bg-accent-warm text-primary-d' : 'bg-primary text-white!';
  const markShadow = white
    ? 'inset 0 -3px 0 rgba(0,0,0,0.18)'
    : 'inset 0 -3px 0 var(--color-primary-d)';

  return (
    <Link href={href} className="flex items-center gap-3">
      <span
        className={`${mark} ${markBg} relative grid place-items-center rounded-xl font-serif font-bold overflow-hidden`}
        style={{ boxShadow: markShadow }}
      >
        F
        <span className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${white ? 'bg-primary-d' : 'bg-accent-warm'}`} />
      </span>
      <span className={`font-serif font-bold ${text} tracking-tight ${white ? 'text-white' : 'text-ink'}`}>
        Fresh<span className={white ? 'text-accent-warm' : 'text-primary'}>Mart</span>
      </span>
    </Link>
  );
}
