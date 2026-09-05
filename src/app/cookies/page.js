import Shell from '@/components/Shell';
import CookiePolicy from '@/components/CookiePolicy';

export const metadata = {
  title: 'Cookie Policy · Khetan Mart',
  description: 'How Khetan Mart uses cookies and similar technologies on its platform.',
};

export default function CookiesPage() {
  return (
    <Shell>
      <CookiePolicy />
    </Shell>
  );
}
