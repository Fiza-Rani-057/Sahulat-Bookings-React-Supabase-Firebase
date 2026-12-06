import Navbar from "../Components/Navbar";
import Hero from "../Components/Hero";
import AboutSection from "../Components/About";
import ServicesSection from "../Components/Service";
import FaqSection from "../Components/Faq";
import EmergencyBanner from "../Components/Banner";
import Testimonials from "../Components/Testominals";
import Footer from "../Components/Footer";

function Main({ onBookClick }) {
  return (
    <>
      <Navbar onBookClick={onBookClick} />
      <Hero />
      <AboutSection />
      <ServicesSection />
      <FaqSection />
      <EmergencyBanner />
      <Testimonials />
      <Footer />
    </>
  );
}

export default Main;