import Shell from '@/components/Shell';
import PrivacyPolicy from '@/components/PrivacyPolicy';

export const metadata = {
  title: 'Privacy Policy · ZipBasket',
  description: 'How ZipBasket collects, uses, stores, and protects your personal information.',
};

export default function PrivacyPolicyPage() {
  return (
    <Shell>
      <PrivacyPolicy />
    </Shell>
  );
}
