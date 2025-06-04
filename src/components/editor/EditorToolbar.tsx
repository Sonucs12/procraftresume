
'use client';

import type { FC, RefObject } from 'react';
import {
  Bold, Italic, Underline, List, ListOrdered, CaseSensitive, Baseline, Table, Minus, Plus, Undo, Redo
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface EditorToolbarProps {
  editorRef: RefObject<HTMLDivElement>;
  onContentChange: () => void; // To trigger re-render/update of parent state after execCommand
}

const fontFamilies = [
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Verdana', value: 'Verdana, sans-serif' },
  { label: 'Times New Roman', value: "'Times New Roman', Times, serif" },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Courier New', value: "'Courier New', Courier, monospace" },
  { label: 'Calibri', value: 'Calibri, Candara, Segoe, "Segoe UI", Optima, Arial, sans-serif' },
  { label: 'Garamond', value: 'Garamond, Baskerville, "Baskerville Old Face", "Hoefler Text", "Times New Roman", serif' },
];

// execCommand 'fontSize' uses 1-7. We map these to pt values.
// This is a simplified mapping and may not be perfectly consistent.
const fontSizes = [
  { label: '8pt', value: '1' }, // xx-small
  { label: '10pt', value: '2' }, // x-small
  { label: '11pt', value: '3' }, // small
  { label: '12pt', value: '4' }, // medium
  { label: '14pt', value: '5' }, // large
  { label: '18pt', value: '6' }, // x-large
  { label: '24pt', value: '7' }, // xx-large
];

const EditorToolbar: FC<EditorToolbarProps> = ({ editorRef, onContentChange }) => {
  const execCmd = (command: string, value?: string) => {
    if (editorRef.current) {
      editorRef.current.focus(); // Ensure editor has focus
      document.execCommand(command, false, value);
      onContentChange(); // Notify parent that content might have changed
    }
  };

  const insertTable = () => {
    const html = `
      <table style="width:100%; border-collapse: collapse;">
        <tbody>
          <tr>
            <td style="border: 1px solid #ccc; padding: 5px;">Cell 1</td>
            <td style="border: 1px solid #ccc; padding: 5px;">Cell 2</td>
          </tr>
          <tr>
            <td style="border: 1px solid #ccc; padding: 5px;">Cell 3</td>
            <td style="border: 1px solid #ccc; padding: 5px;">Cell 4</td>
          </tr>
        </tbody>
      </table>
      <p></p> 
    `;
    execCmd('insertHTML', html);
  };
  
  const applyStyleToSelection = (styleProperty: string, value: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    if (range.collapsed) {
      // If no text is selected, create a new span and insert it
      // This is tricky as we need to track caret position
      // For simplicity, we will prompt user to select text or apply to future typing (which execCommand does better)
      // For now, if nothing is selected, use execCommand directly for fontName/fontSize if available
      if (styleProperty === 'fontFamily') execCmd('fontName', value);
      if (styleProperty === 'fontSize') execCmd('fontSize', value); // value should be 1-7
      return;
    }

    // For selected text, wrap with a span and apply style
    // This is more robust than relying on fontName/fontSize execCommands for specific values
    const span = document.createElement('span');
    if (styleProperty === 'fontFamily') span.style.fontFamily = value;
    if (styleProperty === 'fontSize') {
      // Convert numeric value (1-7) back to a more descriptive size if needed, or use pt directly
      // For simplicity, let's assume `value` for fontSize from dropdown is the 1-7 execCommand value
      // If we want to apply specific pt sizes not covered by 1-7, we'd set span.style.fontSize = '12pt' for example.
      // But our dropdown is providing 1-7. So let's stick to execCommand for fontSize.
       execCmd('fontSize', value);
       return; // execCommand handles selection for fontSize
    }
    
    // Only use span wrapping for fontFamily if execCommand('fontName') is not satisfactory
    // For this iteration, let's stick to execCommand for fontName too.
    if (styleProperty === 'fontFamily') execCmd('fontName', value);

    onContentChange();
  };


  return (
    <TooltipProvider>
      <div className="flex flex-wrap items-center gap-1 p-2 border-b bg-card sticky top-0 z-10">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={() => execCmd('undo')} aria-label="Undo">
              <Undo />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Undo (Ctrl+Z)</p></TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={() => execCmd('redo')} aria-label="Redo">
              <Redo />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Redo (Ctrl+Y)</p></TooltipContent>
        </Tooltip>

        <Separator orientation="vertical" className="h-8 mx-1" />

        <Select onValueChange={(value) => execCmd('fontName', value)}>
          <SelectTrigger className="w-[150px] h-9" aria-label="Font Family">
            <SelectValue placeholder="Font" />
          </SelectTrigger>
          <SelectContent>
            {fontFamilies.map(font => (
              <SelectItem key={font.value} value={font.value} style={{fontFamily: font.value}}>
                {font.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select onValueChange={(value) => execCmd('fontSize', value)}>
          <SelectTrigger className="w-[80px] h-9" aria-label="Font Size">
            <SelectValue placeholder="Size" />
          </SelectTrigger>
          <SelectContent>
            {fontSizes.map(size => (
              <SelectItem key={size.value} value={size.value}>
                {size.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Separator orientation="vertical" className="h-8 mx-1" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={() => execCmd('bold')} aria-label="Bold">
              <Bold />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Bold (Ctrl+B)</p></TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={() => execCmd('italic')} aria-label="Italic">
              <Italic />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Italic (Ctrl+I)</p></TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={() => execCmd('underline')} aria-label="Underline">
              <Underline />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Underline (Ctrl+U)</p></TooltipContent>
        </Tooltip>

        <Separator orientation="vertical" className="h-8 mx-1" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={() => execCmd('insertUnorderedList')} aria-label="Bulleted List">
              <List />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Bulleted List</p></TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={() => execCmd('insertOrderedList')} aria-label="Numbered List">
              <ListOrdered />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Numbered List</p></TooltipContent>
        </Tooltip>
        
        <Separator orientation="vertical" className="h-8 mx-1" />
        
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={insertTable} aria-label="Insert Table">
              <Table />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Insert Table (2x2)</p></TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
};

export default EditorToolbar;
