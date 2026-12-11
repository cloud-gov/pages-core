const NOT_PROVIDED = 'Not provided';

const CONTACT_FIELDS = [
  ['fullName', 'Full Name'],
  ['title', 'Title'],
  ['email', 'Email'],
  ['phone', 'Phone Number'],
];

const WEBSITE_FIELDS = [
  ['name', 'Site Name'],
  ['agencyAcronym', 'Acronym'],
  ['organization', 'Agency/Site Organization'],
  ['description', 'Site Description'],
];

const REVIEW_FIELDS = [
  ['pii', 'Personally Identifiable Information (PII)'],
  ['sensitiveInfo', 'Sensitive Government Information'],
  ['linksAttachments', 'Links and Attachments'],
  ['accessibility', 'Formatting and Accessibility'],
];

const textValue = (value) =>
  typeof value === 'string' && value.trim() ? value : NOT_PROVIDED;

const reviewValue = (value) => {
  if (value === true) return 'Yes';
  if (value === false) return 'No';
  return 'Unanswered';
};

const contactFields = (organizationLabel) =>
  organizationLabel
    ? [...CONTACT_FIELDS, ['organization', organizationLabel]]
    : CONTACT_FIELDS;

const sectionDefinitions = (data) => {
  const contacts = data.contacts || {};
  const thirdParties = Array.isArray(contacts.thirdParties) ? contacts.thirdParties : [];

  return [
    {
      title: 'Agency Website Owner',
      path: 'contacts.owner',
      values: contacts.owner,
      fields: contactFields(),
      format: textValue,
    },
    {
      title: 'Agency Website Manager',
      path: 'contacts.manager',
      values: contacts.manager,
      fields: contactFields(),
      format: textValue,
    },
    {
      title: 'Agency Information Security Office Representative',
      path: 'contacts.security',
      values: contacts.security,
      fields: contactFields('Agency, Program office or Division'),
      format: textValue,
    },
    ...thirdParties.map((representative, index) => ({
      title: `Third Party Organization/Company Representative #${index + 1}`,
      path: `contacts.thirdParties.${index}`,
      values: representative,
      fields: contactFields('Agency, Program office or Company name'),
      format: textValue,
    })),
    {
      title: 'Website Information',
      path: 'website',
      values: data.website,
      fields: WEBSITE_FIELDS,
      format: textValue,
    },
    {
      title: 'Content Review Checklist',
      path: 'reviews',
      values: data.reviews,
      fields: REVIEW_FIELDS,
      format: reviewValue,
    },
  ];
};

const getMissingSections = (data, missingFields) => {
  const missing = new Set(missingFields);

  return sectionDefinitions(data || {})
    .map(({ title, path, values, fields, format }) => ({
      title,
      missing: fields
        .filter(([key]) => missing.has(`${path}.${key}`))
        .map(([, label]) => label),
      fields: fields.map(([key, label]) => ({
        label,
        value: format((values || {})[key]),
      })),
    }))
    .filter((section) => section.missing.length > 0);
};

module.exports = {
  getMissingSections,
};
