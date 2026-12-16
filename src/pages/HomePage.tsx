import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "motion/react";
import SceneCanvas from "@/components/canvas/SceneCanvas";
import { useChat } from "@/components/chat/chat-context";
import { ChatProvider } from "@/components/chat/ChatContext";
import ChatDock from "@/components/chat/ChatDock";
import AboutSlider from "@/components/dom/AboutSlider";
import HeroWorkflow from "@/components/dom/HeroWorkflow";
import Nav from "@/components/dom/Nav";
import Reveal from "@/components/dom/Reveal";
import ServiceVisual from "@/components/dom/ServiceVisual";
import DreiFooter from "@/components/footer/DreiFooter";
import GallerySection from "@/components/gallery/GallerySection";
import IntroSection from "@/components/intro/IntroSection";
import { services } from "@/content/site";

gsap.registerPlugin(ScrollTrigger);

function HomePageContent() {
  const reducedMotion = useReducedMotion();
  const { isSideChatDocked } = useChat();

  // Keep ScrollTrigger measurements accurate after the side chat opens or closes.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, reducedMotion ? 20 : 580);
    return () => window.clearTimeout(timer);
  }, [isSideChatDocked, reducedMotion]);

  return (
    <div className="isolate">
      {!reducedMotion && <SceneCanvas />}
      <Nav />

      <div
        className={`transition-[margin-right] duration-[560ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isSideChatDocked ? "lg:mr-[var(--chat-sidebar-w)]" : "lg:mr-0"
        }`}
      >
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
      </div>

      <ChatDock />
    </div>
  );
}

export default function HomePage() {
  return (
    <ChatProvider>
      <HomePageContent />
    </ChatProvider>
  );
}
