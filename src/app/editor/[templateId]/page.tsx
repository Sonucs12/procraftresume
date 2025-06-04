
'use client';

import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useState, useCallback } from 'react';
import type { ResumeTemplate } from '@/types';
import { resumeTemplates } from '@/data/templates';
import DedicatedEditorView from '@/components/editor/DedicatedEditorView';
import AiOptimizerDialog from '@/components/AiOptimizer';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Download, Share2, MoreVertical, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';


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
      if (!resumeContent || resumeContent.length < 50) {
          setResumeContent(foundTemplate.initialContent);
      }
    } else {
      toast({ title: "Template not found", description: "Redirecting to templates page.", variant: "destructive" });
      router.push('/templates');
    }
  }, [templateId, router, toast, resumeContent]);

  const handleContentChange = useCallback((newContent: string) => {
    setResumeContent(newContent);
  }, []);

  const handleOptimizedResume = useCallback((optimizedHtml: string) => {
    setResumeContent(optimizedHtml);
  }, []);

  const handleDownloadPdf = () => {
    toast({
      title: 'PDF Download Initiated',
      description: 'Your resume is being prepared for download.',
    });

    const printableIframe = document.createElement('iframe');
    printableIframe.style.position = 'fixed';
    printableIframe.style.visibility = 'hidden';
    // Set iframe to A4 dimensions to guide the print layout,
    // but the internal CSS will be more critical for content flow.
    printableIframe.style.width = '210mm'; 
    printableIframe.style.height = '0px'; // Height set to 0, content will define its height
    printableIframe.style.border = 'none';
    document.body.appendChild(printableIframe);

    const iframeDoc = printableIframe.contentWindow?.document;
    if (iframeDoc) {
      iframeDoc.open();
      // The key changes are in this HTML structure and CSS:
      // - Body width is 210mm. Body height is not fixed.
      // - '.printable-content-area' has 1-inch padding and width calc(210mm - 2in). No fixed height.
      const htmlStringToWrite = `
        <html>
          <head>
            <title>ProCraft Resume</title>
            <style>
              /* Ensure browser understands units for print */
              @page {
                size: A4;
                margin: 1in; /* This might be overridden by browser, so padding on content is safer */
              }
              body {
                font-family: 'Times New Roman', Times, serif;
                margin: 0;
                width: 210mm; /* A4 width */
                -webkit-print-color-adjust: exact !important; /* Chrome, Safari */
                print-color-adjust: exact !important; /* Firefox */
                box-sizing: border-box;
              }
              .printable-content-area {
                padding: 1in; /* Effective margin */
                width: calc(210mm - 2in); /* Content area width */
                min-height: calc(297mm - 2in); /* Visual guide for at least one page, print will paginate */
                box-sizing: border-box;
                /* Common resume element styling for print */
                /* These should mirror your .editor-content styles from globals.css */
              }
              .printable-content-area h1 { font-size: 24pt; font-weight: bold; margin-block-start: 12pt; margin-block-end: 12pt; }
              .printable-content-area h2 { font-size: 18pt; font-weight: 600; margin-block-start: 10pt; margin-block-end: 10pt; }
              .printable-content-area h3 { font-size: 14pt; font-weight: 600; margin-block-start: 8pt; margin-block-end: 8pt; }
              .printable-content-area p { font-size: 11pt; margin-block-start: 6pt; margin-block-end: 6pt; line-height: normal; }
              .printable-content-area ul, .printable-content-area ol { margin-block-start: 6pt; margin-block-end: 6pt; padding-inline-start: 20pt; font-size: 11pt; }
              .printable-content-area li { margin-block-end: 3pt; }
              .printable-content-area hr { border: none; border-top: 1px solid #ccc; margin: 1em 0; }
              .printable-content-area strong { font-weight: bold; }
              .printable-content-area em { font-style: italic; }
              .printable-content-area table { border-collapse: collapse; width: 100%; margin: 6pt 0; }
              .printable-content-area th, .printable-content-area td { border: 1px solid #cccccc; padding: 5px; text-align: left; font-size: 11pt; }
              .printable-content-area th { font-weight: bold; background-color: #f0f0f0; }
              .printable-content-area img { max-width: 100%; height: auto; } /* Ensure images scale down if too large */
            </style>
          </head>
          <body>
            <div class="printable-content-area">
              ${resumeContent}
            </div>
          </body>
        </html>`;
      iframeDoc.write(htmlStringToWrite);
      iframeDoc.close();

      printableIframe.contentWindow?.focus();
      setTimeout(() => {
        printableIframe.contentWindow?.print();
        setTimeout(() => {
          document.body.removeChild(printableIframe);
        }, 2000); // Increased timeout for print dialog to be handled
      }, 500); // Delay for content to render in iframe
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
        <div className="flex justify-end items-center">
          <div className="flex gap-2">
            <Skeleton className="h-10 w-10" />
            <Skeleton className="h-10 w-10" />
          </div>
        </div>
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-[calc(100vh-280px)] w-full" />
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <div className="flex justify-end items-center gap-4">
          <div className="flex gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={() => setIsAiOptimizerOpen(true)}
                  variant="outline"
                  size="icon"
                  className="bg-accent hover:bg-accent/90 text-accent-foreground"
                  aria-label="AI Optimize"
                >
                  <Wand2 />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>AI Optimize</p>
              </TooltipContent>
            </Tooltip>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="More options">
                  <MoreVertical />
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
    </TooltipProvider>
  );
}
