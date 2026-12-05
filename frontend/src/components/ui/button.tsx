import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const buttonVariants = cva('focus-ring inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-xs font-medium tracking-wide transition-colors disabled:pointer-events-none disabled:opacity-50', {
  variants: {
    variant: { default: 'bg-ink text-white hover:bg-olive', outline: 'border border-sand bg-white text-ink hover:border-olive hover:text-olive', ghost: 'bg-transparent text-stone-500 hover:bg-[#eeece5] hover:text-ink' },
    size: { default: 'min-h-[50px] px-7 py-3.5', sm: 'min-h-9 px-3 py-2', icon: 'h-9 w-9 p-0' },
  }, defaultVariants: { variant: 'default', size: 'default' },
})

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, ...props }, ref) => <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />)
Button.displayName = 'Button'
