
'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import type { FC } from 'react';
import EditorToolbar from './EditorToolbar';
import ResumeEditor from './ResumeEditor';

interface DedicatedEditorViewProps {
  currentContent: string;
  onContentChange: (newContent: string) => void;
}

const DedicatedEditorView: FC<DedicatedEditorViewProps> = ({ currentContent, onContentChange }) => {
  const editorRef = useRef<HTMLDivElement>(null);

  // Effect to update editor's innerHTML when currentContent prop changes (e.g., from AI optimization)
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== currentContent) {
      editorRef.current.innerHTML = currentContent;
    }
  }, [currentContent]);

  // Callback for ResumeEditor (direct typing or pasting)
  const handleEditorDirectInput = useCallback((newContent: string) => {
    onContentChange(newContent);
  }, [onContentChange]);

  // Callback for EditorToolbar (after execCommand)
  const handleToolbarChange = useCallback(() => {
    if (editorRef.current) {
      onContentChange(editorRef.current.innerHTML);
    }
  }, [onContentChange, editorRef]);

  return (
    <div className="space-y-4">
      <EditorToolbar editorRef={editorRef} onContentChange={handleToolbarChange} />
      <ResumeEditor
        ref={editorRef}
        initialContent={currentContent} // Initial content set here
        onContentChange={handleEditorDirectInput} // Handles direct input
      />
    </div>
  );
};

export default DedicatedEditorView;
