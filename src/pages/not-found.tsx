import { Link } from "react-router-dom"
import { Home } from "lucide-react"

const NotFound = () => {
  return (
    <div className="relative flex min-h-[75vh] flex-col items-center justify-center overflow-hidden bg-[#163B22] px-4 py-16">
      <span className="mb-4 rounded-full bg-[#276132] px-4 py-2 text-xs font-bold tracking-widest text-[#D6F2C2] uppercase sm:text-sm">
        404 Not Found
      </span>

      <h1 className="font-heading text-6xl leading-tight font-extrabold text-white sm:text-7xl">
        Oops!
      </h1>

      <h2 className="mt-2 font-heading text-2xl font-bold text-[#D9A404] sm:text-3xl">
        Page Not Found
      </h2>

      <p className="mt-4 max-w-xl text-center text-base text-white/75">
        Sorry, we couldn&apos;t find the page you were looking for. It might
        have been removed, renamed, or does not exist.
      </p>

      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 select-none">
        <span className="text-[180px] font-extrabold text-white sm:text-[260px] md:text-[300px]">
          404
        </span>
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 rounded-full bg-[#D9A404] px-7 py-3 text-sm font-bold text-[#163B22] shadow transition duration-300 hover:bg-white"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </div>
  )
}

export default NotFound
