import { useAppLanguage } from "@/i18n"

const HeroSubHeading = () => {
  const { t } = useAppLanguage()
  return (
    <div className="max-w-md text-sm leading-relaxed font-medium text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] sm:text-base md:max-w-lg md:text-base lg:text-lg">
      {t("home.heroSubtitle")}
    </div>
  )
}

export default HeroSubHeading
