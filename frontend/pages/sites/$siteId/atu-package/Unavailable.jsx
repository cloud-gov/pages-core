import React from 'react';
import AlertBanner from '@shared/alertBanner';

// Shown when the API answers 404 for the site's ATU package. The wording is
// deliberately general: it doesn't say why the package isn't available.
export function isAtuPackageUnavailable(error) {
  return error?.response?.status === 404;
}

export default function AtuPackageUnavailable() {
  return (
    // AlertBanner needs a message, so the bold title is passed as the message.
    <AlertBanner
      status="info"
      message={<strong>ATU package is not available for this site</strong>}
    />
  );
}
