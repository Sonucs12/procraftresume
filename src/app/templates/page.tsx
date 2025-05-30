import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { resumeTemplates } from '@/data/templates';
import type { ResumeTemplate } from '@/types';
import Image from 'next/image';
import Link from 'next/link';

export default function TemplatesPage() {
  return (
    <div className="space-y-8">
      <section className="text-center">
        <h1 className="text-4xl font-bold text-primary">Choose Your Template</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Select a professionally designed, ATS-friendly template to start building your resume.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {resumeTemplates.map((template: ResumeTemplate) => (
          <Card key={template.id} className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="p-0">
              <Image
                src={template.thumbnailUrl}
                alt={template.name}
                width={300}
                height={420}
                className="w-full h-auto object-cover aspect-[3/4.2]"
                data-ai-hint={template.dataAiHint || "resume template"}
              />
            </CardHeader>
            <CardContent className="flex-grow p-6 space-y-2">
              <CardTitle className="text-xl text-primary">{template.name}</CardTitle>
              <CardDescription>{template.description}</CardDescription>
            </CardContent>
            <CardFooter className="p-6 pt-0">
              <Button asChild className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                <Link href={`/editor/${template.id}`}>Use This Template</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </section>
    </div>
  );
}

export const metadata = {
  title: 'Resume Templates - ProCraft Resume',
  description: 'Browse our collection of professional resume templates.',
};
