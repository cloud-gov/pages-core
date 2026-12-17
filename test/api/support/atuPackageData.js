const contact = {
  fullName: 'Jane Doe',
  title: 'Director',
  email: 'jane@agency.gov',
  phone: '202-555-0100',
};

module.exports = {
  contacts: {
    owner: contact,
    manager: contact,
    security: { ...contact, organization: 'Office of the CIO' },
    thirdParties: [{ ...contact, organization: 'Vendor Inc' }],
  },
  website: {
    name: 'Example',
    agencyAcronym: 'EX',
    organization: 'Example Agency',
    description: 'An example site',
  },
  reviews: {
    pii: true,
    sensitiveInfo: true,
    linksAttachments: false,
    accessibility: true,
  },
};
