import { useReducedMotion } from "motion/react";
import SceneCanvas from "@/components/canvas/SceneCanvas";
import AboutSlider from "@/components/dom/AboutSlider";
import HeroWorkflow from "@/components/dom/HeroWorkflow";
import Reveal from "@/components/dom/Reveal";
import ServiceVisual from "@/components/dom/ServiceVisual";
import StickyCta from "@/components/dom/StickyCta";
import DreiFooter from "@/components/footer/DreiFooter";
import GallerySection from "@/components/gallery/GallerySection";
import IntroSection from "@/components/intro/IntroSection";
import Nav from "@/components/dom/Nav";
import { services } from "@/content/site";

export default function HomePage() {
  const reducedMotion = useReducedMotion();

  return (
    <div className="isolate">
      {!reducedMotion && <SceneCanvas />}
      <Nav />
      <main id="home">
        <section className="hero-section">
          <div className="portfolio-wrap hero-grid">
            <div>
              <p className="section-label">Independent AI & software engineering</p>
              <h1>AI agents, websites & apps <em>built for your business.</em></h1>
              <p className="intro-copy">Independent engineer building custom AI agents, web apps, and automated business workflows.</p>
              <div className="hero-actions">
                <a className="portfolio-button" href="#contact">Discuss your project</a>
                <a className="portfolio-button secondary-button" href="#services">Explore services</a>
              </div>
            </div>

            <HeroWorkflow />
          </div>
        </section>

        <div className="services-and-experience">
          <section id="services" className="portfolio-section portfolio-wrap">
            <Reveal>
              <p className="section-label">Services</p>
              <h2>Build, launch, and run your software.</h2>
              <div className="service-grid">
                {services.map((service) => (
                  <article key={service.title} className="service-card group">
                    <ServiceVisual kind={service.visual} />
                    <p className="section-label">{service.label}</p>
                    <h3>{service.title}</h3>
                    <p>{service.body}</p>
                    <p className="service-examples">{service.examples}</p>
                  </article>
                ))}
              </div>
              {!reducedMotion && (
                <a className="portfolio-button secondary-button mt-8" href="#projects">Explore the 3D gallery</a>
              )}
            </Reveal>
          </section>
          {!reducedMotion && (
            <div id="projects" className="experience-stage">
              <IntroSection />
              <GallerySection />
            </div>
          )}
        </div>
        <AboutSlider />
      </main>
      <DreiFooter />
      <StickyCta />
    </div>
  );
}
