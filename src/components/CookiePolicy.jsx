import { SUPPORT_PHONE, SUPPORT_PHONE_HREF } from '@/lib/contact';

/* Standard Cookie Policy page — mirrors the format and styling of
   PrivacyPolicy.jsx for a consistent legal section. */

const H2 = 'text-[20px] sm:text-[22px] font-bold text-ink mt-10';
const P = 'text-[15px] text-ink-2 leading-[1.85] mt-4';
const UL = 'list-disc pl-6 mt-3 space-y-1.5 text-[15px] text-ink-2 leading-[1.7]';

export default function CookiePolicy() {
  return (
    <main className="max-w-[800px] mx-auto px-5 sm:px-8 py-10 sm:py-14">
      <h1 className="text-[32px] sm:text-[38px] font-bold text-ink tracking-tight">Cookie Policy</h1>
      <p className="text-[14px] text-ink-3 mt-2">Last updated: 2 July 2026</p>

      <p className={P}>
        This Cookie Policy explains how Khetan Foods (&ldquo;Khetan Mart&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;, or
        &ldquo;us&rdquo;) uses cookies and similar technologies when you visit or use the Khetan Mart website, mobile application, and related
        services (together, the &ldquo;Platform&rdquo;). It should be read together with our{' '}
        <a href="/privacy-policy" className="text-primary font-semibold">Privacy Policy</a>. By continuing to use the Platform, you consent
        to our use of cookies as described in this Policy, except where your consent is required by law for non-essential cookies.
      </p>

      <h2 className={H2}>1. What Are Cookies?</h2>
      <p className={P}>
        Cookies are small text files that are stored on your device (computer, tablet, or mobile) when you visit a website. They are widely
        used to make websites work, or work more efficiently, as well as to provide information to the site owners. Similar technologies —
        such as pixels, local storage, and software development kits (SDKs) in our mobile app — perform comparable functions, and we refer to
        all of them collectively as &ldquo;cookies&rdquo; in this Policy.
      </p>

      <h2 className={H2}>2. How We Use Cookies</h2>
      <p className={P}>
        We use cookies to keep you signed in, remember your preferences and cart, keep the Platform secure, measure and improve performance,
        and understand how the Platform is used so that we can make it better. Cookies help us recognise your device, deliver a smoother
        experience, and detect and prevent fraud and abuse.
      </p>

      <h2 className={H2}>3. Types of Cookies We Use</h2>
      <p className={P}>The cookies we use generally fall into the following categories:</p>
      <ul className={UL}>
        <li>
          <strong>Strictly necessary cookies</strong> — required for the Platform to function, such as keeping you signed in, maintaining
          your session and cart, and enabling secure checkout. These cannot be switched off in our systems.
        </li>
        <li>
          <strong>Preference cookies</strong> — remember your choices such as your delivery location, language, and display settings so we
          can provide a more personalised experience.
        </li>
        <li>
          <strong>Performance &amp; analytics cookies</strong> — help us understand how visitors interact with the Platform by collecting
          information anonymously, so we can measure and improve performance.
        </li>
        <li>
          <strong>Functional cookies</strong> — enable enhanced functionality and personalisation, such as remembering recently viewed
          products.
        </li>
      </ul>

      <h2 className={H2}>4. Third-Party Cookies</h2>
      <p className={P}>
        Some cookies may be set by third-party service providers that appear on or support our Platform, such as analytics, payment,
        notification, and mapping providers. These third parties operate under their own privacy and cookie policies, and we are not
        responsible for their content or data practices. We encourage you to review the relevant policies of any third-party service.
      </p>

      <h2 className={H2}>5. Managing Cookies</h2>
      <p className={P}>
        You can manage or disable cookies at any time through your browser settings, and most browsers allow you to block or delete cookies.
        On our mobile app, you can control certain tracking through your device settings. Please note that if you disable or block cookies,
        some features of the Platform may not function correctly. Where required by law, we obtain your consent before placing non-essential
        cookies.
      </p>

      <h2 className={H2}>6. Changes to This Policy</h2>
      <p className={P}>
        We may update this Cookie Policy from time to time to reflect changes in our practices, technology, or legal requirements. When we
        do, we will post the updated version on this page with a revised &ldquo;Last updated&rdquo; date. We encourage you to review this
        page periodically.
      </p>

      <h2 className={H2}>7. Contact</h2>
      <p className={P}>
        If you have any questions about this Cookie Policy, please contact us at{' '}
        <a href="mailto:info@khetanmart.com" className="text-primary font-semibold">info@khetanmart.com</a>, by phone at{' '}
        <a href={SUPPORT_PHONE_HREF} className="text-primary font-semibold">{SUPPORT_PHONE}</a>, or through the Help &amp; Support
        section in the app.
      </p>
    </main>
  );
}
