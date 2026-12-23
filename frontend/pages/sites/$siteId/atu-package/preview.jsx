import React, { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import AlertBanner from '@shared/alertBanner';
import LoadingIndicator from '@shared/LoadingIndicator';
import AtuPackageUnavailable, { isAtuPackageUnavailable } from './Unavailable';
import { useSiteAtuPackagePreview } from '@hooks/useSiteAtuPackage';

function printDocument(siteId) {
  window.open(`/v0/site/${siteId}/atu-package/document?print=1`, '_blank');
}

function AtuPackagePreview() {
  const { id } = useParams();
  const { html, isPending, error } = useSiteAtuPackagePreview(id);
  const sanitizedHtml = useMemo(() => DOMPurify.sanitize(html || ''), [html]);

  if (isPending) {
    return <LoadingIndicator />;
  }

  if (isAtuPackageUnavailable(error)) {
    return <AtuPackageUnavailable />;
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
