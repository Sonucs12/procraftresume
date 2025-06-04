
'use client';

import type { FC } from 'react';
import React, { useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';

export interface ResumeEditorProps {
  initialContent: string;
  onContentChange: (newContent: string) => void;
  className?: string;
}

const ResumeEditor = React.forwardRef<HTMLDivElement, ResumeEditorProps>(
  ({ initialContent, onContentChange, className }, ref) => {
    const localEditorRef = useRef<HTMLDivElement>(null);
    // Use the forwarded ref if provided, otherwise use the local ref
    const editorRef = ref || localEditorRef;

    useEffect(() => {
      if (editorRef && 'current' in editorRef && editorRef.current && initialContent !== editorRef.current.innerHTML) {
        editorRef.current.innerHTML = initialContent;
      }
    }, [initialContent, editorRef]);

    const handleInput = useCallback((e: React.FormEvent<HTMLDivElement>) => {
      const newContent = e.currentTarget.innerHTML;
      onContentChange(newContent);
    }, [onContentChange]);
    
    useEffect(() => {
      if (editorRef && 'current' in editorRef && editorRef.current && !editorRef.current.innerHTML) {
          editorRef.current.innerHTML = initialContent;
      }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); 


    return (
      <div className="a4-page-container bg-white shadow-lg mx-auto my-4"> {/* A4 page container */}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          className={cn(
            "editor-content a4-content", // Added a4-content for specific padding
            "h-full overflow-auto focus:outline-none focus:ring-2 focus:ring-ring",
            className
          )}
          onInput={handleInput}
          style={{ minHeight: 'calc(var(--a4-height-px) - 2 * var(--a4-padding-px))' }} // Ensure it attempts to fill A4 height before scrolling
        />
      </div>
    );
  }
);

ResumeEditor.displayName = 'ResumeEditor';
export default ResumeEditor;
