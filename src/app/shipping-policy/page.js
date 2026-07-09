import Shell from '@/components/Shell';
import ShippingPolicy from '@/components/ShippingPolicy';

export const metadata = {
  title: 'Shipping & Delivery Policy · ZipBasket',
  description: 'How ZipBasket delivers your orders, including serviceable areas, timelines, and charges.',
};

export default function ShippingPolicyPage() {
  return (
    <Shell>
      <ShippingPolicy />
    </Shell>
  );
}
