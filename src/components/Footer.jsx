import Logo from './Logo';
import { AtSign, Camera, MessageCircle, Send } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-primary-d text-white mt-24">
      {/* CTA strip */}
      <div className="border-b border-white/10">
        <div className="w-full px-6 lg:px-12 xl:px-16 py-12 grid lg:grid-cols-[1.5fr_1fr] gap-10 items-center">
          <div>
            <span className="text-[11.5px] tracking-widest uppercase font-extrabold text-accent-warm">Stay in the loop</span>
            <h3 className="font-serif font-medium text-[36px] sm:text-[44px] leading-[1.05] tracking-tight mt-2">Get the harvest brief, <em className="italic text-accent-warm">every Sunday</em>.</h3>
            <p className="text-[14.5px] opacity-80 max-w-[440px] mt-2">What&apos;s peak-season, which farms are picking, and one recipe to try this week. No spam — promise.</p>
          </div>
          <div className="flex gap-2.5">
            <input type="email" placeholder="you@example.com" className="flex-1 h-[54px] px-4 rounded-[13px] bg-white/10 border border-white/20 text-white placeholder:text-white/50 outline-none focus:border-accent-warm" />
            <button type="button" className="h-[54px] px-6 rounded-[13px] bg-accent-warm text-primary-d font-extrabold whitespace-nowrap hover:brightness-105">Subscribe</button>
          </div>
        </div>
      </div>

      <div className="w-full px-6 lg:px-12 xl:px-16 pt-16 pb-8">
        <div className="grid grid-cols-2 lg:grid-cols-[1.6fr_repeat(4,1fr)] gap-10 lg:gap-16">
          <div className="col-span-2 lg:col-span-1">
            <Logo white />
            <p className="text-[13.5px] opacity-75 leading-relaxed max-w-[300px] mt-4 mb-5">
              Picked at dawn, at your door in 10 minutes. From 12 nearby farms to your kitchen — every day.
            </p>
            <div className="flex gap-2">
              {[Camera, Send, MessageCircle, AtSign].map((Ic, i) => (
                <a key={i} className="w-10 h-10 rounded-xl border border-white/15 grid place-items-center hover:bg-white/10"><Ic size={16} /></a>
              ))}
            </div>
          </div>
          {[
            { h: 'Shop',     items: ['Vegetables','Fruits','Spices','Dairy & Eggs','Bakery','Staples'] },
            { h: 'Company',  items: ['About','Our farms','Careers','Press','Blog','Sustainability'] },
            { h: 'Help',     items: ['Order tracking','Returns','Contact','FAQs','Legal'] },
            { h: 'Get the app', items: ['iOS App Store','Google Play','Become a vendor','Become a rider','Refer a friend'] },
          ].map((c) => (
            <div key={c.h}>
              <h4 className="text-[11.5px] tracking-widest uppercase font-extrabold opacity-70 mb-4">{c.h}</h4>
              <ul className="space-y-2.5">
                {c.items.map((i) => (
                  <li key={i} className="text-[13.5px] opacity-85 hover:opacity-100"><a href="#">{i}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-6 border-t border-white/10 flex flex-wrap gap-3 justify-between text-[12px] opacity-60">
          <span>© 2026 FreshMart Foods Pvt. Ltd.</span>
          <span>FSSAI lic. 10020043000123 · Made in Bangalore</span>
          <span>Privacy · Terms · Cookies</span>
        </div>
      </div>
    </footer>
  );
}
