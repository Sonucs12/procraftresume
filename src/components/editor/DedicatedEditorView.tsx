
'use client';

import React, { useEffect, useRef, useCallback, useState } from 'react';
import type { FC } from 'react';
import EditorToolbar from './EditorToolbar';
import ResumeEditor from './ResumeEditor';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, AlignLeft, AlignCenter, AlignRight, ImagePlus } from 'lucide-react'; // Replaced Image with ImagePlus for clarity

interface DedicatedEditorViewProps {
  currentContent: string;
  onContentChange: (newContent: string) => void;
}

const DedicatedEditorView: FC<DedicatedEditorViewProps> = ({ currentContent, onContentChange }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  
  const [selectedImage, setSelectedImage] = useState<HTMLImageElement | null>(null);
  const [imageMenuPosition, setImageMenuPosition] = useState<{ top: number; left: number } | null>(null);
  const [imageRadiusInput, setImageRadiusInput] = useState<string>('');

  // Effect to update editor's innerHTML when currentContent prop changes
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== currentContent) {
      editorRef.current.innerHTML = currentContent;
    }
  }, [currentContent]);

  const handleEditorDirectInput = useCallback((newContent: string) => {
    onContentChange(newContent);
  }, [onContentChange]);

  const handleToolbarChange = useCallback(() => {
    if (editorRef.current) {
      onContentChange(editorRef.current.innerHTML);
    }
  }, [onContentChange]);

  // Image Context Menu Logic
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (editorRef.current && editorRef.current.contains(event.target as Node)) {
        const target = event.target as HTMLElement;
        if (target.tagName === 'IMG') {
          setSelectedImage(target as HTMLImageElement);
          const editorRect = editorRef.current.getBoundingClientRect();
          const imgRect = target.getBoundingClientRect();
          setImageMenuPosition({
            top: imgRect.top - editorRect.top + imgRect.height + 5 + editorRef.current.scrollTop,
            left: imgRect.left - editorRect.left + editorRef.current.scrollLeft,
          });
          setImageRadiusInput(target.style.borderRadius || '');
          return;
        }
      }
      // If click is outside an image or outside the editor while menu is open
      if (imageMenuPosition) {
         // A small delay to allow menu actions to fire before hiding
        setTimeout(() => {
            // Check if the click was on a menu item
            let currentTarget = event.target as HTMLElement | null;
            while (currentTarget) {
                if (currentTarget.id === 'image-context-menu') return;
                currentTarget = currentTarget.parentElement;
            }
            setSelectedImage(null);
            setImageMenuPosition(null);
        }, 50);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [imageMenuPosition]); // Re-run if menu is shown/hidden to correctly manage listener

  const handleDeleteImage = () => {
    if (selectedImage && selectedImage.parentNode) {
      selectedImage.parentNode.removeChild(selectedImage);
      setSelectedImage(null);
      setImageMenuPosition(null);
      onContentChange(editorRef.current?.innerHTML || '');
    }
  };

  const handleAlignImage = (alignment: 'left' | 'center' | 'right') => {
    if (selectedImage) {
      selectedImage.style.float = '';
      selectedImage.style.display = '';
      selectedImage.style.marginLeft = '';
      selectedImage.style.marginRight = '';
      selectedImage.style.margin = '5px'; // Reset to default margin

      if (alignment === 'left') {
        selectedImage.style.float = 'left';
        selectedImage.style.marginRight = '10px';
      } else if (alignment === 'right') {
        selectedImage.style.float = 'right';
        selectedImage.style.marginLeft = '10px';
      } else if (alignment === 'center') {
        selectedImage.style.display = 'block';
        selectedImage.style.marginLeft = 'auto';
        selectedImage.style.marginRight = 'auto';
      }
      onContentChange(editorRef.current?.innerHTML || '');
    }
  };

  const handleApplyImageRadius = () => {
    if (selectedImage) {
      selectedImage.style.borderRadius = imageRadiusInput;
      onContentChange(editorRef.current?.innerHTML || '');
    }
  };

  return (
    <div className="space-y-4 relative"> {/* Added relative positioning for context menu */}
      <EditorToolbar editorRef={editorRef} onContentChange={handleToolbarChange} />
      <ResumeEditor
        ref={editorRef}
        initialContent={currentContent}
        onContentChange={handleEditorDirectInput}
      />
      
      {selectedImage && imageMenuPosition && (
        <Card 
            id="image-context-menu"
            className="absolute z-20 shadow-xl w-64" 
            style={{ top: imageMenuPosition.top, left: imageMenuPosition.left }}
        >
          <CardContent className="p-2 space-y-2">
            <div className="flex justify-between items-center">
              <p className="text-sm font-medium">Image Options</p>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { setSelectedImage(null); setImageMenuPosition(null); }}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" onClick={() => handleAlignImage('left')} className="flex-1">
                <AlignLeft className="mr-1 h-4 w-4" /> Left
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleAlignImage('center')} className="flex-1">
                <AlignCenter className="mr-1 h-4 w-4" /> Center
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleAlignImage('right')} className="flex-1">
                <AlignRight className="mr-1 h-4 w-4" /> Right
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Input 
                type="text" 
                placeholder="Radius (e.g., 8px, 50%)" 
                value={imageRadiusInput}
                onChange={(e) => setImageRadiusInput(e.target.value)}
                className="h-8 text-xs"
              />
              <Button size="sm" onClick={handleApplyImageRadius} className="h-8">Apply</Button>
            </div>
            <Button variant="destructive" size="sm" onClick={handleDeleteImage} className="w-full">
              Delete Image
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DedicatedEditorView;
