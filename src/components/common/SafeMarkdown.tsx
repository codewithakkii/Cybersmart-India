import React, { useMemo } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

interface SafeMarkdownProps {
  markdown: string;
  className?: string;
}

export const SafeMarkdown: React.FC<SafeMarkdownProps> = ({ markdown, className = '' }) => {
  const cleanHtml = useMemo(() => {
    const rawHtml = marked.parse(markdown, { async: false, gfm: true, breaks: false }) as string;
    return DOMPurify.sanitize(rawHtml, {
      USE_PROFILES: { html: true },
      FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form'],
      FORBID_ATTR: ['onerror', 'onload', 'onclick', 'style'],
    });
  }, [markdown]);

  return (
    <div
      className={`csi-prose text-[#0F172A] dark:text-[#E2E8F0] ${className}`}
      dangerouslySetInnerHTML={{ __html: cleanHtml }}
    />
  );
};
