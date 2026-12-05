import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

// Responsive grid, mobile first. Pass column counts per breakpoint:
//   <Grid cols={{ base: 1, md: 2, lg: 3 }}>...</Grid>
// Class names are written out in full so Tailwind can detect them.
type Cols = 1 | 2 | 3 | 4;

const base: Record<Cols, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
};
const xs: Record<Cols, string> = {
  1: 'xs:grid-cols-1',
  2: 'xs:grid-cols-2',
  3: 'xs:grid-cols-3',
  4: 'xs:grid-cols-4',
};
const sm: Record<Cols, string> = {
  1: 'sm:grid-cols-1',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-4',
};
const md: Record<Cols, string> = {
  1: 'md:grid-cols-1',
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
};
const lg: Record<Cols, string> = {
  1: 'lg:grid-cols-1',
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
};

export type GridCols = { base?: Cols; xs?: Cols; sm?: Cols; md?: Cols; lg?: Cols };

export type GridProps = HTMLAttributes<HTMLDivElement> & { cols?: GridCols };

export function Grid({ className, cols = { base: 1 }, ...props }: GridProps) {
  return (
    <div
      className={cn(
        'grid gap-4 sm:gap-6',
        cols.base && base[cols.base],
        cols.xs && xs[cols.xs],
        cols.sm && sm[cols.sm],
        cols.md && md[cols.md],
        cols.lg && lg[cols.lg],
        className,
      )}
      {...props}
    />
  );
}
