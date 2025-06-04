
'use client';

import type { FC, RefObject } from 'react';
import {
  Bold, Italic, Underline, List, ListOrdered, Table, Undo, Redo, Image as ImageIcon, AlignLeft, AlignCenter, AlignRight, Palette, Link as LinkIcon, Link2Off
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import React from 'react';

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
  { label: '8pt', value: '1' }, // Corresponds to <font size="1">
  { label: '10pt', value: '2' },// Corresponds to <font size="2">
  { label: '11pt', value: '3' },// Corresponds to <font size="3"> (Default)
  { label: '12pt', value: '4' },// Corresponds to <font size="4">
  { label: '14pt', value: '5' },// Corresponds to <font size="5">
  { label: '18pt', value: '6' },// Corresponds to <font size="6">
  { label: '24pt', value: '7' },// Corresponds to <font size="7">
];

const colorPalette = [
  { name: 'Black', value: '#000000' },
  { name: 'Red', value: '#FF0000' },
  { name: 'Green', value: '#008000' }, // Darker Green
  { name: 'Blue', value: '#0000FF' },
  { name: 'Yellow', value: '#CCCC00' }, // Darker Yellow for better visibility on white
  { name: 'Magenta', value: '#FF00FF' },
  { name: 'Cyan', value: '#00FFFF' },
  { name: 'Orange', value: '#FFA500' },
  { name: 'Purple', value: '#800080' },
  { name: 'Brown', value: '#A52A2A' },
  { name: 'Gray', value: '#808080' },
  { name: 'Dark Blue', value: '#00008B' },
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

  const createLink = () => {
    const url = window.prompt('Enter the URL:');
    if (url) {
      execCmd('createLink', url);
    }
  };

  const unlink = () => {
    execCmd('unlink');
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
            <Button variant="outline" size="icon" onClick={createLink} aria-label="Create Link">
              <LinkIcon />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Create Link</p></TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" onClick={unlink} aria-label="Remove Link">
              <Link2Off />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>Remove Link</p></TooltipContent>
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
    </TooltipProvider>
  );
};

export default EditorToolbar;
