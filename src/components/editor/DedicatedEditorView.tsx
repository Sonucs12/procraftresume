
'use client';

import React, { useEffect, useRef, useCallback, useState } from 'react';
import type { FC } from 'react';
import EditorToolbar from './EditorToolbar';
import ResumeEditor from './ResumeEditor';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, AlignLeft, AlignCenter, AlignRight, ImagePlus } from 'lucide-react';

interface DedicatedEditorViewProps {
  currentContent: string;
  onContentChange: (newContent: string) => void;
}

const MENU_WIDTH_PX = 256; // Approx width of 'w-64'
const MENU_HEIGHT_PX = 170; // Approximate height of the menu card
const SPACING_PX = 10; // Spacing from image to menu

const DedicatedEditorView: FC<DedicatedEditorViewProps> = ({ currentContent, onContentChange }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const relativeContainerRef = useRef<HTMLDivElement>(null);
  
  const [selectedImage, setSelectedImage] = useState<HTMLImageElement | null>(null);
  const [imageMenuPosition, setImageMenuPosition] = useState<{ top: number; left: number } | null>(null);
  const [imageRadiusInput, setImageRadiusInput] = useState<string>('');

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

  const repositionImageMenu = useCallback((imageElement: HTMLImageElement | null) => {
    if (!relativeContainerRef.current || !imageElement) {
      setImageMenuPosition(null); // Hide menu if no image or container
      return;
    }

    const imageRect = imageElement.getBoundingClientRect();
    const containerRect = relativeContainerRef.current.getBoundingClientRect();

    const imgRelTop = imageRect.top - containerRect.top + relativeContainerRef.current.scrollTop;
    const imgRelLeft = imageRect.left - containerRect.left + relativeContainerRef.current.scrollLeft;
    const imgRelRight = imageRect.right - containerRect.left + relativeContainerRef.current.scrollLeft;
    const imgRelBottom = imageRect.bottom - containerRect.top + relativeContainerRef.current.scrollTop;

    let menuTop: number, menuLeft: number;

    // Try to place to the right
    if (containerRect.width - imgRelRight >= MENU_WIDTH_PX + SPACING_PX) {
      menuLeft = imgRelRight + SPACING_PX;
      menuTop = imgRelTop;
    } 
    // Try to place to the left
    else if (imgRelLeft >= MENU_WIDTH_PX + SPACING_PX) {
      menuLeft = imgRelLeft - MENU_WIDTH_PX - SPACING_PX;
      menuTop = imgRelTop;
    } 
    // Fallback: place below
    else {
      menuTop = imgRelBottom + SPACING_PX;
      menuLeft = imgRelLeft;
      if (menuLeft + MENU_WIDTH_PX > containerRect.width - SPACING_PX) {
        menuLeft = containerRect.width - MENU_WIDTH_PX - SPACING_PX;
      }
      menuLeft = Math.max(SPACING_PX, menuLeft);
    }
    
    menuTop = Math.max(SPACING_PX, menuTop);
    if (menuTop + MENU_HEIGHT_PX > containerRect.height - SPACING_PX + relativeContainerRef.current.scrollTop) {
       menuTop = Math.max(SPACING_PX, containerRect.height - MENU_HEIGHT_PX - SPACING_PX + relativeContainerRef.current.scrollTop);
    }
    
    menuLeft = Math.max(SPACING_PX, menuLeft);
     if (menuLeft + MENU_WIDTH_PX > containerRect.width - SPACING_PX + relativeContainerRef.current.scrollLeft) {
       menuLeft = Math.max(SPACING_PX, containerRect.width - MENU_WIDTH_PX - SPACING_PX + relativeContainerRef.current.scrollLeft);
     }

    setImageMenuPosition({ top: menuTop, left: menuLeft });
  }, [relativeContainerRef]);


  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      if (editorRef.current && editorRef.current.contains(target) && target.tagName === 'IMG') {
        const clickedImage = target as HTMLImageElement;
        setSelectedImage(clickedImage);
        setImageRadiusInput(clickedImage.style.borderRadius || '');
        repositionImageMenu(clickedImage); // Use the new function
        return;
      }
      
      if (imageMenuPosition) {
        let currentTarget = event.target as HTMLElement | null;
        let isClickInsideMenu = false;
        while (currentTarget) {
            if (currentTarget.id === 'image-context-menu') {
                isClickInsideMenu = true;
                break;
            }
            currentTarget = currentTarget.parentElement;
        }
        if (!isClickInsideMenu) {
            setSelectedImage(null);
            setImageMenuPosition(null);
        }
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [imageMenuPosition, repositionImageMenu]); 

  const handleDeleteImage = useCallback(() => {
    if (selectedImage && selectedImage.parentNode) {
      selectedImage.parentNode.removeChild(selectedImage);
      onContentChange(editorRef.current?.innerHTML || '');
    }
    setSelectedImage(null);
    setImageMenuPosition(null);
  }, [selectedImage, onContentChange, editorRef]);

  const handleAlignImage = useCallback((alignment: 'left' | 'center' | 'right') => {
    if (selectedImage) {
      selectedImage.style.float = '';
      selectedImage.style.display = '';
      selectedImage.style.marginLeft = '';
      selectedImage.style.marginRight = '';
      selectedImage.style.margin = '5px'; 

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
      repositionImageMenu(selectedImage); // Reposition menu after alignment
    }
  }, [selectedImage, onContentChange, editorRef, repositionImageMenu]);

  const handleApplyImageRadius = useCallback(() => {
    if (selectedImage) {
      selectedImage.style.borderRadius = imageRadiusInput;
      onContentChange(editorRef.current?.innerHTML || '');
      repositionImageMenu(selectedImage); // Reposition menu after radius change
    }
  }, [selectedImage, imageRadiusInput, onContentChange, editorRef, repositionImageMenu]);

  return (
    <div className="space-y-4 relative" ref={relativeContainerRef}>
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
