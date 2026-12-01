import { Link } from "react-router-dom"
import { Home } from "lucide-react"

const NotFound = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#132c19] px-4 py-16">
      {/* 404 Badge */}
      <span className="mb-4 rounded-full bg-[#276132] px-4 py-2 text-xs font-bold tracking-widest text-[#D0FFAF] uppercase sm:text-sm">
        404 Not Found
      </span>
      {/* Big 404 Heading */}
      <h1 className="text-6xl leading-tight font-extrabold text-white sm:text-7xl">
        Oops!
      </h1>
      <h2 className="mt-2 text-2xl font-bold text-[#D0FFAF] sm:text-3xl">
        Page Not Found
      </h2>
      {/* Description */}
      <p className="mt-4 max-w-xl text-center text-base text-white/70">
        Sorry, we couldn't find the page you were looking for. It might have
        been removed, renamed, or does not exist.
      </p>
      {/* Watermark 404 */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 opacity-5 select-none">
        <span className="text-[180px] font-extrabold text-white sm:text-[260px] md:text-[300px]">
          404
        </span>
      </div>
      {/* Actions */}
      <div className="mt-8 flex flex-col gap-4 sm:flex-row">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-semibold text-[#194023] shadow transition duration-300 hover:scale-105 hover:bg-[#D0FFAF]"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </div>
  )
}

export default NotFound
