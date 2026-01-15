import { useEffect } from "react";

interface SEOProps {
  title: string;
  description?: string;
}

export function useSEO({ title, description }: SEOProps) {
  useEffect(() => {
    const baseTitle = "CaseBrief AI";
    document.title = title === baseTitle ? title : `${title} | ${baseTitle}`;

    if (description) {
      let metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute("content", description);
      }
    }

    return () => {
      document.title = "CaseBrief AI - AI-Powered Legal Case Summarization for Attorneys";
    };
  }, [title, description]);
}
