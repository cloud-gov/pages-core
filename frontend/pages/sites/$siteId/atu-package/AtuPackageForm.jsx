import React, { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import AlertBanner from '@shared/alertBanner';
import Dialog from '@shared/Dialog';
import notificationActions from '@actions/notificationActions';

function RequiredMark() {
  return (
    <>
      <span className="usa-hint usa-hint--required" aria-hidden="true">
        *
      </span>
      <span className="usa-sr-only">required</span>
    </>
  );
}

const PANEL_CLASS = 'atu-form-panel border-1px border-base-lighter radius-md padding-3';

const isBlank = (value) =>
  value === null || value === undefined || (typeof value === 'string' && !value.trim());

const FORMAT_RULES = {
  email: {
    pattern: /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/,
    message: 'Enter an email address in the correct format, like name@agency.gov.',
  },
  phone: {
    pattern: /^\+?(?:[\s().-]*\d){10,15}[\s().-]*(?:(?:x|ext\.?)\s*\d{1,6})?$/i,
    message: 'Enter a phone number with 10 to 15 digits, like 202-555-0100.',
  },
};

const formatError = (key, value) => {
  const rule = FORMAT_RULES[key];
  return rule && !isBlank(value) && !rule.pattern.test(value) ? rule.message : null;
};

const emptyContact = () => ({ fullName: '', title: '', email: '', phone: '' });

const emptyContactWithOrganization = () => ({ ...emptyContact(), organization: '' });

function toFormValues(data = {}) {
  const { contacts = {}, website = {}, reviews = {} } = data;

  return {
    contacts: {
      owner: { ...emptyContact(), ...contacts.owner },
      manager: { ...emptyContact(), ...contacts.manager },
      security: { ...emptyContactWithOrganization(), ...contacts.security },
      thirdParties: (contacts.thirdParties || []).map((representative) => ({
        ...emptyContactWithOrganization(),
        ...representative,
      })),
    },
    website: {
      name: '',
      agencyAcronym: '',
      organization: '',
      description: '',
      ...website,
    },
    reviews: {
      pii: reviews.pii ?? null,
      sensitiveInfo: reviews.sensitiveInfo ?? null,
      linksAttachments: reviews.linksAttachments ?? null,
      accessibility: reviews.accessibility ?? null,
    },
  };
}

function TextField({
  id,
  label,
  value,
  required,
  missing,
  error,
  type,
  multiline,
  onChange,
  onBlur,
}) {
  const Input = multiline ? 'textarea' : 'input';
  const invalid = missing || !!error;
  const errorId = `${id}-error`;

  return (
    <div className="usa-form-group margin-bottom-2">
      <label
        className={`usa-label text-bold ${invalid ? 'usa-label--error' : ''}`}
        htmlFor={id}
      >
        {label}
        {required && (
          <>
            {' '}
            <RequiredMark />
          </>
        )}
      </label>
      {error && (
        <span className="usa-error-message" id={errorId}>
          {error}
        </span>
      )}
      <Input
        className={`usa-input ${invalid ? 'usa-input--error' : ''}`}
        id={id}
        name={id}
        type={multiline ? undefined : type}
        value={value}
        aria-invalid={invalid || undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
      />
    </div>
  );
}

TextField.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  required: PropTypes.bool,
  missing: PropTypes.bool,
  error: PropTypes.string,
  type: PropTypes.string,
  multiline: PropTypes.bool,
  onChange: PropTypes.func.isRequired,
  onBlur: PropTypes.func,
};

TextField.defaultProps = {
  required: false,
  missing: false,
  error: null,
  onBlur: undefined,
  type: 'text',
  multiline: false,
};

function ContactFields({
  idPrefix,
  path,
  contact,
  organizationLabel,
  isFlagged,
  errorFor,
  onFieldTouch,
  onChange,
}) {
  const fieldProps = (key) => {
    const id = `${idPrefix}-${key}`;
    return {
      id,
      value: contact[key],
      missing: isFlagged(`${path}.${key}`, contact[key]),
      error: errorFor(id, key, contact[key]),
      onChange: (value) => {
        onFieldTouch(id);
        onChange({ ...contact, [key]: value });
      },
      onBlur: () => onFieldTouch(id),
    };
  };

  return (
    <>
      <TextField label="Full name" required {...fieldProps('fullName')} />
      <TextField label="Title" {...fieldProps('title')} />
      <TextField label="Email" type="email" required {...fieldProps('email')} />
      <TextField label="Phone number" type="tel" required {...fieldProps('phone')} />
      {organizationLabel && (
        <TextField label={organizationLabel} required {...fieldProps('organization')} />
      )}
    </>
  );
}

ContactFields.propTypes = {
  idPrefix: PropTypes.string.isRequired,
  path: PropTypes.string.isRequired,
  isFlagged: PropTypes.func.isRequired,
  errorFor: PropTypes.func.isRequired,
  onFieldTouch: PropTypes.func.isRequired,
  contact: PropTypes.objectOf(PropTypes.string).isRequired,
  organizationLabel: PropTypes.string,
  onChange: PropTypes.func.isRequired,
};

ContactFields.defaultProps = {
  organizationLabel: null,
};

function ReviewQuestion({ name, label, description, value, missing, onChange }) {
  const options = [
    { label: 'Yes', value: true },
    { label: 'No', value: false },
  ];

  return (
    <fieldset
      className={`usa-fieldset margin-bottom-5 ${missing ? 'usa-form-group--error' : ''}`}
    >
      <legend className="usa-legend text-normal maxw-none">
        <span className="text-bold">{label}</span> <RequiredMark />: {description}
      </legend>
      <div className="display-flex flex-row flex-wrap flex-align-center">
        {options.map((option) => {
          const id = `review-${name}-${String(option.value)}`;
          return (
            <div className="usa-radio margin-right-4" key={id}>
              <input
                className="usa-radio__input"
                id={id}
                type="radio"
                name={`review-${name}`}
                checked={value === option.value}
                onChange={() => onChange(option.value)}
              />
              <label className="usa-radio__label" htmlFor={id}>
                {option.label}
              </label>
            </div>
          );
        })}
        {value !== null && (
          <button
            type="button"
            className="usa-button--unstyled margin-top-105"
            aria-label={`Clear ${label} answer`}
            onClick={() => onChange(null)}
          >
            Clear
          </button>
        )}
      </div>
    </fieldset>
  );
}

ReviewQuestion.propTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  value: PropTypes.bool,
  missing: PropTypes.bool,
  onChange: PropTypes.func.isRequired,
};

ReviewQuestion.defaultProps = {
  value: null,
  missing: false,
};

function AtuPackageForm({ savedData, missingFields, missingSections, onSave, isSaving }) {
  const savedValues = useMemo(() => toFormValues(savedData), [savedData]);
  const [values, setValues] = useState(savedValues);
  const [saveError, setSaveError] = useState(null);
  const [hasSaved, setHasSaved] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [touched, setTouched] = useState({});
  const [showFormatErrors, setShowFormatErrors] = useState(false);

  const hasUnsavedChanges = JSON.stringify(values) !== JSON.stringify(savedValues);

  const resetForm = () => {
    setValues(savedValues);
    setSaveError(null);
    setTouched({});
    setShowFormatErrors(false);
    setIsResetDialogOpen(false);
  };

  const markTouched = (id) => setTouched((current) => ({ ...current, [id]: true }));
  const errorFor = (id, key, value) =>
    showFormatErrors || touched[id] ? formatError(key, value) : null;

  const firstFormatErrorId = () => {
    const { owner, manager, security, thirdParties: reps } = values.contacts;
    const contacts = [
      ['owner', owner],
      ['manager', manager],
      ['security', security],
      ...reps.map((rep, index) => [`thirdParties-${index}`, rep]),
    ];
    const invalid = contacts
      .flatMap(([name, contact]) =>
        ['email', 'phone'].map((key) => [`contacts-${name}-${key}`, key, contact[key]]),
      )
      .find(([, key, value]) => formatError(key, value));
    return invalid ? invalid[0] : null;
  };

  const missingSet = useMemo(() => new Set(missingFields), [missingFields]);
  const isFlagged = (path, value) => hasSaved && missingSet.has(path) && isBlank(value);

  const setContact = (key, contact) =>
    setValues({ ...values, contacts: { ...values.contacts, [key]: contact } });

  const contactProps = (key) => ({
    idPrefix: `contacts-${key}`,
    path: `contacts.${key}`,
    isFlagged,
    errorFor,
    onFieldTouch: markTouched,
    contact: values.contacts[key],
    onChange: (contact) => setContact(key, contact),
  });

  const setThirdParties = (thirdParties) =>
    setValues({ ...values, contacts: { ...values.contacts, thirdParties } });

  const setWebsite = (key, value) =>
    setValues({ ...values, website: { ...values.website, [key]: value } });

  const websiteProps = (key) => ({
    id: `website-${key}`,
    value: values.website[key],
    required: true,
    missing: isFlagged(`website.${key}`, values.website[key]),
    onChange: (value) => setWebsite(key, value),
  });

  const setReview = (key, value) =>
    setValues({ ...values, reviews: { ...values.reviews, [key]: value } });

  const reviewProps = (key) => ({
    name: key,
    value: values.reviews[key],
    missing: isFlagged(`reviews.${key}`, values.reviews[key]),
    onChange: (value) => setReview(key, value),
  });

  const handleSubmit = (event) => {
    event.preventDefault();

    const invalidId = firstFormatErrorId();
    if (invalidId) {
      setShowFormatErrors(true);
      document.getElementById(invalidId)?.focus();
      return Promise.resolve();
    }

    return onSave(values)
      .then((saved) => {
        setSaveError(null);
        setHasSaved(true);
        setValues(toFormValues(saved.data));
        notificationActions.success('Saved the ATU package.');
      })
      .catch((error) => setSaveError(error.message));
  };

  const { thirdParties } = values.contacts;

  return (
    <form onSubmit={handleSubmit} aria-label="ATU package" noValidate>
      {saveError && (
        <AlertBanner
          status="error"
          header="Your changes were not saved."
          message={`${saveError} Your entries are kept so you can try again.`}
        />
      )}
      {hasSaved && missingSections.length > 0 && (
        <AlertBanner
          status="error"
          message={
            <strong>
              The following fields required for a complete package are missing:
            </strong>
          }
        >
          {missingSections.map((section) => (
            <p className="usa-alert__text" key={section.title}>
              <strong>{section.title}</strong>: {section.missing.join(', ')}
            </p>
          ))}
        </AlertBanner>
      )}
      <p className="usa-hint">
        Fields marked with{' '}
        <span className="usa-hint--required" aria-hidden="true">
          *
        </span>
        <span className="usa-sr-only">an asterisk</span> are required for a complete
        package.
      </p>

      <h3 className="font-heading-xl margin-top-4 margin-bottom-2">
        Site points of contact
      </h3>
      <div className={`${PANEL_CLASS} margin-bottom-2`}>
        <fieldset className="usa-fieldset">
          <legend className="usa-legend font-sans-lg text-bold maxw-none">
            Agency website owner
          </legend>
          <ContactFields {...contactProps('owner')} />
        </fieldset>
      </div>
      <div className={`${PANEL_CLASS} margin-bottom-2`}>
        <fieldset className="usa-fieldset">
          <legend className="usa-legend font-sans-lg text-bold maxw-none">
            Agency website manager
          </legend>
          <ContactFields {...contactProps('manager')} />
        </fieldset>
      </div>
      <div className={PANEL_CLASS}>
        <fieldset className="usa-fieldset">
          <legend className="usa-legend font-sans-lg text-bold maxw-none">
            Agency information security office representative
          </legend>
          <ContactFields
            {...contactProps('security')}
            organizationLabel="Agency, program office, or division"
          />
        </fieldset>
      </div>

      <h3 className="font-heading-xl margin-top-4 margin-bottom-2">
        Third-party representatives
      </h3>
      <p className="font-body-sm line-height-sans-4 measure-6">
        Optional. Add one for each contractor or company that manages this site.
      </p>
      {thirdParties.map((representative, index) => (
        <div className={`${PANEL_CLASS} margin-bottom-2`} key={index}>
          <fieldset className="usa-fieldset">
            <legend className="usa-legend font-sans-lg text-bold maxw-none">
              Third-party representative #{index + 1}
            </legend>
            <ContactFields
              idPrefix={`contacts-thirdParties-${index}`}
              path={`contacts.thirdParties.${index}`}
              isFlagged={isFlagged}
              errorFor={errorFor}
              onFieldTouch={markTouched}
              contact={representative}
              organizationLabel="Agency, program office, or company name"
              onChange={(contact) =>
                setThirdParties(
                  thirdParties.map((rep, i) => (i === index ? contact : rep)),
                )
              }
            />
            <button
              type="button"
              className="usa-button--unstyled"
              onClick={() => setThirdParties(thirdParties.filter((_, i) => i !== index))}
            >
              Remove third-party representative #{index + 1}
            </button>
          </fieldset>
        </div>
      ))}
      <button
        type="button"
        className="usa-button usa-button--outline"
        onClick={() => setThirdParties([...thirdParties, emptyContactWithOrganization()])}
      >
        Add a third-party representative
      </button>

      <h3 className="font-heading-xl margin-top-4 margin-bottom-2">
        Website information
      </h3>
      <div className={PANEL_CLASS}>
        <fieldset className="usa-fieldset margin-bottom-4">
          <legend className="usa-sr-only">Website information</legend>
          <TextField label="Site name" {...websiteProps('name')} />
          <TextField label="Agency acronym" {...websiteProps('agencyAcronym')} />
          <TextField label="Agency/site organization" {...websiteProps('organization')} />
          <TextField
            label="Site description"
            multiline
            {...websiteProps('description')}
          />
        </fieldset>
      </div>

      <h3 className="font-heading-xl margin-top-4 margin-bottom-2">
        Content review checklist
      </h3>
      <div className={PANEL_CLASS}>
        <ReviewQuestion
          label="Personally Identifiable Information (PII)"
          description={
            'Content was carefully reviewed to confirm it does not contain PII that ' +
            'could compromise privacy or violate compliance standards.'
          }
          {...reviewProps('pii')}
        />
        <ReviewQuestion
          label="Sensitive government information"
          description={
            'Content was carefully reviewed to confirm it does not contain any ' +
            'sensitive government information.'
          }
          {...reviewProps('sensitiveInfo')}
        />
        <ReviewQuestion
          label="Links and attachments"
          description={
            'Content was carefully reviewed to verify that all links and attachments ' +
            'are secure, appropriate, and compliant with public web standards.'
          }
          {...reviewProps('linksAttachments')}
        />
        <ReviewQuestion
          label="Formatting and accessibility"
          description={
            'Content was reviewed to confirm accessibility compliance and clarity ' +
            'for all users.'
          }
          {...reviewProps('accessibility')}
        />
      </div>

      <div className="usa-button-group margin-y-2 margin-x-0">
        <button
          type="button"
          className="usa-button usa-button--outline"
          disabled={!hasUnsavedChanges || isSaving}
          onClick={() => setIsResetDialogOpen(true)}
        >
          Reset
        </button>
        <button
          type="submit"
          className="usa-button usa-button--primary"
          disabled={isSaving}
        >
          {isSaving ? 'Saving…' : 'Save'}
        </button>
      </div>
      <Dialog
        open={isResetDialogOpen}
        header="Discard unsaved changes?"
        message="All changes since your last save will be discarded."
        primaryButton="Discard changes"
        primaryHandler={resetForm}
        secondaryButton="Cancel"
        secondaryHandler={() => setIsResetDialogOpen(false)}
        closeHandler={() => setIsResetDialogOpen(false)}
      />
    </form>
  );
}

AtuPackageForm.propTypes = {
  savedData: PropTypes.object.isRequired,
  missingFields: PropTypes.arrayOf(PropTypes.string).isRequired,
  missingSections: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string.isRequired,
      missing: PropTypes.arrayOf(PropTypes.string).isRequired,
    }),
  ),
  onSave: PropTypes.func.isRequired,
  isSaving: PropTypes.bool,
};

AtuPackageForm.defaultProps = {
  missingSections: [],
  isSaving: false,
};

export default AtuPackageForm;
