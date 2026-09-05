import Shell from '@/components/Shell';
import ShippingPolicy from '@/components/ShippingPolicy';

export const metadata = {
  title: 'Shipping & Delivery Policy · Khetan Mart',
  description: 'How Khetan Mart delivers your orders, including serviceable areas, timelines, and charges.',
};

export default function ShippingPolicyPage() {
  return (
    <Shell>
      <ShippingPolicy />
    </Shell>
  );
}
