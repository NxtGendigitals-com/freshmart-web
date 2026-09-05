import Shell from '@/components/Shell';
import RefundPolicy from '@/components/RefundPolicy';

export const metadata = {
  title: 'Refund & Cancellation Policy · Khetan Mart',
  description: 'How Khetan Mart handles cancellations, returns, and refunds for your orders.',
};

export default function RefundPolicyPage() {
  return (
    <Shell>
      <RefundPolicy />
    </Shell>
  );
}
