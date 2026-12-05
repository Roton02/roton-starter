'use client';

import { Button } from '@/components/ui';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectMobileNavOpen, toggleMobileNav } from '../ui-slice';

export function MobileNavToggle({ controls }: { controls: string }) {
  const open = useAppSelector(selectMobileNavOpen);
  const dispatch = useAppDispatch();

  return (
    <Button
      variant="ghost"
      size="sm"
      className="md:hidden"
      aria-expanded={open}
      aria-controls={controls}
      aria-label={open ? 'Close menu' : 'Open menu'}
      onClick={() => dispatch(toggleMobileNav())}
    >
      {open ? 'Close' : 'Menu'}
    </Button>
  );
}
