const { Validator } = require('jsonschema');

const requiredForCompletion = (schema) => ({ ...schema, requiredForCompletion: true });

const text = { type: 'string' };
const requiredText = requiredForCompletion(text);
const EMAIL_PATTERN = '^[^\\s@]+@[^\\s@.]+(?:\\.[^\\s@.]+)+$';
const PHONE_PATTERN =
  '^\\+?(?:[\\s().-]*\\d){10,15}[\\s().-]*(?:(?:[xX]|[eE][xX][tT]\\.?)\\s*\\d{1,6})?$';
const optionalPattern = (pattern) => ({
  type: 'string',
  anyOf: [{ maxLength: 0 }, { pattern }],
});
const requiredEmail = requiredForCompletion(optionalPattern(EMAIL_PATTERN));
const requiredPhone = requiredForCompletion(optionalPattern(PHONE_PATTERN));
const requiredReviewAnswer = requiredForCompletion({ type: ['boolean', 'null'] });

const contactProperties = {
  fullName: requiredText,
  title: text,
  email: requiredEmail,
  phone: requiredPhone,
};

const contact = {
  type: 'object',
  additionalProperties: false,
  properties: contactProperties,
};

const contactWithOrganization = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ...contactProperties,
    organization: requiredText,
  },
};

const ATU_PACKAGE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    contacts: {
      type: 'object',
      additionalProperties: false,
      properties: {
        owner: contact,
        manager: contact,
        security: contactWithOrganization,
        thirdParties: {
          type: 'array',
          items: contactWithOrganization,
        },
      },
    },
    website: {
      type: 'object',
      additionalProperties: false,
      properties: {
        name: requiredText,
        agencyAcronym: requiredText,
        organization: requiredText,
        description: requiredText,
      },
    },
    reviews: {
      type: 'object',
      additionalProperties: false,
      properties: {
        pii: requiredReviewAnswer,
        sensitiveInfo: requiredReviewAnswer,
        linksAttachments: requiredReviewAnswer,
        accessibility: requiredReviewAnswer,
      },
    },
  },
};

const validator = new Validator();

const validateAtuPackageData = (data) =>
  validator.validate(data, ATU_PACKAGE_SCHEMA).errors.map((error) => error.stack);

const isEmpty = (value) =>
  value === undefined || value === null || (typeof value === 'string' && !value.trim());

const collectMissingFields = (schema, value, path) => {
  if (schema.properties) {
    return Object.entries(schema.properties).flatMap(([key, propertySchema]) =>
      collectMissingFields(propertySchema, value?.[key], [...path, key]),
    );
  }

  if (schema.items) {
    const items = Array.isArray(value) ? value : [];
    return items.flatMap((item, index) =>
      collectMissingFields(schema.items, item, [...path, index]),
    );
  }

  return schema.requiredForCompletion && isEmpty(value) ? [path.join('.')] : [];
};

const getMissingFields = (data) => collectMissingFields(ATU_PACKAGE_SCHEMA, data, []);

module.exports = {
  ATU_PACKAGE_SCHEMA,
  getMissingFields,
  validateAtuPackageData,
};
