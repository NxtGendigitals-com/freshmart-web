
import Link from 'next/link';

export default function Logo({ href = '/', size = 'md', white = false }) {
  const mark = size === 'sm' ? 'w-9 h-9' : 'w-10 h-10';
  const text = size === 'sm' ? 'text-[20px]' : 'text-[22px]';

  return (
    <Link href={href} className="flex items-center gap-3">
      <img
        src="/zipbasket-z-italic.svg"
        alt="Zip Basket"
        width={40}
        height={40}
        className={`${mark} rounded-xl`}
      />
      <span className={`font-serif font-bold ${text} tracking-tight ${white ? 'text-white' : 'text-ink'}`}>
        Zip<span className={white ? 'text-accent-warm' : 'text-primary'}>Basket</span>
      </span>
    </Link>
  );
}
