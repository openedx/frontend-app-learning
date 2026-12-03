import { getPathwayTabUrl } from './urls';

describe('getPathwayTabUrl', () => {
  it("builds the URL of the pathway's tab under Learning's pathway route", () => {
    expect(getPathwayTabUrl('pathway-1', 'outline')).toBe('/learning/pathway/pathway-1/outline');
  });
});
