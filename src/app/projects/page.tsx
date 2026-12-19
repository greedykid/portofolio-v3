import type { Metadata } from 'next';
import { getAllProjects } from '@/common/libs/projects';
import ProjectList from '@/modules/projects/ProjectList';
import './projects.css';

export const metadata: Metadata = {
  title: 'Proyek',
  description: 'Proyek yang dibangun Rizki Arbiansyah, dari rancangan database sampai jadi website: Berkah Mulia, GEGARES, dan portofolio ini.',
};

export default function ProjectsPage() {
  return <ProjectList projects={getAllProjects().map(({ id, card }) => ({ id, card }))} />;
}
