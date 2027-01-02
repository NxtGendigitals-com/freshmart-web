import Link from 'next/link';
import Shell from '@/components/Shell';
import { SUPPORT_PHONE, SUPPORT_PHONE_HREF } from '@/lib/contact';

const FAQS = [
  {
    h: 'Orders & delivery',
    qs: [
      {
        q: 'How fast is delivery?',
        a: 'Most orders arrive within 10 minutes. Times are estimates and may extend a little during peak demand or bad weather.',
      },
      {
        q: 'What areas do you deliver to?',
        a: 'We deliver across serviceable pincodes near our farms. Set your location at checkout to check if we reach you.',
      },
      {
        q: 'Is there a minimum order value?',
        a: 'No minimum. A small delivery fee may apply on lighter baskets, shown clearly before you pay.',
      },
    ],
  },
  {
    h: 'Payments & pricing',
    qs: [
      {
        q: 'Which payment methods are accepted?',
        a: 'All major UPI apps, cards, and wallets via PhonePe. Payment details never touch our servers.',
      },
      {
        q: 'Do prices include taxes?',
        a: 'Yes — every price includes taxes, and we never apply surge pricing.',
      },
    ],
  },
  {
    h: 'Cancellations, refunds & quality',
    qs: [
      {
        q: 'Can I cancel an order?',
        a: 'Yes, free of charge from the order screen: any time until a store accepts your order, and for 60 seconds after it accepts. If you paid online, the full amount is refunded within 7 days.',
      },
      {
        q: 'What if something arrives damaged or wrong?',
        a: 'Raise a ticket within 1 hour of delivery. Replacements dispatch within an hour; refunds reach your original method in 3–5 business days.',
      },
    ],
  },
  {
    h: 'Account & support',
    qs: [
      {
        q: 'How do I get help with an order?',
        a: 'Open a ticket from Help & Support and our team will get back to you quickly.',
      },
      {
        q: 'How do I delete my account or export my data?',
        a: 'You can request export or deletion of your account from the Help & Support section any time.',
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <Shell>
      <main className="max-w-[880px] mx-auto px-4 sm:px-8 py-6 sm:py-8 sm:py-12">
        <span className="text-[11.5px] font-extrabold tracking-widest uppercase text-primary inline-flex items-center gap-2 before:content-[''] before:w-4 before:h-[1.5px] before:bg-primary">Khetan Mart</span>
        <h1 className="font-serif font-semibold text-[42px] tracking-tight leading-tight mt-2">Frequently asked questions</h1>
        <p className="text-ink-3 mt-2">Everything about orders, delivery, payments and support — in one place.</p>

        <div className="mt-10 space-y-10">
          {FAQS.map((group) => (
            <section key={group.h}>
              <h2 className="font-serif font-semibold text-[28px] tracking-tight">{group.h}</h2>
              <div className="mt-4 space-y-3">
                {group.qs.map((item) => (
                  <details key={item.q} className="group rounded-2xl border border-line bg-white px-5 py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[15.5px] text-ink-1">
                      {item.q}
                      <span className="text-primary text-xl leading-none transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="text-[14.5px] text-ink-2 leading-[1.7] mt-3">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>

        <p className="text-[14.5px] text-ink-2 leading-[1.7] mt-12">
          Still stuck? Reach us at{' '}
          <a href="mailto:info@khetanmart.com" className="text-primary font-bold">info@khetanmart.com</a>, call{' '}
          <a href={SUPPORT_PHONE_HREF} className="text-primary font-bold">{SUPPORT_PHONE}</a>,{' '}
          or open a ticket from <Link href="/help-support" className="text-primary font-bold">Help &amp; Support</Link>.
        </p>
      </main>
    </Shell>
  );
}
