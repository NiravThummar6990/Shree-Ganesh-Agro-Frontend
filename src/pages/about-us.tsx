import { Link } from "react-router-dom"
import {
  ArrowRight,
  Award,
  Clock,
  Compass,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircleHeart,
  PackageCheck,
  Phone,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Sprout,
  Target,
  Truck,
} from "lucide-react"
import { motion } from "motion/react"

import PageContent from "@/components/layout/PageContent"
import PageHeader from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { FadeIn, ScalePop } from "@/components/ui/motion-primitives"
import {
  STORE_ADDRESS_TEXT,
  STORE_EMAIL,
  STORE_MAP_URL,
  STORE_PHONE_DISPLAY,
  STORE_PHONE_HREF,
  WHATSAPP_NUMBER,
  WhatsAppIcon,
} from "@/components/WhatsAppButton"
import { useAppLanguage } from "@/i18n"

const AboutUs = () => {
  const { t, isGu } = useAppLanguage()

  const stats = [
    {
      value: t("about.stats.coverageValue"),
      label: t("about.stats.coverageLabel"),
      icon: MapPin,
      iconBg: "bg-gradient-to-br from-[#276132] to-[#163B22] text-white shadow-sm",
      accentBar: "from-[#276132] via-[#3d8b4b] to-[#D9A404]",
      pillClass: "border-[#276132]/20 bg-[#EAF7DD] text-[#163B22]",
      badgeText: isGu ? "ગુજરાત" : "Gujarat",
    },
    {
      value: t("about.stats.qualityValue"),
      label: t("about.stats.qualityLabel"),
      icon: ShieldCheck,
      iconBg: "bg-gradient-to-br from-[#D9A404] to-[#B5651D] text-white shadow-sm",
      accentBar: "from-[#D9A404] via-[#e5b822] to-[#B5651D]",
      pillClass: "border-[#D9A404]/30 bg-[#FAF3E4] text-[#8A5A00]",
      badgeText: isGu ? "ચકાસાયેલ" : "Verified",
    },
    {
      value: t("about.stats.packValue"),
      label: t("about.stats.packLabel"),
      icon: PackageCheck,
      iconBg: "bg-gradient-to-br from-[#B5651D] to-[#8C4810] text-white shadow-sm",
      accentBar: "from-[#B5651D] via-[#D9A404] to-[#276132]",
      pillClass: "border-[#B5651D]/25 bg-[#FAF3E4] text-[#B5651D]",
      badgeText: isGu ? "પેકિંગ" : "Packaging",
    },
    {
      value: t("about.stats.hoursValue"),
      label: t("about.stats.hoursLabel"),
      icon: Clock,
      iconBg: "bg-gradient-to-br from-[#15803D] to-[#163B22] text-white shadow-sm",
      accentBar: "from-[#15803D] via-[#276132] to-[#D9A404]",
      pillClass: "border-[#15803D]/20 bg-[#DCFCE7] text-[#15803D]",
      badgeText: isGu ? "સહાય" : "Support",
    },
  ]

  const values = [
    {
      title: t("about.v1Title"),
      desc: t("about.v1Desc"),
      icon: ShieldCheck,
      color: "bg-[#EAF7DD] text-[#276132]",
    },
    {
      title: t("about.v2Title"),
      desc: t("about.v2Desc"),
      icon: ReceiptText,
      color: "bg-[#FAF3E4] text-[#B88600]",
    },
    {
      title: t("about.v3Title"),
      desc: t("about.v3Desc"),
      icon: MessageCircleHeart,
      color: "bg-[#EAF7DD] text-[#163B22]",
    },
    {
      title: t("about.v4Title"),
      desc: t("about.v4Desc"),
      icon: Truck,
      color: "bg-[#FAF3E4] text-[#B5651D]",
    },
  ]

  const pillars = [
    {
      num: "01",
      tag: isGu ? "અનાજ" : "Grains",
      icon: PackageCheck,
      title: t("about.pillars.grainTitle"),
      desc: t("about.pillars.grainDesc"),
      image: "/image/basmati.jpg",
      to: "/products?category=grain",
    },
    {
      num: "02",
      tag: isGu ? "બિયારણ" : "Seeds",
      icon: Sprout,
      title: t("about.pillars.seedTitle"),
      desc: t("about.pillars.seedDesc"),
      image: "/image/Ground-nuts.jpg",
      to: "/products?category=seed",
    },
    {
      num: "03",
      tag: isGu ? "કઠોળ" : "Pulses",
      icon: Award,
      title: t("about.pillars.pulseTitle"),
      desc: t("about.pillars.pulseDesc"),
      image: "/image/soyabeen.jpg",
      to: "/products?category=pulse",
    },
    {
      num: "04",
      tag: isGu ? "ઓર્ગેનિક" : "Crop Care",
      icon: Sparkles,
      title: t("about.pillars.fertilizerTitle"),
      desc: t("about.pillars.fertilizerDesc"),
      image: "/image/organic-fertilizer.jpg",
      to: "/products?category=fertilizer",
    },
  ]

  const steps = [
    {
      num: "01",
      title: t("about.process.s1Title"),
      desc: t("about.process.s1Desc"),
      icon: Award,
    },
    {
      num: "02",
      title: t("about.process.s2Title"),
      desc: t("about.process.s2Desc"),
      icon: PackageCheck,
    },
    {
      num: "03",
      title: t("about.process.s3Title"),
      desc: t("about.process.s3Desc"),
      icon: Sprout,
    },
  ]

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    t("whatsapp.defaultText")
  )}`

  return (
    <PageContent>
      <div className="bg-[#F3F7F2] px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="mx-auto max-w-6xl space-y-8 sm:space-y-10 lg:space-y-12">
          {/* 1. Hero Section */}
          <FadeIn>
            <PageHeader
              eyebrow={t("about.badge")}
              eyebrowIcon={<Sprout className="h-3.5 w-3.5" aria-hidden />}
              title={t("about.title")}
              subtitle={t("about.subtitle")}
              className="mb-0"
              actions={
                <>
                  <Button
                    render={<Link to="/products" />}
                    className="rounded-full bg-[#D9A404] px-6 py-2.5 font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
                  >
                    {t("about.shopCta")}
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Button>
                  <Button
                    render={<Link to="/contact" />}
                    variant="outline"
                    className="rounded-full border-[#276132]/30 bg-white px-6 py-2.5 font-semibold text-[#163B22] hover:bg-[#EAF7DD]"
                  >
                    {t("about.contactCta")}
                  </Button>
                </>
              }
            />
          </FadeIn>

          {/* 2. Key Highlights / Trust Stats */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {stats.map((item, idx) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={item.value}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#276132]/15 bg-white shadow-[0_8px_24px_rgba(22,59,34,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#276132]/35 hover:shadow-[0_16px_36px_rgba(22,59,34,0.12)] active:scale-[0.985]"
                >
                  <div
                    className={`h-1 w-full bg-gradient-to-r ${item.accentBar}`}
                  />

                  <Icon
                    className="pointer-events-none absolute -right-3 -bottom-3 h-20 w-20 text-[#163B22]/[0.04] transition-transform duration-500 group-hover:scale-110 group-hover:text-[#276132]/[0.08]"
                    aria-hidden
                  />

                  <div className="relative flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-transform duration-300 group-hover:scale-105 sm:h-11 sm:w-11 ${item.iconBg}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden />
                      </div>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase sm:px-2.5 sm:text-[10px] ${item.pillClass}`}
                      >
                        {item.badgeText}
                      </span>
                    </div>

                    <div className="mt-4">
                      <p className="font-heading text-lg font-extrabold tracking-tight text-[#163B22] sm:text-2xl">
                        {item.value}
                      </p>
                      <div className="my-2 h-px w-10 bg-gradient-to-r from-[#D9A404] to-transparent transition-all duration-300 group-hover:w-16" />
                      <p className="text-[11px] leading-relaxed text-[#3A3229]/75 sm:text-xs">
                        {item.label}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>

          {/* 3. Our Story + Real Shop Front Photo */}
          <FadeIn
            inView
            delay={0.06}
            className="grid grid-cols-1 items-center gap-6 rounded-2xl border border-[#276132]/15 bg-white p-5 shadow-[0_10px_35px_rgba(22,59,34,0.08)] sm:p-7 lg:grid-cols-12 lg:gap-8 lg:p-8"
          >
            <div className="space-y-5 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-semibold tracking-[0.2em] text-[#B5651D] uppercase">
                    {t("about.storyBadge")}
                  </span>
                  <h2 className="mt-1 font-heading text-2xl leading-snug font-semibold text-[#163B22] sm:text-3xl">
                    {t("about.storyTitle")}
                  </h2>
                </div>

                <ScalePop delay={0.14} className="shrink-0">
                  <div className="flex h-20 w-20 rotate-[-6deg] flex-col items-center justify-center rounded-full border-2 border-dashed border-[#B5651D] bg-[#FAF3E4]/70 text-center text-[#B5651D]">
                    <span className="text-[9px] font-bold tracking-wide uppercase">
                      {isGu ? "ખેતર થી" : "Farm to"}
                    </span>
                    <span className="text-[9px] font-bold tracking-wide uppercase">
                      {isGu ? "ઘર સુધી" : "Table"}
                    </span>
                    <span className="mt-0.5 font-heading text-[11px] font-bold text-[#163B22]">
                      {t("brand.shortName")}
                    </span>
                  </div>
                </ScalePop>
              </div>

              <div className="space-y-3.5 text-sm leading-relaxed text-[#3A3229]/85 sm:text-base">
                <p>{t("about.storyP1")}</p>
                <p>{t("about.storyP2")}</p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <span className="rounded-full bg-[#EAF7DD] px-3.5 py-1.5 text-xs font-semibold text-[#163B22]">
                  {isGu
                    ? "ધારગણી, અમરેલી (ગુજરાત)"
                    : "Dhargani, Amreli (Gujarat)"}
                </span>
                <span className="rounded-full bg-[#FAF3E4] px-3.5 py-1.5 text-xs font-semibold text-[#8A6A00]">
                  {isGu ? "જીએસટી પાકું બિલ" : "GST Tax Invoice"}
                </span>
                <span className="rounded-full bg-[#F3F7F2] px-3.5 py-1.5 text-xs font-semibold text-[#276132]">
                  {isGu ? "ગુજરાતી & English" : "Bilingual Support"}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-[#276132]/20 bg-[#163B22] shadow-md">
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#FAF3E4]">
                  <img
                    src="/image/shop-front.jpg"
                    alt={`${t("brand.name")} — ${STORE_ADDRESS_TEXT}`}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-[#D9A404]/40 bg-[#163B22] px-4 py-3 text-white">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-semibold text-[#D9A404] sm:text-base">
                      {t("brand.name")}
                    </p>
                    <p className="truncate text-xs text-white/80">
                      {STORE_ADDRESS_TEXT}
                    </p>
                  </div>
                  <a
                    href={STORE_MAP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#D9A404] hover:text-[#163B22]"
                  >
                    <MapPin className="h-3 w-3" />
                    <span>{isGu ? "નકશો" : "Map"}</span>
                  </a>
                </div>
              </div>
            </div>
          </FadeIn>

          {/* 4. Mission & Vision */}
          <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
            <FadeIn
              inView
              delay={0.05}
              className="flex h-full flex-col rounded-2xl border border-[#276132]/15 bg-white p-6 shadow-sm sm:p-7"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF7DD] text-[#276132]">
                <Target className="h-5 w-5" />
              </div>
              <span className="text-[11px] font-semibold tracking-widest text-[#B5651D] uppercase">
                {t("about.missionBadge")}
              </span>
              <h2 className="mt-1 font-heading text-2xl font-semibold text-[#163B22]">
                {t("about.missionTitle")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#3A3229]/80 sm:text-base">
                {t("about.missionDesc")}
              </p>
            </FadeIn>

            <FadeIn
              inView
              delay={0.1}
              className="flex h-full flex-col rounded-2xl border border-[#276132]/15 bg-gradient-to-br from-[#163B22] to-[#276132] p-6 text-white shadow-sm sm:p-7"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-[#D9A404]">
                <Compass className="h-5 w-5" />
              </div>
              <span className="text-[11px] font-semibold tracking-widest text-[#D9A404] uppercase">
                {t("about.missionBadge")}
              </span>
              <h2 className="mt-1 font-heading text-2xl font-semibold text-white">
                {t("about.visionTitle")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
                {t("about.visionDesc")}
              </p>
            </FadeIn>
          </div>

          {/* 5. What We Supply (Core Catalogue Categories) */}
          <section className="space-y-6 sm:space-y-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B5651D]/25 bg-[#FAF3E4] px-3.5 py-1 text-[11px] font-semibold tracking-[0.2em] text-[#B5651D] uppercase">
                <Sprout className="h-3.5 w-3.5" aria-hidden />
                {t("about.offerBadge")}
              </span>
              <h2 className="mt-3 font-heading text-2xl font-bold text-[#163B22] sm:text-3xl lg:text-4xl">
                {t("about.offerTitle")}
              </h2>
              <div
                className="mx-auto my-3 flex items-center justify-center gap-2"
                aria-hidden="true"
              >
                <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
                <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
                <span className="h-5 w-5 rounded-full border border-dashed border-[#276132]" />
                <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
                <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              </div>
              <p className="text-sm leading-relaxed text-[#3A3229]/75 sm:text-base">
                {t("about.offerSubtitle")}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {pillars.map((item, idx) => {
                const Icon = item.icon
                return (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: idx * 0.06 }}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.985 }}
                    className="h-full"
                  >
                    <Link
                      to={item.to}
                      className="group flex h-full flex-col overflow-hidden rounded-lg border border-[#276132]/15 bg-white shadow-[0_8px_24px_rgba(22,59,34,0.07)] transition-all duration-300 hover:border-[#276132]/35 hover:shadow-[0_16px_36px_rgba(22,59,34,0.14)] active:shadow-lg"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#163B22]">
                        <img
                          src={item.image}
                          alt={item.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108 group-active:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d2614]/85 via-[#0d2614]/20 to-black/15" />

                        {/* Top Corner Pills */}
                        <div className="absolute inset-x-2 top-2 flex items-center justify-between gap-1.5 sm:inset-x-3 sm:top-3 sm:gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#163B22]/85 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-[11px]">
                            <Icon className="h-2.5 w-2.5 text-[#D9A404] sm:h-3 sm:w-3" aria-hidden />
                            {item.tag}
                          </span>
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-[#163B22] shadow-sm transition-all duration-300 group-hover:bg-[#D9A404] group-hover:rotate-[-12deg] sm:h-7 sm:w-7">
                            <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden />
                          </span>
                        </div>

                        {/* Bottom Image Title Anchor */}
                        <div className="absolute inset-x-2.5 bottom-2 flex items-end justify-between gap-1.5 sm:inset-x-3.5 sm:bottom-3 sm:gap-2">
                          <h3 className="font-heading text-sm leading-snug font-bold text-white drop-shadow-sm sm:text-lg">
                            {item.title}
                          </h3>
                          <span className="hidden font-mono text-xs font-bold text-[#D9A404]/95 sm:inline">
                            {item.num}
                          </span>
                        </div>
                      </div>

                      <div className="h-1 w-full bg-gradient-to-r from-[#276132] via-[#D9A404] to-[#276132]" />

                      <div className="flex flex-1 flex-col justify-between gap-3 p-3 sm:gap-4 sm:p-5">
                        <p className="text-[11px] leading-relaxed text-[#3A3229]/80 sm:text-sm">
                          {item.desc}
                        </p>

                        <span className="inline-flex w-full items-center justify-between gap-1 rounded-md border border-[#276132]/20 bg-[#F3F7F2] px-2.5 py-1.5 text-[11px] font-semibold text-[#163B22] transition-all duration-200 group-hover:border-[#163B22] group-hover:bg-[#163B22] group-hover:text-white sm:px-3.5 sm:py-2 sm:text-xs">
                          <span className="truncate">{t("home.exploreProducts")}</span>
                          <ArrowRight className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover:translate-x-1 sm:h-3.5 sm:w-3.5" />
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                )
              })}
            </div>
          </section>

          {/* 6. What We Stand For (Core Values) */}
          <section className="space-y-5 sm:space-y-6">
            <div className="text-center">
              <h2 className="font-heading text-2xl font-semibold text-[#163B22] sm:text-3xl">
                {t("about.valuesTitle")}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
              {values.map((val, idx) => {
                const Icon = val.icon
                return (
                  <motion.div
                    key={val.title}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.3, delay: idx * 0.06 }}
                    className="flex h-full flex-col rounded-2xl border border-[#276132]/15 bg-white p-5 shadow-[0_6px_22px_rgba(22,59,34,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#276132]/35 hover:shadow-[0_14px_30px_rgba(22,59,34,0.1)] sm:p-6"
                  >
                    <div
                      className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ring-[#276132]/10 ${val.color}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-heading text-lg font-semibold text-[#163B22]">
                      {val.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#3A3229]/75">
                      {val.desc}
                    </p>
                  </motion.div>
                )
              })}
            </div>
          </section>

          {/* 7. How It Works (Quality & Fulfillment Process) */}
          <section className="rounded-2xl border border-[#276132]/15 bg-white p-5 shadow-sm sm:p-7 lg:p-8">
            <div className="mb-6 text-center sm:mb-8">
              <span className="text-xs font-semibold tracking-[0.2em] text-[#B5651D] uppercase">
                {t("about.processBadge")}
              </span>
              <h2 className="mt-1 font-heading text-2xl font-semibold text-[#163B22] sm:text-3xl">
                {t("about.processTitle")}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3">
              {steps.map((step) => {
                const Icon = step.icon
                return (
                  <div
                    key={step.num}
                    className="flex h-full flex-col rounded-2xl border border-[#276132]/15 bg-[#F7FAF6] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#276132]/30 hover:bg-white hover:shadow-md sm:p-6"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#163B22] text-[#D9A404] shadow-xs">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-[#EAF7DD] px-3 py-1 font-mono text-xs font-bold text-[#163B22]">
                        {isGu ? `પગલું ${step.num}` : `Step ${step.num}`}
                      </span>
                    </div>
                    <h3 className="font-heading text-lg font-semibold text-[#163B22]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#3A3229]/75">
                      {step.desc}
                    </p>
                  </div>
                )
              })}
            </div>
          </section>

          {/* 8. Visit Our Store / Direct Contact Footer Card */}
          <FadeIn
            inView
            className="overflow-hidden rounded-2xl border border-[#276132]/20 bg-white shadow-[0_12px_36px_rgba(22,59,34,0.08)]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
                <div>
                  <span className="text-xs font-semibold tracking-[0.2em] text-[#B5651D] uppercase">
                    {t("about.storeBadge")}
                  </span>
                  <h2 className="mt-1 font-heading text-2xl font-semibold text-[#163B22] sm:text-3xl">
                    {t("about.visitTitle")}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#3A3229]/75 sm:text-base">
                    {t("about.storeSub")}
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <a
                      href={STORE_MAP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-full items-start gap-3 rounded-xl border border-[#276132]/15 bg-[#F7FAF6] p-4 transition-colors hover:border-[#276132]/40 hover:bg-[#EAF7DD]/60"
                    >
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#276132]" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#163B22]">
                          {t("contact.addressLabel")}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#3A3229]/80">
                          {STORE_ADDRESS_TEXT}
                        </p>
                        <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#276132]">
                          {t("contact.openMaps")}
                          <ExternalLink className="h-3 w-3" />
                        </span>
                      </div>
                    </a>

                    <a
                      href={STORE_PHONE_HREF}
                      className="flex h-full items-start gap-3 rounded-xl border border-[#276132]/15 bg-[#F7FAF6] p-4 transition-colors hover:border-[#276132]/40 hover:bg-[#EAF7DD]/60"
                    >
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#276132]" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#163B22]">
                          {t("contact.phoneLabel")}
                        </p>
                        <p className="mt-1 font-mono text-xs font-semibold text-[#163B22]">
                          {STORE_PHONE_DISPLAY}
                        </p>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-[#3A3229]/70">
                          {t("contact.hoursValue")}
                        </p>
                      </div>
                    </a>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#276132]/10 pt-4 text-xs text-[#3A3229]/80">
                  <a
                    href={`mailto:${STORE_EMAIL}`}
                    className="inline-flex items-center gap-1.5 font-mono font-medium text-[#163B22] underline decoration-[#D9A404] decoration-2 underline-offset-4 hover:text-[#276132]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#276132]" />
                    {STORE_EMAIL}
                  </a>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-6 bg-[#163B22] p-6 text-white sm:p-8 lg:col-span-5">
                <div>
                  <h3 className="font-heading text-xl font-semibold text-[#D9A404]">
                    {isGu
                      ? "ખેતી માટે તાત્કાલિક મદદ જોઈએ છે?"
                      : "Need Quick Crop or Order Help?"}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/80">
                    {t("about.visitDesc")}
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1EB958]"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    {t("contact.whatsappBtn")}
                  </a>

                  <Button
                    render={<Link to="/chat" />}
                    variant="outline"
                    className="rounded-full border-[#D9A404]/60 bg-white/10 font-semibold text-white hover:bg-[#D9A404] hover:text-[#163B22]"
                  >
                    <Sparkles className="mr-1.5 h-4 w-4 text-[#D9A404]" />
                    {t("about.aiCta")}
                  </Button>

                  <Button
                    render={<Link to="/products" />}
                    className="rounded-full bg-[#D9A404] font-bold text-[#163B22] hover:bg-white"
                  >
                    {t("about.shopCta")}
                  </Button>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </PageContent>
  )
}

export default AboutUs
