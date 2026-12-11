import * as React from 'react';

import { cn } from '@/lib/utils';

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-10 w-full rounded-md border border-[#4688BD]/60 bg-[#1e3161]/70 px-3 py-2 text-base text-[#F0EFE0] ring-offset-[#304B8E] file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[#F0EFE0] placeholder:text-[#F0EFE0]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#83D7EA] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';

export { Input };
