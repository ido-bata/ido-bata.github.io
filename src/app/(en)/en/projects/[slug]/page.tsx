import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetailPage } from "@/components/ProjectDetailPage";
import { PROJECTS, getProject } from "@/content/projects";
import { englishPageAlternates } from "@/lib/i18n";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map(({ slug }) => ({ slug }));
}

/**
 * English twin of the Japanese project detail route
 * (`/projects/[slug]/` → `/en/projects/[slug]/`, same slugs — see the
 * locale route contract in `src/lib/i18n.ts`).
 */
export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return {
    title: project.name,
    description: project.summary,
    alternates: englishPageAlternates(`/projects/${project.slug}`),
  };
}

export default async function ProjectPageEn({ params }: ProjectPageProps) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  return <ProjectDetailPage project={project} locale="en" />;
}
