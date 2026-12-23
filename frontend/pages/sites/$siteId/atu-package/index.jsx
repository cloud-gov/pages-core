import React from 'react';
import { useParams } from 'react-router-dom';
import AlertBanner from '@shared/alertBanner';
import LoadingIndicator from '@shared/LoadingIndicator';
import AtuPackageUnavailable, { isAtuPackageUnavailable } from './Unavailable';
import { useSiteAtuPackage } from '@hooks/useSiteAtuPackage';
import AtuPackageForm from './AtuPackageForm';

function AtuPackage() {
  const { id } = useParams();
  const { atuPackage, isPending, error, save, isSaving } = useSiteAtuPackage(id);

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
        header="The ATU package could not be loaded."
        message={error.message}
      />
    );
  }

  return (
    <div className="grid-row">
      <div className="grid-col-12">
        <AtuPackageForm
          key={id}
          savedData={atuPackage.data}
          missingFields={atuPackage.missingFields}
          missingSections={atuPackage.missingSections}
          onSave={save}
          isSaving={isSaving}
        />
      </div>
    </div>
  );
}

export { AtuPackage };
export default AtuPackage;
