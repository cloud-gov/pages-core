import React, { useEffect, useMemo, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import AlertBanner from '@shared/alertBanner';
import LoadingIndicator from '@shared/LoadingIndicator';
import { useSiteAtuPackagePreview } from '@hooks/useSiteAtuPackage';

export const documentUrl = (siteId) => `/v0/site/${siteId}/atu-package/document`;

export function printDocument(siteId) {
  window.open(`${documentUrl(siteId)}?print=1`, '_blank');
}

function useRouterLinks(containerRef, html) {
  const navigate = useNavigate();

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return undefined;
    }

    const handleClick = (event) => {
      const link = event.target.closest('a');
      const href = link?.getAttribute('href');

      if (href?.startsWith('/sites/')) {
        event.preventDefault();
        navigate(href);
      }
    };

    container.addEventListener('click', handleClick);
    return () => container.removeEventListener('click', handleClick);
  }, [containerRef, html, navigate]);
}

function AtuPackagePreview() {
  const { id } = useParams();
  const { html, isPending, error } = useSiteAtuPackagePreview(id);
  const documentRef = useRef(null);
  const sanitizedHtml = useMemo(() => DOMPurify.sanitize(html || ''), [html]);

  useRouterLinks(documentRef, sanitizedHtml);

  if (isPending) {
    return <LoadingIndicator />;
  }

  if (error) {
    return (
      <AlertBanner
        status="error"
        header="The ATU package document could not be loaded."
        message={error.message}
      />
    );
  }

  const printButton = (
    <button
      type="button"
      className="usa-button usa-button--primary"
      onClick={() => printDocument(id)}
    >
      Print / Save as PDF
    </button>
  );

  return (
    <div className="grid-row">
      <div className="grid-col-12">
        <div className="usa-button-group margin-bottom-2 margin-x-0">{printButton}</div>
        <link rel="stylesheet" href="/styles/atu-package.css" />
        <div
          ref={documentRef}
          className="border-1px border-base-lighter"
          data-testid="atu-package-document"
          dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
        />
        <div className="usa-button-group margin-top-2 margin-x-0">{printButton}</div>
      </div>
    </div>
  );
}

export { AtuPackagePreview };
export default AtuPackagePreview;
