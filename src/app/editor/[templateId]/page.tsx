'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import type { ResumeTemplate } from '@/types';
import { resumeTemplates } from '@/data/templates';
import ResumeEditor from '@/components/editor/ResumeEditor';
import AiOptimizer from '@/components/AiOptimizer';
import { Button } from '@/components/ui/button';
import { Download, ArrowLeft, Share2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function EditorPage() {
  const router = useRouter();
  const params = useParams();
  const templateId = params.templateId as string;
  const { toast } = useToast();

  const [template, setTemplate] = useState<ResumeTemplate | null>(null);
  const [resumeContent, setResumeContent] = useState<string>('');
  const [isMounted, setIsMounted] = useState(false); // To prevent hydration errors with editor

  useEffect(() => {
    setIsMounted(true);
    const foundTemplate = resumeTemplates.find(t => t.id === templateId);
    if (foundTemplate) {
      setTemplate(foundTemplate);
      setResumeContent(foundTemplate.initialContent);
    } else {
      // Handle template not found, e.g., redirect or show error
      toast({ title: "Template not found", description: "Redirecting to templates page.", variant: "destructive" });
      router.push('/templates');
    }
  }, [templateId, router, toast]);

  const handleContentChange = useCallback((newContent: string) => {
    setResumeContent(newContent);
  }, []);
  
  const handleOptimizedResume = useCallback((optimizedHtml: string) => {
    setResumeContent(optimizedHtml); // This will update ResumeEditor via its initialContent prop
  }, []);

  const handleDownloadPdf = () => {
    toast({
      title: 'PDF Download Initiated',
      description: 'Your resume is being prepared for download.',
    });
    // This is a simplified version. For true HD PDF like MS Word,
    // a more robust solution (e.g., react-pdf, Puppeteer on server) would be needed.
    // window.print() allows users to "Save as PDF" which preserves layout reasonably well.
    
    // Create a temporary printable iframe
    const printableIframe = document.createElement('iframe');
    printableIframe.style.position = 'fixed';
    printableIframe.style.width = '0';
    printableIframe.style.height = '0';
    printableIframe.style.border = 'none';
    document.body.appendChild(printableIframe);

    const iframeDoc = printableIframe.contentWindow?.document;
    if (iframeDoc) {
      iframeDoc.open();
      iframeDoc.write(`
        <html>
          <head>
            <title>ProCraft Resume</title>
            <style>
              body { font-family: var(--font-geist-sans), Arial, sans-serif; margin: 20px; }
              /* Basic styling for contentEditable elements from globals.css, refined */
              h1 { font-size: 2em; font-weight: bold; margin-top: 0.67em; margin-bottom: 0.67em; }
              h2 { font-size: 1.5em; font-weight: bold; margin-top: 0.83em; margin-bottom: 0.83em; }
              h3 { font-size: 1.17em; font-weight: bold; margin-top: 1em; margin-bottom: 1em; }
              p { margin-top: 1em; margin-bottom: 1em; line-height: 1.6; }
              ul, ol { margin-top: 1em; margin-bottom: 1em; padding-left: 40px; }
              li { margin-bottom: 0.5em; }
              hr { border: none; border-top: 1px solid #ccc; margin: 1em 0; }
              strong { font-weight: bold; }
              em { font-style: italic; }
              /* Add more styles as needed to match editor-content */
            </style>
          </head>
          <body>
            ${resumeContent}
          </body>
        </html>
      `);
      iframeDoc.close();
      
      printableIframe.contentWindow?.focus();
      printableIframe.contentWindow?.print();
    }
    // Clean up the iframe after printing
    setTimeout(() => {
      document.body.removeChild(printableIframe);
    }, 1000); // Delay to ensure print dialog is handled
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My ProCraft Resume',
          text: 'Check out my resume created with ProCraft Resume!',
          url: window.location.href, // Shares the current editor URL
        });
        toast({ title: 'Shared successfully!' });
      } catch (error) {
        toast({ title: 'Sharing failed', description: (error as Error).message, variant: 'destructive' });
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(window.location.href).then(() => {
        toast({ title: 'Link Copied!', description: 'Editor link copied to clipboard.' });
      }).catch(() => {
        toast({ title: 'Copying failed', description: 'Could not copy link to clipboard.', variant: 'destructive' });
      });
    }
  };

  if (!isMounted || !template) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-10 w-40" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-24" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <Skeleton className="h-[calc(100vh-200px)] w-full" />
          </div>
          <div>
            <Skeleton className="h-[400px] w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <Button variant="outline" onClick={() => router.push('/templates')}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Templates
        </Button>
        <h1 className="text-2xl font-semibold text-primary flex-grow text-center md:text-left order-first md:order-none w-full md:w-auto mb-4 md:mb-0">
          Editing: {template.name}
        </h1>
        <div className="flex gap-2">
          <Button onClick={handleDownloadPdf} className="bg-accent hover:bg-accent/90 text-accent-foreground">
            <Download className="mr-2 h-4 w-4" /> Download PDF
          </Button>
          <Button onClick={handleShare} variant="outline">
            <Share2 className="mr-2 h-4 w-4" /> Share
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2">
          <ResumeEditor
            initialContent={resumeContent}
            onContentChange={handleContentChange}
          />
        </div>
        <div className="lg:col-span-1 space-y-6">
          <AiOptimizer 
            currentResumeHtml={resumeContent}
            onOptimizedResume={handleOptimizedResume}
          />
          {/* Placeholder for Toolbar or other controls */}
          {/* <Card>
            <CardHeader><CardTitle>Tools</CardTitle></CardHeader>
            <CardContent><p>Formatting tools coming soon!</p></CardContent>
          </Card> */}
        </div>
      </div>
    </div>
  );
}
