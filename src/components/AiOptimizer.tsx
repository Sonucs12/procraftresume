'use client';

import type { FC } from 'react';
import { useState } from 'react';
import { optimizeResume, type OptimizeResumeInput, type OptimizeResumeOutput } from '@/ai/flows/optimize-resume';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wand2 } from 'lucide-react';

interface AiOptimizerProps {
  currentResumeHtml: string;
  onOptimizedResume: (optimizedHtml: string) => void;
  jobDescription?: string;
}

function htmlToText(html: string): string {
  if (typeof window === 'undefined') return html;
  try {
    const tempEl = document.createElement('div');
    tempEl.innerHTML = html;
    return tempEl.textContent || tempEl.innerText || '';
  } catch (error) {
    console.error("Error converting HTML to text:", error);
    return html; // Fallback to original HTML if conversion fails
  }
}

// Basic text to HTML conversion (e.g., newlines to <p> or <br>)
// The AI returns plain text, so we need to format it somewhat for the editor.
function plainTextToHtml(text: string): string {
  if (!text) return '';
  return text
    .split(/\n\s*\n/) // Split by double newlines (paragraphs)
    .map(paragraph => {
      if (paragraph.trim() === '') return '';
      // Split lines within paragraph, handle simple list-like structures
      const lines = paragraph.split('\n').map(line => {
        line = line.trim();
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return `<li>${line.substring(2)}</li>`;
        }
        return line;
      }).join('<br />'); // Join lines with <br> if not a list item

      if (lines.includes('<li>')) {
        return `<ul>${lines.replace(/<br \/>/g, '')}</ul>`; // Basic list handling
      }
      return `<p>${lines}</p>`;
    })
    .join('');
}


const AiOptimizer: FC<AiOptimizerProps> = ({ currentResumeHtml, onOptimizedResume, jobDescription: initialJobDescription }) => {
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
      const optimizedHtml = plainTextToHtml(result.optimizedResume);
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
        description: 'An error occurred while optimizing your resume. Please try again.',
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
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <Wand2 className="h-6 w-6" />
          AI Resume Optimizer
        </CardTitle>
        <CardDescription>
          Get AI-powered suggestions to enhance your resume. Optionally, provide a job description for tailored feedback.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label htmlFor="jobDescription" className="block text-sm font-medium text-foreground mb-1">
            Job Description (Optional)
          </label>
          <Textarea
            id="jobDescription"
            placeholder="Paste job description here for targeted optimization..."
            value={jobDesc}
            onChange={(e) => setJobDesc(e.target.value)}
            className="min-h-[100px]"
            disabled={isLoading}
          />
        </div>
        <Button onClick={handleOptimize} disabled={isLoading} className="w-full">
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="mr-2 h-4 w-4" />
          )}
          Optimize Resume
        </Button>

        {optimizedContentPreview && (
          <div className="space-y-2 pt-4">
            <h3 className="text-lg font-semibold text-foreground">Optimized Resume Preview:</h3>
            <ScrollArea className="h-[200px] w-full rounded-md border p-2 editor-content bg-muted/30">
              <div dangerouslySetInnerHTML={{ __html: optimizedContentPreview }} />
            </ScrollArea>
            <Button onClick={applyOptimization} variant="outline" className="w-full">
              Apply to Editor
            </Button>
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="space-y-2 pt-4">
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
      </CardContent>
      { isLoading &&  
        <CardFooter className="text-sm text-muted-foreground">
            AI processing can take a moment. Please wait...
        </CardFooter>
      }
    </Card>
  );
};

export default AiOptimizer;
