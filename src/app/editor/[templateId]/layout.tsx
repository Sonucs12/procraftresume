
import type { Metadata, ResolvingMetadata } from 'next';
import { resumeTemplates } from '@/data/templates';

type EditorLayoutProps = {
  params: { templateId: string };
  children: React.ReactNode;
};

export async function generateMetadata(
  { params }: EditorLayoutProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const templateId = params.templateId;
  const template = resumeTemplates.find(t => t.id === templateId);

  if (!template) {
    return {
      title: 'Resume Editor - ProCraft Resume',
      description: 'Edit your professional resume using a selected template.',
    };
  }

  return {
    title: `Editing: ${template.name} - ProCraft Resume`,
    description: `Customize the ${template.name} resume template. ${template.description}`,
    alternates: {
      canonical: `/editor/${template.id}`,
    },
  };
}

export default function EditorLayout({ children }: EditorLayoutProps) {
  return <>{children}</>;
}
