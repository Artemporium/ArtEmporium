import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchFromUrl, SearchView } from "./SearchView";

export const metadata: Metadata = {
  title: "Search | Art Emporium",
  robots: { index: false },
};

export default function SearchPage() {
  return (
    <main>
      {/* The query comes from the URL (?q=), which is only known in the browser. */}
      <Suspense fallback={<SearchView query="" />}>
        <SearchFromUrl />
      </Suspense>
    </main>
  );
}
