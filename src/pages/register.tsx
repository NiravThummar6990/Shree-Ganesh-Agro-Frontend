import { motion } from "motion/react"

import { GravityStarsBackground } from "@/components/animate-ui/components/backgrounds/gravity-stars"
import { SignupForm } from "@/components/signup-form"

export default function Registration() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B1F13] bg-gradient-to-br from-[#0B1F13] via-[#132A1B] to-[#1F3D23] p-4 md:p-10">
      {/* Same warm glow accents as Login — turmeric top-right, terracotta
          bottom-left — so the auth pages feel like one pair, not two. */}
      <div className="pointer-events-none absolute -top-32 -right-32 z-0 h-96 w-96 rounded-full bg-[#D9A404] opacity-20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 z-0 h-76 w-96 rounded-full bg-[#B5651D] opacity-20 blur-[120px]" />

      <GravityStarsBackground
        starsSize={2.5}
        starsOpacity={0.8}
        className="absolute inset-0 z-[1] text-white"
      />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative z-10 w-full max-w-sm md:max-w-4xl"
      >
        <SignupForm />
      </motion.div>
    </div>
  )
}
