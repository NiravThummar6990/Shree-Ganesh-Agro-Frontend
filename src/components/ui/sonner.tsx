import { Toaster as Sonner, type ToasterProps } from "sonner"
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from "lucide-react"

import { useTheme } from "@/components/theme-provider"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme } = useTheme()
  const resolvedTheme: ToasterProps["theme"] =
    theme === "dark" ? "dark" : "light"

  return (
    <Sonner
      theme={resolvedTheme}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 text-[#276132]" />,
        info: <InfoIcon className="size-4 text-[#276132]" />,
        warning: <TriangleAlertIcon className="size-4 text-[#D9A404]" />,
        error: <OctagonXIcon className="size-4 text-[#C1440E]" />,
        loading: <Loader2Icon className="size-4 animate-spin text-[#276132]" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "font-sans shadow-lg",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
