import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Merge class names and resolve Tailwind conflicts (later classes win).
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
