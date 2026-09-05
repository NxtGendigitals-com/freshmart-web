import { Inter, Fraunces, JetBrains_Mono } from 'next/font/google';
import Providers from '@/redux/Providers';
import BottomTabBar from '@/components/BottomTabBar';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-inter',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata = {
  title: 'Khetan Mart — Picked today, at your door in 10 minutes',
  description:
    'Fruits, vegetables and pantry staples sourced from nearby farms — never a day older than today.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen bg-bg text-ink antialiased pb-[88px] lg:pb-0">
        <Providers>
          {children}
          <BottomTabBar />
        </Providers>
      </body>
    </html>
  );
}
