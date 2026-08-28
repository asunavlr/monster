import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/* o helper que todo componente shadcn/21st assume */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
