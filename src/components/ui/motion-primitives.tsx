import type { ReactNode } from "react"
import { motion } from "motion/react"

type Direction = "up" | "down" | "left" | "right" | "none"

const getOffset = (direction: Direction, distance: number) => {
  switch (direction) {
    case "up":
      return { y: distance, x: 0 }
    case "down":
      return { y: -distance, x: 0 }
    case "left":
      return { x: distance, y: 0 }
    case "right":
      return { x: -distance, y: 0 }
    default:
      return { x: 0, y: 0 }
  }
}

type FadeInProps = {
  children: ReactNode
  delay?: number
  duration?: number
  distance?: number
  direction?: Direction
  inView?: boolean
  className?: string
}

export function FadeIn({
  children,
  delay = 0,
  duration = 0.4,
  distance = 16,
  direction = "up",
  inView = false,
  className = "",
}: FadeInProps) {
  const offset = getOffset(direction, distance)

  if (inView) {
    return (
      <motion.div
        initial={{ opacity: 0, ...offset }}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration, delay, ease: "easeOut" }}
        className={className}
      >
        {children}
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

type ScalePopProps = {
  children: ReactNode
  delay?: number
  className?: string
}

export function ScalePop({
  children,
  delay = 0.08,
  className = "",
}: ScalePopProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.78 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 20,
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
