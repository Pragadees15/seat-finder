import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-300 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-4 focus-visible:ring-primary/20 focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-subtle hover:bg-slate-600 hover:scale-105 active:scale-95",
        destructive:
          "bg-destructive text-white shadow-subtle hover:bg-red-600 hover:scale-105 active:scale-95",
        outline:
          "border border-border bg-card shadow-subtle hover:bg-muted hover:border-border hover:shadow-subtle-lg hover:scale-105 active:scale-95",
        secondary:
          "bg-secondary text-secondary-foreground shadow-subtle hover:shadow-subtle-lg hover:scale-105 active:scale-95",
        ghost:
          "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-12 px-6 py-3 has-[>svg]:px-5 text-sm sm:text-base",
        sm: "h-10 sm:h-11 rounded-lg gap-2 px-4 has-[>svg]:px-3 text-xs sm:text-sm",
        lg: "h-14 rounded-xl px-8 has-[>svg]:px-6 text-base sm:text-lg",
        icon: "size-12",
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
