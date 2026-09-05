import Shell from '@/components/Shell';
import PrivacyPolicy from '@/components/PrivacyPolicy';

export const metadata = {
  title: 'Privacy Policy · Khetan Mart',
  description: 'How Khetan Mart collects, uses, stores, and protects your personal information.',
};

export default function PrivacyPolicyPage() {
  return (
    <Shell>
      <PrivacyPolicy />
    </Shell>
  );
}
