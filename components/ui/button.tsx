import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Button variants (ROADMAP F2.16). Use these instead of one-off color overrides.
//   default       Dark Azure: the main call to action on light backgrounds
//   secondary     quiet tinted button
//   outline       bordered, for secondary actions on light backgrounds
//   onDark        Orange White fill: main action on dark (Palace Blue) sections and photos
//   outlineOnDark bordered cream: secondary action on dark sections and photos
//   ghost / link / destructive as usual
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-display text-[0.8125rem] font-bold uppercase tracking-[0.06em] [font-stretch:110%] transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-ring/60 focus-visible:ring-[3px] focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:ring-destructive/20 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-xs hover:bg-palace",
        destructive: "bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90",
        outline: "border border-palace/25 bg-background text-palace hover:border-palace/50 hover:bg-accent",
        secondary: "bg-secondary text-secondary-foreground hover:bg-ink-200",
        onDark: "bg-cream text-palace shadow-xs hover:bg-white",
        outlineOnDark: "border border-cream/60 bg-transparent text-cream hover:border-cream hover:bg-cream/10",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-azure underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2 has-[>svg]:px-3.5",
        sm: "h-9 gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-11 px-6 has-[>svg]:px-5",
        xl: "h-14 px-8 text-sm has-[>svg]:px-7",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
