import { cn } from "cn"
import React from "react"

export function Container({
  children,
  className,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(`container mx-auto max-w-3xl px-4`, className)}
      {...props}
    >
      {children}
    </section>
  )
}
