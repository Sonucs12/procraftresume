
'use client';

import React, { FC, useState } from 'react'; // Added React import here
import { optimizeResume, type OptimizeResumeInput, type OptimizeResumeOutput } from '@/ai/flows/optimize-resume';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wand2 } from 'lucide-react';
import { Label } from '@/components/ui/label';

interface AiOptimizerDialogProps {
  currentResumeHtml: string;
  onOptimizedResume: (optimizedHtml: string) => void;
  jobDescription?: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

function htmlToText(html: string): string {
  if (typeof window === 'undefined') return html;
  try {
    const tempEl = document.createElement('div');
    tempEl.innerHTML = html;
    return tempEl.textContent || tempEl.innerText || '';
  } catch (error) {
    console.error("Error converting HTML to text:", error);
    return html;
  }
}

const AiOptimizerDialog: FC<AiOptimizerDialogProps> = ({
  currentResumeHtml,
  onOptimizedResume,
  jobDescription: initialJobDescription,
  isOpen,
  onOpenChange,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [optimizedContentPreview, setOptimizedContentPreview] = useState<string>('');
  const [jobDesc, setJobDesc] = useState(initialJobDescription || '');
  const { toast } = useToast();

  const handleOptimize = async () => {
    setIsLoading(true);
    setSuggestions([]);
    setOptimizedContentPreview('');

    const resumeText = htmlToText(currentResumeHtml);
    if (!resumeText.trim()) {
      toast({
        title: 'Error',
        description: 'Resume content is empty. Please write something before optimizing.',
        variant: 'destructive',
      });
      setIsLoading(false);
      return;
    }

    const input: OptimizeResumeInput = { resumeText, jobDescription: jobDesc || undefined };

    try {
      const result: OptimizeResumeOutput = await optimizeResume(input);
      const optimizedHtml = result.optimizedResume;
      setOptimizedContentPreview(optimizedHtml);
      setSuggestions(result.suggestions);
      toast({
        title: 'Optimization Complete!',
        description: 'Review the suggestions and optimized resume below.',
      });
    } catch (error) {
      console.error('Error optimizing resume:', error);
      toast({
        title: 'Optimization Failed',
        description: (error as Error)?.message || 'An error occurred while optimizing. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const applyOptimization = () => {
    if (optimizedContentPreview) {
      onOptimizedResume(optimizedContentPreview);
      toast({
        title: 'Success!',
        description: 'Optimized resume content has been applied to the editor.',
      });
      onOpenChange(false); // Close dialog on apply
    }
  };
  
  // Reset state when dialog closes if it's not loading
  React.useEffect(() => {
    if (!isOpen && !isLoading) {
      setSuggestions([]);
      setOptimizedContentPreview('');
      // setJobDesc(initialJobDescription || ''); // Optionally reset jobDesc too
    }
  }, [isOpen, isLoading, initialJobDescription]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-primary">
            <Wand2 className="h-6 w-6" />
            AI Resume Optimizer
          </DialogTitle>
          <DialogDescription>
            Get AI-powered suggestions to enhance your resume. Optionally, provide a job description for tailored feedback.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4 flex-grow overflow-y-auto pr-2">
          <div>
            <Label htmlFor="jobDescription" className="block text-sm font-medium text-foreground mb-1">
              Job Description (Optional)
            </Label>
            <Textarea
              id="jobDescription"
              placeholder="Paste job description here for targeted optimization..."
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              className="min-h-[100px]"
              disabled={isLoading}
            />
          </div>

          {optimizedContentPreview && (
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-foreground">Optimized Resume Preview:</h3>
              <ScrollArea className="h-[200px] w-full rounded-md border p-2 editor-content bg-muted/30">
                <div dangerouslySetInnerHTML={{ __html: optimizedContentPreview }} />
              </ScrollArea>
            </div>
          )}

          {suggestions.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-foreground">Suggestions:</h3>
              <ScrollArea className="h-[150px] w-full rounded-md border p-3 bg-muted/30">
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {suggestions.map((suggestion, index) => (
                    <li key={index}>{suggestion}</li>
                  ))}
                </ul>
              </ScrollArea>
            </div>
          )}
           {isLoading && (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="mr-2 h-8 w-8 animate-spin text-primary" />
              <p className="text-muted-foreground">AI processing can take a moment. Please wait...</p>
            </div>
          )}
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button onClick={handleOptimize} disabled={isLoading} className="w-full sm:w-auto">
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="mr-2 h-4 w-4" />
            )}
            Optimize Resume
          </Button>
          {optimizedContentPreview && (
            <Button onClick={applyOptimization} variant="outline" className="w-full sm:w-auto" disabled={isLoading}>
              Apply to Editor
            </Button>
          )}
          <DialogClose asChild>
            <Button variant="ghost" className="w-full sm:w-auto" disabled={isLoading}>Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AiOptimizerDialog;
