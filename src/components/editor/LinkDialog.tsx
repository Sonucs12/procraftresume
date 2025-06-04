
'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface LinkDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  initialUrl: string;
  onSubmit: (action: 'save' | 'remove', url?: string) => void;
}

const LinkDialog: React.FC<LinkDialogProps> = ({ isOpen, onOpenChange, initialUrl, onSubmit }) => {
  const [url, setUrl] = useState('');

  useEffect(() => {
    if (isOpen) {
      setUrl(initialUrl || '');
    }
  }, [isOpen, initialUrl]);

  const handleSubmit = () => {
    onSubmit('save', url.trim());
  };

  const handleRemove = () => {
    onSubmit('remove');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{initialUrl ? 'Edit Link' : 'Add Link'}</DialogTitle>
          {!initialUrl && (
            <DialogDescription>
              Enter the URL for your link. Make sure to select text in the editor first.
            </DialogDescription>
          )}
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="link-url" className="text-right">
              URL
            </Label>
            <Input
              id="link-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="col-span-3"
              placeholder="https://example.com"
            />
          </div>
        </div>
        <DialogFooter>
          {initialUrl && (
            <Button variant="destructive" onClick={handleRemove}>
              Remove Link
            </Button>
          )}
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={handleSubmit}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default LinkDialog;
