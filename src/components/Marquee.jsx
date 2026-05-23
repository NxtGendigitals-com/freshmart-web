// Pure CSS marquee — duplicates children so the scroll loops seamlessly.
export default function Marquee({ children, speed = 40, direction = 'left', pause = true }) {
  const dur = `${speed}s`;
  const anim = direction === 'left' ? 'marquee-l' : 'marquee-r';
  return (
    <div className={`relative overflow-hidden ${pause ? 'group' : ''}`}>
      <style>{`
        @keyframes marquee-l { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes marquee-r { from { transform: translateX(-50%); } to { transform: translateX(0); } }
      `}</style>
      <div
        className={`flex w-max ${pause ? 'group-hover:[animation-play-state:paused]' : ''}`}
        style={{ animation: `${anim} ${dur} linear infinite` }}
      >
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0" aria-hidden>{children}</div>
      </div>
    </div>
  );
}
