import { useAppLanguage } from "@/i18n"

const HeroHeading = () => {
  const { t } = useAppLanguage()
  return (
    <div className="font-bold">
      <h1 className="mt-2 text-[30px] leading-[1.1] font-extrabold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(15,40,18,0.45)] sm:mt-0.5 sm:text-3xl md:text-4xl lg:text-[50px] xl:text-[64px]">
        {t("home.heroTitle")}{" "}
        <span className="block text-[#D0FFAF]">
          {t("home.heroTitleHighlight")}
        </span>
      </h1>
    </div>
  )
}

export default HeroHeading
