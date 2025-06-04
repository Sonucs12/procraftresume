
'use client';

import type { FC, RefObject } from 'react';
import React, { useState, useCallback } from 'react';
import {
  Bold, Italic, Underline, List, ListOrdered, Table, Undo, Redo, Image as ImageIcon, AlignLeft, AlignCenter, AlignRight, Palette, Link as LinkIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import LinkDialog from './LinkDialog'; // Import the new LinkDialog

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

const colorPalette = [
  { name: 'Black', value: '#000000' }, { name: 'Red', value: '#FF0000' },
  { name: 'Green', value: '#008000' }, { name: 'Blue', value: '#0000FF' },
  { name: 'Yellow', value: '#CCCC00' }, { name: 'Magenta', value: '#FF00FF' },
  { name: 'Cyan', value: '#00FFFF' }, { name: 'Orange', value: '#FFA500' },
  { name: 'Purple', value: '#800080' }, { name: 'Brown', value: '#A52A2A' },
  { name: 'Gray', value: '#808080' }, { name: 'Dark Blue', value: '#00008B' },
];

const EditorToolbar: FC<EditorToolbarProps> = ({ editorRef, onContentChange }) => {
  const imageInputRef = React.useRef<HTMLInputElement>(null);
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [linkDialogInitialUrl, setLinkDialogInitialUrl] = useState('');
  const [currentSelectionRange, setCurrentSelectionRange] = useState<Range | null>(null);

  const execCmd = (command: string, value?: string) => {
    if (editorRef.current) {
      editorRef.current.focus(); // Ensure editor has focus before executing command
      document.execCommand(command, false, value);
      onContentChange();
    }
  };

  const handleLinkButtonClick = useCallback(() => {
    if (!editorRef.current) return;
    editorRef.current.focus();

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      setLinkDialogInitialUrl('');
      setCurrentSelectionRange(null); // No specific range for a new link without selection
      setIsLinkDialogOpen(true);
      return;
    }

    const range = selection.getRangeAt(0);
    setCurrentSelectionRange(range.cloneRange()); // Store the current range

    let currentNode: Node | null = range.startContainer;
    let existingAnchor: HTMLAnchorElement | null = null;

    // Traverse up to find an encompassing anchor tag
    while (currentNode && currentNode !== editorRef.current) {
      if (currentNode.nodeName === 'A') {
        existingAnchor = currentNode as HTMLAnchorElement;
        break;
      }
      currentNode = currentNode.parentNode;
    }
    
    // If selection is collapsed and start container is text node, check its parent
    if (!existingAnchor && range.collapsed && range.startContainer.parentNode?.nodeName === 'A') {
        existingAnchor = range.startContainer.parentNode as HTMLAnchorElement;
    }


    if (existingAnchor) {
      setLinkDialogInitialUrl(existingAnchor.getAttribute('href') || '');
    } else {
      setLinkDialogInitialUrl('');
    }
    setIsLinkDialogOpen(true);
  }, [editorRef]);

  const handleLinkDialogSubmit = useCallback((action: 'save' | 'remove', url?: string) => {
    setIsLinkDialogOpen(false);
    if (!editorRef.current) return;

    // Restore selection if one was stored
    if (currentSelectionRange) {
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(currentSelectionRange);
      }
    }
    editorRef.current.focus(); // Re-focus the editor

    if (action === 'remove') {
      document.execCommand('unlink');
    } else if (action === 'save' && url) {
      // execCommand createLink will update if selection is already a link, or create new
      document.execCommand('createLink', false, url);
    }

    onContentChange();
    setCurrentSelectionRange(null); // Clear stored range
  }, [editorRef, onContentChange, currentSelectionRange]);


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
    `; // Added <p><br></p> for spacing after table
    execCmd('insertHTML', html);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const imgHtml = `<p><img src="${dataUrl}" alt="uploaded image" style="max-width: 150px; max-height: 150px; margin: 5px; float: left;" /></p><p><br></p>`;
        execCmd('insertHTML', imgHtml);
      };
      reader.readAsDataURL(file);
      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }
    }
  };

  const triggerImageUpload = () => {
    imageInputRef.current?.click();
  };
  
  const applyTextColor = (color: string) => {
    execCmd('foreColor', color);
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

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Text Color">
              <Palette />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-2">
            <div className="grid grid-cols-4 gap-1">
              {colorPalette.map((color) => (
                <Tooltip key={color.name}>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 border"
                      style={{ backgroundColor: color.value }}
                      onClick={() => applyTextColor(color.value)}
                      aria-label={color.name}
                    />
                  </TooltipTrigger>
                  <TooltipContent side="bottom"><p>{color.name}</p></TooltipContent>
                </Tooltip>
              ))}
            </div>
          </PopoverContent>
        </Popover>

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
        
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={handleLinkButtonClick} aria-label="Edit Link">
              <LinkIcon />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Create/Edit Link</p></TooltipContent>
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
          aria-hidden="true"
        />

        <Separator orientation="vertical" className="h-8 mx-1" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={() => execCmd('justifyLeft')} aria-label="Align Text Left">
              <AlignLeft />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Align Text Left</p></TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={() => execCmd('justifyCenter')} aria-label="Align Text Center">
              <AlignCenter />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Align Text Center</p></TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={() => execCmd('justifyRight')} aria-label="Align Text Right">
              <AlignRight />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Align Text Right</p></TooltipContent>
        </Tooltip>
      </div>
      <LinkDialog 
        isOpen={isLinkDialogOpen}
        onOpenChange={setIsLinkDialogOpen}
        initialUrl={linkDialogInitialUrl}
        onSubmit={handleLinkDialogSubmit}
      />
    </TooltipProvider>
  );
};

export default EditorToolbar;

