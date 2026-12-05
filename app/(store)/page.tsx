import Categories from "./components/Categories";
import Craft from "./components/Craft";
import FeaturedCollection from "./components/FeaturedCollection";
import Features from "./components/Features";
import Hero from "./components/Hero";
import Instagram from "./components/Instagram";
import Newsletter from "./components/Newsletter";
import Testimonials from "./components/Testimonials";

export default function Home() {
  return (
    <main>
      <Hero />
      <Features />
      <Categories />
      <FeaturedCollection />
      <Craft />
      <Testimonials />
      <Instagram />
      <Newsletter />
    </main>
  );
}
