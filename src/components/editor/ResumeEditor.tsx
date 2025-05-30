'use client';

import type { FC } from 'react';
import { useState, useEffect, useRef } from 'react';

interface ResumeEditorProps {
  initialContent: string;
  onContentChange: (newContent: string) => void;
}

const ResumeEditor: FC<ResumeEditorProps> = ({ initialContent, onContentChange }) => {
  const [content, setContent] = useState(initialContent);
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only update if initialContent actually changes and differs from current editor content
    // This prevents cursor jumping if parent re-renders with same initialContent
    if (editorRef.current && initialContent !== editorRef.current.innerHTML) {
      setContent(initialContent);
      if (editorRef.current) {
        editorRef.current.innerHTML = initialContent; // Reflect changes from AI or template switch
      }
    }
  }, [initialContent]);

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    const newContent = e.currentTarget.innerHTML;
    // No need to call setContent here as innerHTML is the source of truth for display
    // and onContentChange will update parent's state, potentially re-triggering useEffect.
    // Instead, we let parent manage the state, and useEffect will update if needed.
    onContentChange(newContent);
  };
  
  // Effect to set content initially if editorRef is available
  useEffect(() => {
    if (editorRef.current) {
        editorRef.current.innerHTML = content;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once on mount


  return (
    <div
      ref={editorRef}
      contentEditable
      suppressContentEditableWarning
      className="editor-content p-6 h-full overflow-auto border border-input rounded-md shadow-sm bg-white min-h-[calc(100vh-200px)] focus:outline-none focus:ring-2 focus:ring-ring"
      onInput={handleInput}
      // The initial content is set via ref in useEffect to avoid hydration issues
      // and to allow parent component to control content updates (e.g., from AI optimizer)
    />
  );
};

export default ResumeEditor;
