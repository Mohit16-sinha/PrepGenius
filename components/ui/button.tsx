import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  [
    // Base — rounded pill, smooth transitions, subtle depth
    "inline-flex items-center justify-center gap-2 whitespace-nowrap",
    "rounded-full font-semibold text-sm tracking-[-0.01em]",
    "transition-all duration-200 ease-out",
    "cursor-pointer select-none",
    // Subtle lift on hover, press down on active
    "hover:-translate-y-[1px] hover:shadow-lg",
    "active:translate-y-[1px] active:shadow-none scale-100 active:scale-[0.98]",
    // Focus — soft glow ring
    "outline-none focus-visible:ring-4 focus-visible:ring-offset-2",
    // Disabled
    "disabled:pointer-events-none disabled:opacity-40",
    // SVG passthrough
    "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0",
    // Aria invalid
    "aria-invalid:ring-2 aria-invalid:ring-rose-400/60 aria-invalid:border-rose-400",
  ].join(" "),
  {
    variants: {
      variant: {
        // Rich indigo → violet gradient with inner glow
        default: [
          "bg-gradient-to-b from-indigo-500 to-indigo-600",
          "text-white",
          "shadow-[0_1px_2px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.15)]",
          "hover:from-indigo-400 hover:to-indigo-500",
          "hover:shadow-[0_8px_20px_rgba(99,102,241,0.4)]",
          "focus-visible:ring-indigo-400/50",
          "dark:from-indigo-400 dark:to-indigo-500",
        ].join(" "),

        // Warm red gradient
        destructive: [
          "bg-gradient-to-b from-rose-500 to-rose-600",
          "text-white",
          "shadow-[0_1px_2px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.15)]",
          "hover:from-rose-400 hover:to-rose-500",
          "hover:shadow-[0_8px_20px_rgba(244,63,94,0.4)]",
          "focus-visible:ring-rose-400/50",
        ].join(" "),

        // Glass outline — frosted border, no fill
        outline: [
          "bg-white/60 dark:bg-white/5",
          "backdrop-blur-sm",
          "border border-zinc-200 dark:border-white/10",
          "text-zinc-800 dark:text-zinc-100",
          "shadow-[0_1px_2px_rgba(0,0,0,0.06)]",
          "hover:bg-white/90 dark:hover:bg-white/10",
          "hover:border-zinc-300 dark:hover:border-white/20",
          "hover:shadow-[0_8px_20px_rgba(0,0,0,0.08)]",
          "focus-visible:ring-zinc-300/60 dark:focus-visible:ring-white/20",
        ].join(" "),

        // Soft neutral fill
        secondary: [
          "bg-zinc-100 dark:bg-zinc-800",
          "text-zinc-700 dark:text-zinc-200",
          "shadow-[0_1px_2px_rgba(0,0,0,0.06)]",
          "hover:bg-zinc-200 dark:hover:bg-zinc-700",
          "hover:shadow-[0_8px_16px_rgba(0,0,0,0.08)]",
          "focus-visible:ring-zinc-300/60",
        ].join(" "),

        // True ghost — no background at rest
        ghost: [
          "bg-transparent text-zinc-600 dark:text-zinc-400",
          "hover:bg-zinc-100 dark:hover:bg-zinc-800",
          "hover:text-zinc-900 dark:hover:text-zinc-100",
          "hover:-translate-y-0 hover:shadow-none",
          "active:translate-y-0",
          "focus-visible:ring-zinc-300/60",
        ].join(" "),

        // Underline link
        link: [
          "bg-transparent text-indigo-600 dark:text-indigo-400",
          "underline-offset-4 hover:underline",
          "hover:-translate-y-0 hover:shadow-none",
          "active:translate-y-0",
          "focus-visible:ring-indigo-300/50",
        ].join(" "),
      },
      size: {
        default: "h-9 px-5 py-2 has-[>svg]:px-4",
        sm: "h-7 px-3.5 text-xs gap-1.5 has-[>svg]:px-2.5",
        lg: "h-11 px-7 text-base has-[>svg]:px-5",
        icon: "size-9 p-0",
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