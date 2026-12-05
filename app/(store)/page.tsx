import HomeView from "@/app/components/HomeView";
import { getCatalog, getHeroSlides, getPageContent, getSettings, getTestimonials } from "@/lib/server/catalog";

// Everything on this page is edited in the admin panel: Pages (text, photos,
// section order), Hero Slides, Products (Featured), Categories and Reviews.
export default async function Home() {
  const [{ home }, { store }, { categories, products }, slides, testimonials] = await Promise.all([
    getPageContent(),
    getSettings(),
    getCatalog(),
    getHeroSlides(),
    getTestimonials(),
  ]);
  return (
    <HomeView
      content={home}
      store={store}
      categories={categories}
      products={products}
      slides={slides}
      testimonials={testimonials}
    />
  );
}
