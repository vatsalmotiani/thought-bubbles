import InfiniteScroller from "@/components/InfiniteScroller";
import Footer from "@/components/Footer";
import CardHeroSection from "@/components/CardHeroSection";
import HeroTextScaler from "@/components/ScaleHero";
import BottomCTAPopup from "@/components/BottomCTA";
import MinimalCountdown from "@/components/MinimalCountdown";

export default function Home() {
  return (
    <main className='flex flex-col'>
      <BottomCTAPopup />
      <HeroTextScaler />
      <CardHeroSection />
      <MinimalCountdown />
      {/* "Our Work" section hidden until case studies are ready (see WorkDisplayTiles). */}
      <section id='contact'>
        <InfiniteScroller text={"Get In Touch"} />
        <Footer />
      </section>
    </main>
  );
}
