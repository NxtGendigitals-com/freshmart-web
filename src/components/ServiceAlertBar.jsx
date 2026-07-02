'use client';

import { AlertTriangle } from 'lucide-react';
import { useAvailability } from '@/lib/availabilityContext';
import { useAppSelector } from '@/redux/hooks';

/**
 * Red strip shown directly under the NavBar when we can't currently fulfil an
 * order in the user's area — i.e. no vendor is online nearby (the availability
 * fetch resolved with an empty catalog) or the location was marked
 * not-serviceable. It stays hidden until a real (non-error) fetch has resolved,
 * so a transient outage never flashes the warning.
 */
export default function ServiceAlertBar() {
  const { loaded, availableSlugs } = useAvailability();
  const serviceable = useAppSelector((s) => s.location.serviceable);

  const noVendor = loaded && availableSlugs.size === 0;
  const notServiceable = serviceable === false;

  if (!noVendor && !notServiceable) return null;

  return (
    <div role="alert" className="bg-red-600 text-white">
      <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-2.5 flex items-center justify-center gap-2.5 text-center">
        <AlertTriangle size={16} strokeWidth={2.2} className="shrink-0" />
        <span className="text-[13px] sm:text-[13.5px] font-semibold">
          No rider or no vendor available right now — please try after some time.
        </span>
      </div>
    </div>
  );
}
