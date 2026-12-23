import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { createTestQueryClient } from '@support/queryClient';
import api from '@util/federalistApi';
import AtuPackagePreview from './preview';

function renderPreview(html) {
  jest.spyOn(api, 'fetchSiteAtuPackagePreview').mockResolvedValue({ html });
  const QueryWrapper = createTestQueryClient()();

  return render(
    <QueryWrapper>
      <MemoryRouter initialEntries={['/sites/1/atu-package/preview']}>
        <Routes>
          <Route path="/sites/:id/atu-package/preview" element={<AtuPackagePreview />} />
        </Routes>
      </MemoryRouter>
    </QueryWrapper>,
  );
}

describe('<AtuPackagePreview />', () => {
  afterEach(() => jest.restoreAllMocks());

  it('shows a general message when the package is not available', async () => {
    jest
      .spyOn(api, 'fetchSiteAtuPackagePreview')
      .mockRejectedValue(
        Object.assign(new Error('Not found'), { response: { status: 404 } }),
      );
    const QueryWrapper = createTestQueryClient()();

    render(
      <QueryWrapper>
        <MemoryRouter initialEntries={['/sites/1/atu-package/preview']}>
          <Routes>
            <Route
              path="/sites/:id/atu-package/preview"
              element={<AtuPackagePreview />}
            />
          </Routes>
        </MemoryRouter>
      </QueryWrapper>,
    );

    expect(
      await screen.findByText('ATU package is not available for this site'),
    ).toBeInTheDocument();
  });

  it('renders the document html', async () => {
    renderPreview('<h1>Authority to Use (ATU) Package</h1>');

    expect(
      await screen.findByRole('heading', { name: 'Authority to Use (ATU) Package' }),
    ).toBeInTheDocument();
  });

  it('opens the document for printing', async () => {
    const open = jest.spyOn(window, 'open').mockImplementation(() => null);
    renderPreview('<p>Document</p>');

    const [printButton] = await screen.findAllByRole('button', {
      name: 'Print / Save as PDF',
    });
    fireEvent.click(printButton);

    expect(open).toHaveBeenCalledWith(
      '/v0/site/1/atu-package/document?print=1',
      '_blank',
    );
  });
});
