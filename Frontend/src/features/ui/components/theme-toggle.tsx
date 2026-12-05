'use client';

import { Button } from '@/components/ui';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { cn } from '@/lib/cn';
import { setTheme, selectTheme, type Theme } from '../ui-slice';

const options: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useAppSelector(selectTheme);
  const dispatch = useAppDispatch();

  return (
    <div role="group" aria-label="Colour theme" className={cn('inline-flex gap-1', className)}>
      {options.map(option => (
        <Button
          key={option.value}
          size="sm"
          variant={theme === option.value ? 'secondary' : 'ghost'}
          aria-pressed={theme === option.value}
          onClick={() => dispatch(setTheme(option.value))}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
