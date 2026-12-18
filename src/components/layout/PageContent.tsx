import type { ReactNode } from "react"
import { motion } from "motion/react"

interface PageContentProps {
  children: ReactNode
  className?: string
}

const PageContent = ({ children, className = "" }: PageContentProps) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: "easeOut" }}
      className={`bg-[#F3F7F2] ${className}`}
    >
      <div className="mx-auto max-w-6xl">{children}</div>
    </motion.section>
  )
}

export default PageContent
