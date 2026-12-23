const { expect } = require('chai');
const {
  getMissingFields,
  validateAtuPackageData,
} = require('../../../../api/utils/atuPackageSchema');
const completeData = require('../../support/atuPackageData');

describe('atuPackageSchema', () => {
  describe('.validateAtuPackageData', () => {
    it('accepts complete data', () => {
      expect(validateAtuPackageData(completeData)).to.be.empty;
    });

    it('accepts partial data', () => {
      const data = { website: { name: 'Example' }, reviews: { pii: null } };

      expect(validateAtuPackageData(data)).to.be.empty;
    });

    it('rejects unknown keys', () => {
      expect(validateAtuPackageData({ unknown: 1 })).to.have.length(1);
    });
  });

  describe('.getMissingFields', () => {
    it('lists the empty required fields', () => {
      const missing = getMissingFields({ website: { name: 'Example' } });

      expect(missing).to.include('website.agencyAcronym');
      expect(missing).to.include('reviews.pii');
      expect(missing).not.to.include('website.name');
    });

    it('returns nothing for complete data', () => {
      expect(getMissingFields(completeData)).to.be.empty;
    });

    it('treats a No review answer as answered', () => {
      const missing = getMissingFields({ reviews: { pii: false } });

      expect(missing).not.to.include('reviews.pii');
    });

    it('lists the empty fields of each third-party representative', () => {
      const missing = getMissingFields({
        contacts: { thirdParties: [{ fullName: 'A' }] },
      });

      expect(missing).to.include('contacts.thirdParties.0.email');
      expect(missing).not.to.include('contacts.thirdParties.0.fullName');
    });
  });
});
