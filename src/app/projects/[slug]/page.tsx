import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllProjects, getProjectBySlug } from '@/common/libs/projects';
import ProjectStory from '@/modules/projects/ProjectStory';
import '../projects.css';

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

/** Alamat di luar daftar langsung dijawab 404. */
export const dynamicParams = false;

export async function generateStaticParams() {
  const projects = getAllProjects();
  return projects.map((project) => ({ slug: project.id }));
}

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};
  return {
    title: `${project.title}: Portfolio Case Study`,
    description: project.description,
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const all = getAllProjects();
  const i = all.findIndex((p) => p.id === slug);
  if (i < 0) notFound();
  const { id, card } = all[(i + 1) % all.length];

  return <ProjectStory key={slug} project={all[i]} no={i + 1} total={all.length} next={{ id, card }} />;
}
