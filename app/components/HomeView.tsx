import { Fragment } from "react";
import type { HomeContent, HomeSection } from "@/lib/content";
import type { Category, HeroSlide, Product, StoreSettings, Testimonial } from "@/lib/types";
import CategoriesView from "./CategoriesView";
import ContactSection from "./ContactSection";
import Craft from "./Craft";
import FeaturedView from "./FeaturedView";
import Features from "./Features";
import HeroView from "./HeroView";
import Instagram from "./Instagram";
import Newsletter from "./Newsletter";
import Testimonials from "./Testimonials";

export type HomeData = {
  content: HomeContent;
  store: StoreSettings;
  categories: Category[];
  products: Product[];
  slides: HeroSlide[];
  testimonials: Testimonial[];
};

/** The whole home page, in the order and with the sections set in the admin. Also used by the preview. */
export default function HomeView({ content, store, categories, products, slides, testimonials }: HomeData) {
  const section = (s: HomeSection) => {
    switch (s) {
      case "features":
        return <Features items={content.features} />;
      case "categories":
        return <CategoriesView categories={categories} title={content.categories.title} />;
      case "featured":
        return <FeaturedView products={products} content={content.featured} />;
      case "craft":
        return <Craft content={content.craft} />;
      case "testimonials":
        return testimonials.length ? <Testimonials testimonials={testimonials} title={content.testimonials.title} /> : null;
      case "contact":
        return <ContactSection store={store} content={content.contact} />;
      case "instagram":
        return <Instagram store={store} content={content.instagram} />;
      case "newsletter":
        return <Newsletter title={content.newsletter.title} text={content.newsletter.text} />;
    }
  };

  return (
    <main>
      {slides.length > 0 && <HeroView slides={slides} />}
      {content.order
        .filter((s) => !content.hidden.includes(s))
        .map((s) => (
          <Fragment key={s}>{section(s)}</Fragment>
        ))}
    </main>
  );
}
