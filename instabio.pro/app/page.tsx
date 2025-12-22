import { Navbar } from "../components/landing/Navbar";
import { Hero } from "../components/landing/Hero";
import { Features } from "../components/landing/Features";
import { PreviewMockup } from "../components/landing/PreviewMockup";
import { Pricing } from "../components/landing/Pricing";
import { Footer } from "../components/landing/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white selection:bg-purple-500/30">
      <Navbar />
      <Hero />
      <PreviewMockup />
      <Features />
      <Pricing />
      <Footer />
    </main>
  );
}
