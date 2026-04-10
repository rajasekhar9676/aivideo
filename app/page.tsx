import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import LandingPrompt from "@/components/LandingPrompt";
import Features from "@/components/Features";
import Examples from "@/components/Examples";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <div className="relative -mt-24 pb-32 px-4">
          <LandingPrompt />
        </div>
        <Features />
        <Examples />
        <Footer />
      </main>
    </>
  );
}
