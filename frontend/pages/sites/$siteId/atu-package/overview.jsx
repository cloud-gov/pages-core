import React from 'react';
import { Link, useParams } from 'react-router-dom';
import LoadingIndicator from '@shared/LoadingIndicator';
import { useSiteAtuPackage } from '@hooks/useSiteAtuPackage';
import AtuPackageUnavailable, { isAtuPackageUnavailable } from './Unavailable';

function AtuPackageOverview() {
  const { id } = useParams();
  const { isPending, error } = useSiteAtuPackage(id);

  if (isPending) {
    return <LoadingIndicator />;
  }

  if (isAtuPackageUnavailable(error)) {
    return <AtuPackageUnavailable />;
  }

  return (
    <div className="grid-row">
      <div className="grid-col-12">
        <p className="font-body-sm line-height-sans-4 measure-6">
          The site authorization is used to manage the information related to the
          Authority to Use (ATU) documentation.
        </p>
        <ul className="usa-list font-body-sm line-height-sans-4 measure-6">
          <li>
            <strong>
              <Link to={`/sites/${id}/atu-package/form`}>Form</Link>
            </strong>
            : collects the site&apos;s contacts, website information, and content review
            answers. Fields marked with an asterisk (*) are required for a complete
            package. An incomplete package can be saved and finished later.
          </li>
          <li>
            <strong>
              <Link to={`/sites/${id}/atu-package/preview`}>Preview</Link>
            </strong>
            : shows the ATU package built from the saved information, with any missing
            required fields listed at the top.
          </li>
          <li>
            <strong>Print or save as PDF</strong>: the preview can be printed or saved as
            a PDF from the browser.
          </li>
        </ul>
      </div>
    </div>
  );
}

export { AtuPackageOverview };
export default AtuPackageOverview;
