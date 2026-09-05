import Shell from '@/components/Shell';
import TermsAndConditions from '@/components/TermsAndConditions';

export const metadata = {
  title: 'Terms & Conditions · Khetan Mart',
  description: 'The terms and conditions governing your use of the Khetan Mart platform and services.',
};

export default function TermsPage() {
  return (
    <Shell>
      <TermsAndConditions />
    </Shell>
  );
}
