
'use client';

import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useState, useCallback } from 'react';
import type { ResumeTemplate } from '@/types';
import { resumeTemplates } from '@/data/templates';
import DedicatedEditorView from '@/components/editor/DedicatedEditorView';
import AiOptimizerDialog from '@/components/AiOptimizer'; // Renamed import
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Download, ArrowLeft, Share2, MoreVertical, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function EditorPage() {
  const router = useRouter();
  const params = useParams();
  const templateId = params.templateId as string;
  const { toast } = useToast();

  const [template, setTemplate] = useState<ResumeTemplate | null>(null);
  const [resumeContent, setResumeContent] = useState<string>('');
  const [isMounted, setIsMounted] = useState(false);
  const [isAiOptimizerOpen, setIsAiOptimizerOpen] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const foundTemplate = resumeTemplates.find(t => t.id === templateId);
    if (foundTemplate) {
      setTemplate(foundTemplate);
      // Initialize resumeContent only if it's currently empty or significantly different
      // This helps preserve user edits if they navigate away and back (though full persistence isn't implemented)
      if (!resumeContent || resumeContent.length < 50) { // Arbitrary threshold to check if it's "empty"
          setResumeContent(foundTemplate.initialContent);
      }
    } else {
      toast({ title: "Template not found", description: "Redirecting to templates page.", variant: "destructive" });
      router.push('/templates');
    }
  }, [templateId, router, toast, resumeContent]); // Added resumeContent to deps to re-evaluate if needed

  const handleContentChange = useCallback((newContent: string) => {
    setResumeContent(newContent);
  }, []);
  
  const handleOptimizedResume = useCallback((optimizedHtml: string) => {
    setResumeContent(optimizedHtml);
    // The DedicatedEditorView will update its internal editor via its `currentContent` prop change
  }, []);

  const handleDownloadPdf = () => {
    toast({
      title: 'PDF Download Initiated',
      description: 'Your resume is being prepared for download.',
    });
    
    const printableIframe = document.createElement('iframe');
    printableIframe.style.position = 'fixed';
    printableIframe.style.visibility = 'hidden';
    printableIframe.style.width = '210mm'; 
    printableIframe.style.height = '297mm';
    printableIframe.style.border = 'none';
    document.body.appendChild(printableIframe);

    const iframeDoc = printableIframe.contentWindow?.document;
    if (iframeDoc) {
      iframeDoc.open();
      const htmlStringToWrite =
        '<html>\n' +
        '  <head>\n' +
        '    <title>ProCraft Resume</title>\n' +
        '    <style>\n' +
        "      @import url('https://fonts.googleapis.com/css2?family=Geist+Sans:wght@400;500;600;700&display=swap');\n" +
        '      body { \n' +
        "        font-family: 'Times New Roman', Times, serif; \n" +
        '        margin: 0; \n' +
        '        width: 210mm; \n' +
        '        height: 297mm; \n' +
        '        box-sizing: border-box;\n' +
        '      }\n' +
        '      .editor-content h1 { font-size: 24pt; font-weight: bold; margin-top: 12pt; margin-bottom: 12pt; }\n' +
        '      .editor-content h2 { font-size: 18pt; font-weight: 600; margin-top: 10pt; margin-bottom: 10pt; }\n' + // semibold is 600
        '      .editor-content h3 { font-size: 14pt; font-weight: 600; margin-top: 8pt; margin-bottom: 8pt; }\n' +
        '      .editor-content p { font-size: 11pt; margin-top: 6pt; margin-bottom: 6pt; line-height: normal; }\n' +
        '      .editor-content ul, .editor-content ol { margin-top: 6pt; margin-bottom: 6pt; padding-left: 20pt; font-size: 11pt; }\n' +
        '      .editor-content li { margin-bottom: 3pt; }\n' +
        '      .editor-content hr { border: none; border-top: 1px solid #ccc; margin: 1em 0; }\n' +
        '      .editor-content strong { font-weight: bold; }\n' +
        '      .editor-content em { font-style: italic; }\n' +
        '      .editor-content table { border-collapse: collapse; width: 100%; margin: 6pt 0; }\n' +
        '      .editor-content th, .editor-content td { border: 1px solid #cccccc; padding: 5px; text-align: left; font-size: 11pt; }\n' +
        '      .editor-content th { font-weight: bold; background-color: #f0f0f0; }\n' +
        '    </style>\n' +
        '  </head>\n' +
        '  <body>\n' +
        '    <div class="editor-content" style="padding: 1in; width: calc(210mm - 2in); height: calc(297mm - 2in); box-sizing: border-box;">\n' +
        resumeContent +
        '\n    </div>\n' +
        '  </body>\n' +
        '</html>';
      iframeDoc.write(htmlStringToWrite);
      iframeDoc.close();
      
      printableIframe.contentWindow?.focus();
      setTimeout(() => {
        printableIframe.contentWindow?.print();
        setTimeout(() => {
          document.body.removeChild(printableIframe);
        }, 2000); 
      }, 500); 
    } else {
      toast({ title: "Error", description: "Could not prepare content for printing.", variant: "destructive"});
      if(printableIframe) document.body.removeChild(printableIframe);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My ProCraft Resume',
          text: 'Check out my resume created with ProCraft Resume!',
          url: window.location.href,
        });
        toast({ title: 'Shared successfully!' });
      } catch (error) {
        toast({ title: 'Sharing failed', description: (error as Error).message, variant: 'destructive' });
      }
    } else {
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
          <Skeleton className="h-10 w-32" /> {/* Back button */}
          <Skeleton className="h-10 w-40" /> {/* Title */}
          <div className="flex gap-2">
            <Skeleton className="h-10 w-28" /> {/* AI Optimize Button */}
            <Skeleton className="h-10 w-10" /> {/* Three-dot Menu */}
          </div>
        </div>
        <Skeleton className="h-10 w-full" /> {/* Toolbar skeleton */}
        <Skeleton className="h-[calc(100vh-280px)] w-full" /> {/* Editor area skeleton */}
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
          <Button onClick={() => setIsAiOptimizerOpen(true)} variant="outline" className="bg-accent hover:bg-accent/90 text-accent-foreground">
            <Wand2 className="mr-2 h-4 w-4" /> AI Optimize
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreVertical className="h-4 w-4" />
                <span className="sr-only">More options</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleDownloadPdf}>
                <Download className="mr-2 h-4 w-4" />
                Download PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleShare}>
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <DedicatedEditorView
        currentContent={resumeContent}
        onContentChange={handleContentChange}
      />
      
      <AiOptimizerDialog
        currentResumeHtml={resumeContent}
        onOptimizedResume={handleOptimizedResume}
        isOpen={isAiOptimizerOpen}
        onOpenChange={setIsAiOptimizerOpen}
      />
    </div>
  );
}
