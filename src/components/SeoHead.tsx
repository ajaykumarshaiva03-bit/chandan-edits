import { useEffect } from 'react';
import { useSite } from '../context/SiteContext';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

interface SeoHeadProps {
  title: string;
  description: string;
  breadcrumbs?: BreadcrumbItem[];
  articleSchema?: {
    headline: string;
    description: string;
    datePublished?: string | null;
    dateModified?: string | null;
    image?: string | null;
    authorName?: string;
  };
  noIndex?: boolean;
}

function setMetaTag(selector: string, attributeName: 'name' | 'property', key: string, content: string) {
  let element = document.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attributeName, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

export function SeoHead({ title, description, breadcrumbs, articleSchema, noIndex }: SeoHeadProps) {
  const { settings } = useSite();
  const brandTitle = settings.site_title || 'CHANDAN EDITS';
  const fullTitle = title.includes(brandTitle) ? title : `${title} | ${brandTitle}`;
  const finalDesc = description || settings.site_description || `${brandTitle} — Creative Portfolio, AI Prompts & Editing Resources.`;

  useEffect(() => {
    document.title = fullTitle;
    const currentUrl = window.location.origin + window.location.pathname;

    setMetaTag('meta[name="description"]', 'name', 'description', finalDesc);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', finalDesc);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', currentUrl);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', finalDesc);

    if (noIndex) {
      setMetaTag('meta[name="robots"]', 'name', 'robots', 'noindex, nofollow');
    } else {
      setMetaTag('meta[name="robots"]', 'name', 'robots', 'index, follow');
    }

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = currentUrl;

    // Structured data JSON-LD
    const existingSchemas = document.querySelectorAll('script[data-seo-schema="true"]');
    existingSchemas.forEach((node) => node.remove());

    const schemas: Record<string, unknown>[] = [];

    if (breadcrumbs && breadcrumbs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          item: `${window.location.origin}${crumb.path}`,
        })),
      });
    }

    if (articleSchema) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: articleSchema.headline,
        description: articleSchema.description,
        datePublished: articleSchema.datePublished || undefined,
        dateModified: articleSchema.dateModified || articleSchema.datePublished || undefined,
        image: articleSchema.image || undefined,
        author: {
          '@type': 'Person',
          name: articleSchema.authorName || brandTitle,
        },
        publisher: {
          '@type': 'Organization',
          name: brandTitle,
        },
      });
    }

    schemas.forEach((schemaObj) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.dataset.seoSchema = 'true';
      script.textContent = JSON.stringify(schemaObj);
      document.head.appendChild(script);
    });

    return () => {
      const nodes = document.querySelectorAll('script[data-seo-schema="true"]');
      nodes.forEach((node) => node.remove());
    };
  }, [fullTitle, finalDesc, breadcrumbs, articleSchema, noIndex, brandTitle]);

  return null;
}
