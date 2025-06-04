import type { Metadata } from 'next';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Edit3, FileDown, LayoutGrid, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: 'ProCraft Resume - AI-Powered Professional Resume Builder',
  description: 'Build, optimize, and download professional resumes with ProCraft Resume. Choose from ATS-friendly templates and get AI-powered suggestions to land your dream job.',
};

const features = [
  {
    icon: <Edit3 className="h-10 w-10 text-primary" />,
    title: "Real-time Editor",
    description: "Modify templates with word-processing level fidelity. Your layout adjusts in real time as you edit.",
  },
  {
    icon: <LayoutGrid className="h-10 w-10 text-primary" />,
    title: "Template Gallery",
    description: "Choose from a wide selection of modern, professional, and ATS-friendly resume templates.",
  },
  {
    icon: <FileDown className="h-10 w-10 text-primary" />,
    title: "HD PDF Export",
    description: "Download your resume in a crisp, high-resolution PDF format, perfect for printing or online submission.",
  },
  {
    icon: <Sparkles className="h-10 w-10 text-primary" />,
    title: "AI Resume Optimizer",
    description: "Get AI-powered suggestions to improve your resume's wording, structure, and overall impact.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col items-center text-center space-y-12">
      {/* Hero Section */}
      <section className="w-full py-12 md:py-20 lg:py-28 bg-secondary rounded-lg shadow">
        <div className="container px-4 md:px-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
            <div className="flex flex-col justify-center space-y-4 text-left">
              <div className="space-y-2">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none text-primary">
                  Craft Your Future with ProCraft Resume
                </h1>
                <p className="max-w-[600px] text-muted-foreground md:text-xl">
                  Build stunning, professional resumes in minutes. Our intuitive editor, diverse templates, and AI-powered optimization tools help you land your dream job.
                </p>
              </div>
              <div className="flex flex-col gap-2 min-[400px]:flex-row">
                <Button size="lg" asChild>
                  <Link href="/templates">Browse Templates</Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/editor/ats-friendly-classic">Start Editing (Demo)</Link>
                </Button>
              </div>
            </div>
            <Image
              src="https://placehold.co/600x400.png"
              width="600"
              height="400"
              alt="Hero Resume"
              data-ai-hint="resume editing interface"
              className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last lg:aspect-square shadow-lg"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="w-full max-w-5xl space-y-8">
        <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl text-primary">Why Choose ProCraft Resume?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature) => (
            <Card key={feature.title} className="text-left shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader className="flex flex-row items-center gap-4 pb-2">
                {feature.icon}
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
