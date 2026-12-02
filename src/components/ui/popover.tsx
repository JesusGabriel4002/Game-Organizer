import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { cn, popupPadding } from "@/lib/utils";

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;

export function PopoverContent({
  className,
  align = "start",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align={align}
        sideOffset={sideOffset}
        collisionPadding={popupPadding()}
        className={cn("z-50 w-64 max-w-[calc(100vw-1rem)] rounded-md border border-border bg-popover p-2 shadow-lg outline-none", className)}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}
