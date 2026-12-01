import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Nav from "@/components/dom/Nav";
import { getProject } from "@/content/projects";
import { site } from "@/content/site";
import NotFoundPage from "./NotFoundPage";

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const project = id ? getProject(id) : undefined;

  useEffect(() => {
    if (project) {
      document.title = `${project.title} · ${site.name}`;
    }
  }, [project]);

  if (!project) {
    return <NotFoundPage />;
  }

  return (
    <>
      <Nav />
      <main className="portfolio-wrap portfolio-section example-detail pt-28 md:pt-32">
        <Link className="back-link" to="/#services">Back to services</Link>
        <p className="section-label">Illustrative use case</p>
        <h1>{project.title}</h1>
        <p className="intro-copy">{project.summary}</p>
        <ul className="example-tags">
          {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
        </ul>
        <div className="example-description">
          {project.description.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        <Link className="portfolio-button" to="/#contact">Discuss a similar project</Link>
      </main>
    </>
  );
}
