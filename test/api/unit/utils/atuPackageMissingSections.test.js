const { expect } = require('chai');
const { getMissingFields } = require('../../../../api/utils/atuPackageSchema');
const { getMissingSections } = require('../../../../api/utils/atuPackageMissingSections');
const completeData = require('../../support/atuPackageData');

const sectionsFor = (data) => getMissingSections(data, getMissingFields(data));

describe('atuPackageMissingSections', () => {
  describe('.getMissingSections', () => {
    it('returns no sections for complete data', () => {
      expect(sectionsFor(completeData)).to.be.empty;
    });

    it('returns the titles and missing labels of incomplete sections', () => {
      const data = {
        ...completeData,
        website: { ...completeData.website, agencyAcronym: '' },
        reviews: { ...completeData.reviews, pii: null },
      };

      const sections = sectionsFor(data);

      expect(sections.map(({ title, missing }) => ({ title, missing }))).to.deep.eq([
        { title: 'Website Information', missing: ['Acronym'] },
        {
          title: 'Content Review Checklist',
          missing: ['Personally Identifiable Information (PII)'],
        },
      ]);
    });

    it('formats the field values of a section', () => {
      const data = { ...completeData, reviews: { ...completeData.reviews, pii: null } };

      const [reviews] = sectionsFor(data);

      expect(reviews.fields).to.deep.include({
        label: 'Personally Identifiable Information (PII)',
        value: 'Unanswered',
      });
      expect(reviews.fields).to.deep.include({
        label: 'Links and Attachments',
        value: 'No',
      });
    });
  });
});
