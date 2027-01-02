import { SUPPORT_PHONE, SUPPORT_PHONE_HREF } from '@/lib/contact';

/* Standard Refund & Cancellation Policy page — mirrors the format and styling of
   PrivacyPolicy.jsx for a consistent legal section. */

const H2 = 'text-[20px] sm:text-[22px] font-bold text-ink mt-10';
const P = 'text-[15px] text-ink-2 leading-[1.85] mt-4';
const UL = 'list-disc pl-6 mt-3 space-y-1.5 text-[15px] text-ink-2 leading-[1.7]';

export default function RefundPolicy() {
  return (
    <main className="max-w-[800px] mx-auto px-5 sm:px-8 py-10 sm:py-14">
      <h1 className="text-[32px] sm:text-[38px] font-bold text-ink tracking-tight">Refund &amp; Cancellation Policy</h1>
      <p className="text-[14px] text-ink-3 mt-2">Last updated: 25 December 2026</p>

      <p className={P}>
        This Refund &amp; Cancellation Policy explains how Khetan Foods (&ldquo;Khetan Mart&rdquo;, &ldquo;we&rdquo;,
        &ldquo;our&rdquo;, or &ldquo;us&rdquo;) handles cancellations, returns, and refunds for orders placed through the Khetan Mart website,
        mobile application, and related services (together, the &ldquo;Platform&rdquo;). Because we deliver fresh groceries and perishable
        goods, some conditions apply to keep the process fair for everyone.
      </p>

      <h2 className={H2}>1. Order Cancellation</h2>
      <p className={P}>
        You may cancel an order at no charge from the order screen at any time until a store accepts it, and for{' '}
        <strong>60 seconds</strong> after a store accepts it. After that the store has started preparing your order and it can no longer be
        cancelled. The window is short because we deliver quickly, so please review your cart before placing an order. If you cancel a
        prepaid order in this time, you will receive a full refund.
      </p>
      <p className={P}>
        We reserve the right to cancel an order in certain situations, including where an item is out of stock, where the delivery address is
        outside our serviceable area, where we detect suspected fraud or abuse, or due to circumstances beyond our reasonable control. If we
        cancel a prepaid order, you will receive a full refund.
      </p>

      <h2 className={H2}>2. Returns, Replacements &amp; Refunds</h2>
      <p className={P}>
        As we deal in fresh and perishable groceries, we are generally unable to accept returns once an order has been delivered. However,
        your satisfaction matters to us. If you receive an item that is damaged, spoiled, expired, incorrect, or missing, please report it to
        our support team within <strong>24 hours</strong> of delivery, ideally with a photograph. After verification, we will offer a
        suitable resolution, which may include a replacement, a refund, or credit to your Khetan Mart account.
      </p>
      <ul className={UL}>
        <li>Items must be reported in the condition in which they were received.</li>
        <li>Refunds are issued for the affected items, and where applicable, related charges.</li>
        <li>Repeated or unreasonable claims may be subject to additional verification.</li>
      </ul>

      <h2 className={H2}>3. Refund Method &amp; Timelines</h2>
      <p className={P}>
        Approved refunds for prepaid orders are processed to the original payment method used at checkout, in accordance with the policies of
        the relevant payment gateway (such as PhonePe) and applicable banking timelines. Depending on your bank or payment provider, refunds
        typically reflect within <strong>5 to 7 business days</strong> after they are initiated. Where you choose account credit, it is
        usually made available sooner. For cash-on-delivery orders, eligible refunds are issued as account credit or to a bank/UPI account
        you provide.
      </p>

      <h2 className={H2}>4. Non-Refundable Situations</h2>
      <p className={P}>
        Refunds may not be available where an issue is reported after the applicable reporting window, where the product has been used or
        consumed beyond what is necessary to assess a defect, or where a delivery could not be completed due to an incorrect address,
        unavailability of the customer, or refusal to accept a valid order.
      </p>

      <h2 className={H2}>5. Contact</h2>
      <p className={P}>
        For any refund or cancellation request, please contact us at{' '}
        <a href="mailto:info@khetanmart.com" className="text-primary font-semibold">info@khetanmart.com</a>, by phone at{' '}
        <a href={SUPPORT_PHONE_HREF} className="text-primary font-semibold">{SUPPORT_PHONE}</a>, or through the Help &amp; Support
        section in the app. We aim to acknowledge requests within 24 hours.
      </p>
    </main>
  );
}
