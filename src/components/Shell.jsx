import TopBar from './TopBar';
import NavBar from './NavBar';
import CategoryRail from './CategoryRail';
import Footer from './Footer';
import ActiveOrderStrip from './ActiveOrderStrip';
import ServiceAlertBar from './ServiceAlertBar';

export default function Shell({ children, withRail = false, topbarMessage }) {
  return (
    <>
      <TopBar message={topbarMessage} />
      <NavBar />
      <ServiceAlertBar />
      <ActiveOrderStrip />
      {withRail && <CategoryRail />}
      {children}
      <Footer />
    </>
  );
}

export function PageHeader({ eyebrow, title, sub, right }) {
  return (
    <div className="flex items-end justify-between gap-4 sm:gap-6 mb-5 sm:mb-7">
      <div className="min-w-0">
        {eyebrow && (
          <span className="text-[10.5px] sm:text-[11.5px] font-extrabold tracking-widest uppercase text-primary inline-flex items-center gap-2 before:content-[''] before:w-4 before:h-[1.5px] before:bg-primary">
            {eyebrow}
          </span>
        )}
        <h1 className="font-serif font-semibold text-[24px] sm:text-[42px] tracking-tight leading-tight mt-1.5">{title}</h1>
        {sub && <p className="text-[13px] sm:text-[14.5px] text-ink-3 leading-[1.5] mt-1.5 sm:mt-2 max-w-[560px]">{sub}</p>}
      </div>
      {right}
    </div>
  );
}
