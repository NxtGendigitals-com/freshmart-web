import Shell from '@/components/Shell';

export default function LegalPage() {
  return (
    <Shell>
      <main className="max-w-[880px] mx-auto px-4 sm:px-8 py-6 sm:py-8 sm:py-12">
        <span className="text-[11.5px] font-extrabold tracking-widest uppercase text-primary inline-flex items-center gap-2 before:content-[''] before:w-4 before:h-[1.5px] before:bg-primary">ZipBasket</span>
        <h1 className="font-serif font-semibold text-[42px] tracking-tight leading-tight mt-2">Terms &amp; Privacy</h1>
        <p className="text-ink-3 mt-2">Last updated May 2026 · v1.4 · App version 1.0.0</p>

        <article className="prose prose-lg max-w-none mt-10 space-y-10">
          <section>
            <h2 className="font-serif font-semibold text-[28px] tracking-tight">1. Terms of Service</h2>
            <p className="text-[14.5px] text-ink-2 leading-[1.7] mt-3">ZipBasket is operated by ZipBasket Foods Pvt. Ltd. By creating an account or placing an order you agree to be bound by these terms. We may update them with reasonable notice via in-app banners or email.</p>
            <ul className="list-disc pl-5 mt-4 space-y-2 text-[14.5px] text-ink-2 leading-[1.7]">
              <li>Delivery times are estimates; weather and demand may extend them.</li>
              <li>Orders may be cancelled free within 60 seconds of placement.</li>
              <li>Replacement or refund is available for any quality issue raised within 1 hour of delivery.</li>
              <li>Prices include taxes; surge pricing is never applied.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-serif font-semibold text-[28px] tracking-tight">2. Privacy Policy</h2>
            <p className="text-[14.5px] text-ink-2 leading-[1.7] mt-3">We store only what we need to serve your orders — name, phone, delivery address, order history. Payment data is handled by PhonePe and never touches our servers.</p>
            <ul className="list-disc pl-5 mt-4 space-y-2 text-[14.5px] text-ink-2 leading-[1.7]">
              <li>Location is used only when you ask us to deliver or check serviceability.</li>
              <li>We never sell personal data; marketing emails are opt-in.</li>
              <li>You can request export or deletion of your account from /help-support.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-serif font-semibold text-[28px] tracking-tight">3. Refunds &amp; Replacements</h2>
            <p className="text-[14.5px] text-ink-2 leading-[1.7] mt-3">If anything you receive isn't right, just open a ticket. Replacements are dispatched within an hour; refunds reach your original method in 3–5 business days.</p>
          </section>

          <section>
            <h2 className="font-serif font-semibold text-[28px] tracking-tight">4. Contact</h2>
            <p className="text-[14.5px] text-ink-2 leading-[1.7] mt-3">ZipBasket Foods Pvt. Ltd. · Sector 18, Noida · <a href="mailto:hello@zipbasket.in" className="text-primary font-bold">hello@zipbasket.in</a></p>
          </section>
        </article>
      </main>
    </Shell>
  );
}
