/* Standard, conventional Privacy Policy page — plain title, last-updated line,
   numbered sections with bold headings, written as detailed paragraphs. The
   format most websites use, kept simple and readable for users and reviewers. */

const H2 = 'text-[20px] sm:text-[22px] font-bold text-ink mt-10';
const P = 'text-[15px] text-ink-2 leading-[1.85] mt-4';
const UL = 'list-disc pl-6 mt-3 space-y-1.5 text-[15px] text-ink-2 leading-[1.7]';

export default function PrivacyPolicy() {
  return (
    <main className="max-w-[800px] mx-auto px-5 sm:px-8 py-10 sm:py-14">
      <h1 className="text-[32px] sm:text-[38px] font-bold text-ink tracking-tight">Privacy Policy</h1>
      <p className="text-[14px] text-ink-3 mt-2">Last updated: 2 July 2026</p>

      <p className={P}>
        This Privacy Policy describes how ZipBasket Foods Pvt. Ltd. (&ldquo;ZipBasket&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;, or
        &ldquo;us&rdquo;) collects, uses, stores, discloses, and protects your information when you access or use the ZipBasket website,
        mobile application, and related services (together, the &ldquo;Platform&rdquo;). We are committed to protecting your privacy and
        to handling your personal information responsibly, transparently, and in accordance with applicable law. By using the Platform,
        you agree to the collection and use of information as described in this Policy. If you do not agree with any part of it, please
        do not use the Platform.
      </p>

      <h2 className={H2}>1. Introduction &amp; Scope</h2>
      <p className={P}>
        This Policy is published in accordance with the Information Technology Act, 2000, the Information Technology (Reasonable Security
        Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011, the Digital Personal Data Protection Act, 2023
        (the &ldquo;DPDP Act&rdquo;), and other applicable laws of India. It applies to all users of the Platform, including customers and
        visitors, and governs all information collected through our website and mobile application. Where a specific service or feature
        has its own supplementary privacy terms, those terms will apply in addition to this Policy.
      </p>

      <h2 className={H2}>2. Definitions</h2>
      <p className={P}>
        For clarity, certain terms used throughout this Policy have specific meanings. &ldquo;Personal Data&rdquo; refers to any data
        about an individual who is identifiable by or in relation to such data, while &ldquo;Sensitive Personal Data&rdquo; refers to
        information such as financial data, passwords, and other categories defined under applicable law. &ldquo;Processing&rdquo; means
        any operation performed on Personal Data, including its collection, storage, use, disclosure, and erasure. You, as the individual
        to whom the Personal Data relates, are the &ldquo;Data Principal&rdquo; or &ldquo;User&rdquo;, and ZipBasket, which determines the
        purpose and means of processing, is the &ldquo;Data Fiduciary&rdquo;. &ldquo;Service Providers&rdquo; are the trusted third parties
        that process data on our behalf, such as payment gateways, delivery partners, and cloud hosting providers.
      </p>

      <h2 className={H2}>3. Information We Collect</h2>
      <p className={P}>
        To provide our grocery delivery services efficiently and securely, we collect several categories of information. We collect
        <strong> personal and contact information</strong> that you provide when you create an account or place an order, including your
        full name, mobile number, email address, and your delivery and billing addresses, along with any profile details you choose to
        add. To deliver to the right place and show you products that are actually available nearby, we collect <strong>location
        information</strong> such as your precise GPS location (only with your permission) and your saved delivery addresses and
        serviceability coordinates.
      </p>
      <p className={P}>
        When you sign in or verify your identity, we collect <strong>account and authentication information</strong>, including OTP
        verification records, authentication and session tokens, and login timestamps and account activity. As you shop, we collect
        <strong> order and transaction information</strong> — the products you order, your cart contents and order history, any coupons
        applied, delivery instructions, and the status of your orders and deliveries.
      </p>
      <p className={P}>
        In connection with payments, we handle only limited <strong>payment information</strong>. We <strong>do not collect or store</strong>
        your full card number, CVV, UPI PIN, or net-banking credentials; that information is collected and processed directly by certified
        payment gateways such as <strong>PhonePe</strong>. We retain only limited, non-sensitive transaction metadata such as the
        transaction ID, payment status, payment method type, order reference, and refund status, which we need to confirm and reconcile
        your order. Finally, we automatically collect certain <strong>device and technical information</strong>, including your device
        type, operating system, app version, browser type, IP address, and diagnostic data such as crash reports, logs, and usage
        analytics, which help us keep the Platform secure and reliable.
      </p>

      <h2 className={H2}>4. How We Collect Information</h2>
      <p className={P}>
        We collect information in three main ways. Most information is collected <strong>directly from you</strong> when you register,
        place an order, save an address, or contact our support team. Some information is collected <strong>automatically</strong> through
        cookies, device identifiers, and log data as you interact with the Platform. We also receive limited information <strong>from
        trusted third parties</strong>, such as transaction status from payment gateways, address resolution from mapping providers, and
        verification details from authentication providers, where you choose to use those services.
      </p>

      <h2 className={H2}>5. Legal Basis for Processing</h2>
      <p className={P}>
        We process your Personal Data only where we have a lawful basis to do so. In most cases, we rely on your <strong>consent</strong>,
        which you provide when you use the Platform or enable specific features such as location or notifications. We also process data
        as necessary for the <strong>performance of our contract</strong> with you — that is, to fulfil your orders and deliver the
        services you request. In certain cases we process data to comply with a <strong>legal obligation</strong>, such as tax and
        accounting requirements, or in reliance on our <strong>legitimate interests</strong> in securing the Platform, preventing fraud,
        and improving our services, balanced carefully against your rights and interests.
      </p>

      <h2 className={H2}>6. How We Use Your Information</h2>
      <p className={P}>
        We use the information we collect to operate and improve the Platform and to serve you. This includes creating, authenticating,
        and managing your account, and verifying your identity using OTP. We use your information to process orders, payments, refunds,
        and cancellations, to route deliveries and provide live order tracking, and to keep you informed with transactional updates about
        your orders. We also use it to provide customer support and respond to your requests, to personalise and improve your experience,
        and to detect, prevent, and investigate fraud, abuse, and security incidents. Finally, we use your information as needed to comply
        with our applicable legal and regulatory obligations.
      </p>

      <h2 className={H2}>7. Location Data &amp; Permissions</h2>
      <p className={P}>
        With your permission, we use location data to detect your delivery location, show you nearby vendors, check whether we can serve
        your area, calculate delivery charges, and estimate delivery time. You remain in control of this at all times: you can enable or
        disable location access through your device or browser settings, although disabling it may limit delivery-related features. We do
        not track your location in the background beyond what is necessary to provide the services you have requested.
      </p>

      <h2 className={H2}>8. Payment Processing</h2>
      <p className={P}>
        Online payments are processed securely through certified third-party payment partners, including <strong>PhonePe</strong>, and
        through cash-on-delivery where available. These payment gateways operate under their own terms and privacy policies and maintain
        PCI-DSS-aligned security standards. ZipBasket does not access, collect, or store your confidential payment credentials at any point;
        we receive only the transaction outcome required to confirm and reconcile your order. Any dispute relating to a payment is handled
        in coordination with the relevant payment partner and your bank.
      </p>

      <h2 className={H2}>9. OTP &amp; Authentication</h2>
      <p className={P}>
        To protect your account, we use One-Time Password (OTP) verification together with secure authentication tokens. OTPs are used
        solely for logging in, registration, account recovery, and security verification. They are time-limited, are never used for
        marketing, and are never shared publicly. You are responsible for keeping any OTPs and account credentials confidential and for
        not sharing them with anyone, including individuals claiming to represent ZipBasket.
      </p>

      <h2 className={H2}>10. Cookies &amp; Tracking Technologies</h2>
      <p className={P}>
        Our website uses cookies and similar technologies to keep you signed in, remember your preferences, measure and improve
        performance, and understand how the Platform is used so that we can make it better. You can manage or disable cookies at any time
        through your browser settings; however, some features of the website may not function correctly without them. Where required by
        law, we obtain your consent before placing non-essential cookies.
      </p>

      <h2 className={H2}>11. How We Share Information</h2>
      <p className={P}>
        We do <strong>not</strong> sell your Personal Data. We share it only as necessary to operate the Platform and fulfil your orders,
        and only with a limited set of recipients. We share relevant details such as your name, contact number, delivery address, and
        order details with our <strong>delivery partners and riders</strong> so that they can complete your delivery, and we share only
        the information required to prepare your order with the <strong>vendors</strong> fulfilling it. Our <strong>payment partners</strong>
        receive only the data needed to process payments and refunds, and our <strong>service providers</strong> — such as cloud hosting,
        notification, analytics, and mapping providers — process data strictly on our instructions and under confidentiality obligations.
      </p>
      <p className={P}>
        In addition, we may disclose information to <strong>legal and regulatory authorities</strong> where required by law, court order,
        or to protect the rights, safety, and property of ZipBasket, our users, or others. In the event of a merger, acquisition, or other
        <strong> business transfer</strong>, your information may be transferred as part of that transaction, subject to the protections of
        this Policy.
      </p>

      <h2 className={H2}>12. Data Security</h2>
      <p className={P}>
        We implement reasonable technical and organisational measures designed to protect your information from unauthorised access, loss,
        misuse, or alteration. These measures include encrypted communication over HTTPS/TLS, access controls, token-based authentication,
        secure infrastructure, and continuous monitoring of our systems. While we take security seriously and work to safeguard your data,
        no method of transmission over the internet or method of electronic storage is completely secure, and we cannot guarantee absolute
        security. You play an important role in protecting your account by keeping your credentials and OTPs confidential.
      </p>

      <h2 className={H2}>13. Data Retention</h2>
      <p className={P}>
        We retain Personal Data only for as long as necessary to fulfil the purposes described in this Policy — that is, to provide the
        services, comply with our legal and accounting obligations, resolve disputes, and prevent fraud and abuse. Transaction and
        financial records may be retained for the period required under applicable tax and financial regulations. When your information is
        no longer required, we securely delete or anonymise it so that it can no longer be associated with you.
      </p>

      <h2 className={H2}>14. International Data Transfers</h2>
      <p className={P}>
        Your information is primarily stored and processed in India. In some cases, our service providers may process information on servers
        located outside India. Where such transfers occur, we take reasonable steps to ensure that they comply with applicable law and that
        your information continues to receive a level of protection consistent with this Policy.
      </p>

      <h2 className={H2}>15. Your Rights &amp; Choices</h2>
      <p className={P}>
        Subject to applicable law, including the DPDP Act, you have meaningful rights over your Personal Data. You may request access to
        the Personal Data we hold about you, and you may ask us to correct or update information that is inaccurate or incomplete. You may
        request erasure of your data or deletion of your account, and you may withdraw any consent you have previously given, which will not
        affect the lawfulness of processing carried out before the withdrawal. You may also nominate another individual to exercise your
        rights in the event of your death or incapacity, and you may raise a grievance regarding how we process your data. To exercise any
        of these rights, please contact us using the details in the &ldquo;Grievance Officer &amp; Contact&rdquo; section below or through
        the Help &amp; Support section of the app. For your protection, we may need to verify your identity before acting on your request.
      </p>

      <h2 className={H2}>16. Children&apos;s Privacy</h2>
      <p className={P}>
        The Platform is intended for use by individuals aged 18 years and above. We do not knowingly collect Personal Data from children.
        If you believe that a child has provided us with Personal Data, please contact us, and if we become aware that we have collected such
        data without appropriate consent, we will take steps to delete it promptly.
      </p>

      <h2 className={H2}>17. Marketing &amp; Communications</h2>
      <p className={P}>
        With your consent, we may send you promotional offers, discounts, product updates, and service announcements by email, SMS, or push
        notification. You can opt out of marketing communications at any time using the unsubscribe link in the message, by adjusting your
        notification settings, or by contacting us. Please note that transactional messages relating to your orders and account — such as
        order confirmations and delivery updates — are not marketing and may still be sent to you as part of the service.
      </p>

      <h2 className={H2}>18. Third-Party Links &amp; Services</h2>
      <p className={P}>
        The Platform may integrate with, or contain links to, third-party services such as payment gateways, push-notification services,
        cloud storage, authentication providers, analytics, and mapping and location services. These third parties operate under their own
        privacy policies, and we are not responsible for their content or data practices. We encourage you to review the privacy policies of
        any third-party service before providing them with your information.
      </p>

      <h2 className={H2}>19. Refunds &amp; Transaction Records</h2>
      <p className={P}>
        For refunds and cancelled orders, we retain limited transaction information for accounting, reconciliation, legal, and
        dispute-resolution purposes. Refunds are processed in accordance with the policies of the relevant payment gateway and applicable
        banking timelines, and the time taken for a refund to reach you may depend on your bank or payment provider.
      </p>

      <h2 className={H2}>20. Changes to This Policy</h2>
      <p className={P}>
        We may update this Policy from time to time to reflect changes in our practices, technology, or legal requirements. When we do, we
        will post the updated version on this page with a revised &ldquo;Last updated&rdquo; date, and where appropriate we will notify you
        through the Platform. We encourage you to review this page periodically. Your continued use of the Platform after the changes take
        effect constitutes your acceptance of the revised Policy.
      </p>

      <h2 className={H2}>21. Grievance Officer &amp; Contact</h2>
      <p className={P}>
        If you have any questions, concerns, or complaints about this Policy or the way your Personal Data is handled, please contact us. In
        accordance with the Information Technology Act, 2000 and the rules made thereunder, the contact details of our Grievance Officer are
        set out below. We aim to acknowledge grievances within 24 hours and to resolve them within the timelines prescribed by applicable
        law.
      </p>
      <ul className={UL}>
        <li><strong>Data Fiduciary:</strong> ZipBasket Foods Pvt. Ltd.</li>
        <li><strong>Registered address:</strong> Bengaluru, Karnataka, India</li>
        <li><strong>Grievance Officer:</strong> The Grievance Officer, ZipBasket</li>
        <li><strong>Email:</strong> <a href="mailto:hello@zipbasket.in" className="text-primary font-semibold">hello@zipbasket.in</a></li>
        <li><strong>Support:</strong> via the Help &amp; Support section in the app</li>
        <li><strong>FSSAI Licence:</strong> 10020043000123</li>
      </ul>

      <h2 className={H2}>22. Consent</h2>
      <p className={P}>
        By using the Platform and providing your information, you consent to the collection, use, storage, and disclosure of your
        information as described in this Privacy Policy. Where required by law, we will seek your explicit consent for specific processing
        activities, and you may withdraw that consent at any time by contacting us, subject to any legal or contractual restrictions and a
        reasonable notice period.
      </p>
    </main>
  );
}
