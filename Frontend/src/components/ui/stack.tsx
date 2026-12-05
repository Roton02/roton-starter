import type { HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

// Vertical or horizontal flow with consistent spacing. Gap is a token from the spacing scale.
const stackVariants = cva('flex', {
  variants: {
    direction: {
      column: 'flex-col',
      row: 'flex-row',
    },
    gap: {
      0: 'gap-0',
      1: 'gap-1',
      2: 'gap-2',
      3: 'gap-3',
      4: 'gap-4',
      6: 'gap-6',
      8: 'gap-8',
      12: 'gap-12',
    },
    align: {
      start: 'items-start',
      center: 'items-center',
      end: 'items-end',
      stretch: 'items-stretch',
    },
    wrap: {
      true: 'flex-wrap',
      false: '',
    },
  },
  defaultVariants: { direction: 'column', gap: 4, align: 'stretch', wrap: false },
});

export type StackProps = HTMLAttributes<HTMLDivElement> & VariantProps<typeof stackVariants>;

export function Stack({ className, direction, gap, align, wrap, ...props }: StackProps) {
  return (
    <div className={cn(stackVariants({ direction, gap, align, wrap }), className)} {...props} />
  );
}
