
'use client';

import type { FC, RefObject } from 'react';
import {
  Bold, Italic, Underline, List, ListOrdered, Table, Undo, Redo, Image as ImageIcon, AlignLeft, AlignCenter, AlignRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import React from 'react'; // Ensure React is imported for JSX and hidden input ref

interface EditorToolbarProps {
  editorRef: RefObject<HTMLDivElement>;
  onContentChange: () => void;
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

const fontSizes = [
  { label: '8pt', value: '1' }, 
  { label: '10pt', value: '2' },
  { label: '11pt', value: '3' },
  { label: '12pt', value: '4' }, 
  { label: '14pt', value: '5' }, 
  { label: '18pt', value: '6' }, 
  { label: '24pt', value: '7' }, 
];

const EditorToolbar: FC<EditorToolbarProps> = ({ editorRef, onContentChange }) => {
  const imageInputRef = React.useRef<HTMLInputElement>(null);

  const execCmd = (command: string, value?: string) => {
    if (editorRef.current) {
      editorRef.current.focus(); 
      document.execCommand(command, false, value);
      onContentChange(); 
    }
  };

  const insertTable = () => {
    const html = `
      <table style="width:100%; border-collapse: collapse;">
        <thead><tr><th style="border: 1px solid #ccc; padding: 5px;">Header 1</th><th style="border: 1px solid #ccc; padding: 5px;">Header 2</th></tr></thead>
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
      <p><br></p> 
    `;
    execCmd('insertHTML', html);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        // Wrap image in a <p> tag to help with alignment commands
        // Add some default styles for sizing and initial float
        const imgHtml = `<p><img src="${dataUrl}" alt="uploaded image" style="max-width: 150px; max-height: 150px; margin: 5px; float: left;" /></p><p><br></p>`;
        execCmd('insertHTML', imgHtml);
      };
      reader.readAsDataURL(file);
      if (imageInputRef.current) { // Reset file input
        imageInputRef.current.value = "";
      }
    }
  };

  const triggerImageUpload = () => {
    imageInputRef.current?.click();
  };
  
  const alignImage = (alignment: 'left' | 'center' | 'right') => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    let selectedNode = range.commonAncestorContainer;

    if (selectedNode.nodeType === Node.TEXT_NODE) {
      selectedNode = selectedNode.parentNode!;
    }
    
    let imageElement: HTMLImageElement | null = null;

    if (selectedNode instanceof HTMLImageElement) {
      imageElement = selectedNode;
    } else if (selectedNode instanceof HTMLElement && selectedNode.tagName === 'P') {
       // If a paragraph containing an image is selected, try to find the image
      imageElement = selectedNode.querySelector('img');
    } else if (range.startContainer === range.endContainer && range.startContainer.childNodes[range.startOffset] instanceof HTMLImageElement) {
        imageElement = range.startContainer.childNodes[range.startOffset] as HTMLImageElement;
    }
    

    if (imageElement) {
      // Clear existing float/block styles
      imageElement.style.float = '';
      imageElement.style.display = '';
      imageElement.style.marginLeft = '';
      imageElement.style.marginRight = '';
      imageElement.style.margin = '5px'; // Default margin

      if (alignment === 'left') {
        imageElement.style.float = 'left';
        imageElement.style.marginRight = '10px'; // Add some space to the right
      } else if (alignment === 'right') {
        imageElement.style.float = 'right';
        imageElement.style.marginLeft = '10px'; // Add some space to the left
      } else if (alignment === 'center') {
        imageElement.style.display = 'block';
        imageElement.style.marginLeft = 'auto';
        imageElement.style.marginRight = 'auto';
      }
      onContentChange();
    } else {
        // Fallback to execCommand if no image directly selected, might work on parent block
        if (alignment === 'left') execCmd('justifyLeft');
        else if (alignment === 'center') execCmd('justifyCenter');
        else if (alignment === 'right') execCmd('justifyRight');
    }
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

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={triggerImageUpload} aria-label="Insert Image">
              <ImageIcon />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Insert Image</p></TooltipContent>
        </Tooltip>
        <input
          type="file"
          ref={imageInputRef}
          onChange={handleImageUpload}
          accept="image/*"
          style={{ display: 'none' }}
        />

        <Separator orientation="vertical" className="h-8 mx-1" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={() => alignImage('left')} aria-label="Align Left">
              <AlignLeft />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Align Left</p></TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={() => alignImage('center')} aria-label="Align Center">
              <AlignCenter />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Align Center</p></TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={() => alignImage('right')} aria-label="Align Right">
              <AlignRight />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Align Right</p></TooltipContent>
        </Tooltip>

      </div>
    </TooltipProvider>
  );
};

export default EditorToolbar;
