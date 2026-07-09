import Shell from '@/components/Shell';
import TermsAndConditions from '@/components/TermsAndConditions';

export const metadata = {
  title: 'Terms & Conditions · ZipBasket',
  description: 'The terms and conditions governing your use of the ZipBasket platform and services.',
};

export default function TermsPage() {
  return (
    <Shell>
      <TermsAndConditions />
    </Shell>
  );
}
