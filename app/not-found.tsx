import Link from "next/link";
import StoreShell from "./components/StoreShell";

export default function NotFound() {
  return (
    <StoreShell>
    <main className="container-site grid min-h-[60vh] place-items-center py-16 text-center">
      <div>
        <p className="font-serif text-[clamp(4rem,3rem+5vw,8rem)] font-semibold leading-none text-leather/80">404</p>
        <h1 className="mt-4 font-serif text-h2 font-semibold">Page not found</h1>
        <p className="mx-auto mt-3 text-muted">
          The page you are looking for may have moved or no longer exists.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/shop"
            className="inline-flex min-h-12 items-center rounded-md bg-forest px-6 font-semibold text-white hover:bg-forest-dark"
          >
            Shop All Products
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center rounded-md border-2 border-forest px-6 font-semibold text-forest hover:bg-forest hover:text-white"
          >
            Go to Home
          </Link>
        </div>
      </div>
    </main>
    </StoreShell>
  );
}
