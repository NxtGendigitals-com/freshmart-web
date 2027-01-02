import { SUPPORT_PHONE, SUPPORT_PHONE_HREF } from '@/lib/contact';

/* Standard Shipping & Delivery Policy page — mirrors the format and styling of
   PrivacyPolicy.jsx for a consistent legal section. */

const H2 = 'text-[20px] sm:text-[22px] font-bold text-ink mt-10';
const P = 'text-[15px] text-ink-2 leading-[1.85] mt-4';
const UL = 'list-disc pl-6 mt-3 space-y-1.5 text-[15px] text-ink-2 leading-[1.7]';

export default function ShippingPolicy() {
  return (
    <main className="max-w-[800px] mx-auto px-5 sm:px-8 py-10 sm:py-14">
      <h1 className="text-[32px] sm:text-[38px] font-bold text-ink tracking-tight">Shipping &amp; Delivery Policy</h1>
      <p className="text-[14px] text-ink-3 mt-2">Last updated: 2 July 2026</p>

      <p className={P}>
        This Shipping &amp; Delivery Policy explains how Khetan Foods (&ldquo;Khetan Mart&rdquo;, &ldquo;we&rdquo;,
        &ldquo;our&rdquo;, or &ldquo;us&rdquo;) delivers orders placed through the Khetan Mart website, mobile application, and related services
        (together, the &ldquo;Platform&rdquo;). We deliver fresh groceries and daily essentials from nearby partners to your door.
      </p>

      <h2 className={H2}>1. Serviceable Areas</h2>
      <p className={P}>
        We currently deliver within selected areas of Harda, M.P. Serviceability is determined by your delivery location, and
        availability of products and delivery slots may vary by area. At checkout, the Platform will confirm whether we can deliver to your
        address. If your location falls outside our serviceable area, you will be notified before placing your order.
      </p>

      <h2 className={H2}>2. Delivery Time</h2>
      <p className={P}>
        We aim to deliver most orders quickly, typically within 30 minutes of confirmation, subject to product availability, order size, weather,
        traffic, and demand. Estimated delivery times shown on the Platform are indicative and not guaranteed. During peak hours, adverse
        weather, or other circumstances beyond our reasonable control, delivery may take longer.
      </p>

      <h2 className={H2}>3. Delivery Charges</h2>
      <p className={P}>
        Delivery charges, if any, are calculated based on your location, order value, and applicable offers, and are displayed transparently
        at checkout before you place your order. From time to time we may offer free delivery above a minimum order value or as part of a
        promotion. Any applicable taxes and handling fees will also be shown at checkout.
      </p>

      <h2 className={H2}>4. Receiving Your Order</h2>
      <p className={P}>
        Please ensure that the delivery address and contact number provided are accurate and that someone is available to receive the order
        at the specified location. You can share delivery instructions in the app. If our delivery partner is unable to reach you or complete
        the delivery due to an incorrect address, unavailability, or refusal to accept a valid order, the order may be cancelled, and charges
        may apply as described in our{' '}
        <a href="/refund-policy" className="text-primary font-semibold">Refund &amp; Cancellation Policy</a>.
      </p>

      <h2 className={H2}>5. Order Tracking</h2>
      <p className={P}>
        Once your order is confirmed, you can track its status and the delivery partner in real time from the Orders section of the app. You
        will also receive transactional updates about your order, such as confirmation and delivery notifications.
      </p>

      <h2 className={H2}>6. Contact</h2>
      <p className={P}>
        For any questions about shipping or delivery, please contact us at{' '}
        <a href="mailto:info@khetanmart.com" className="text-primary font-semibold">info@khetanmart.com</a>, by phone at{' '}
        <a href={SUPPORT_PHONE_HREF} className="text-primary font-semibold">{SUPPORT_PHONE}</a>, or through the Help &amp; Support
        section in the app.
      </p>
    </main>
  );
}
