import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { createTestQueryClient } from '@support/queryClient';
import api from '@util/federalistApi';
import AtuPackage from '.';

jest.mock('@actions/notificationActions');

const atuPackage = (data) => ({ data, missingFields: [], missingSections: [] });

describe('<AtuPackage />', () => {
  afterEach(() => jest.restoreAllMocks());

  it('loads the saved package and saves changes', async () => {
    jest
      .spyOn(api, 'fetchSiteAtuPackage')
      .mockResolvedValue(atuPackage({ website: { name: 'Example' } }));
    const save = jest
      .spyOn(api, 'saveSiteAtuPackage')
      .mockImplementation((siteId, data) => Promise.resolve(atuPackage(data)));
    const QueryWrapper = createTestQueryClient()();

    render(
      <QueryWrapper>
        <MemoryRouter initialEntries={['/sites/1/atu-package/form']}>
          <Routes>
            <Route path="/sites/:id/atu-package/form" element={<AtuPackage />} />
          </Routes>
        </MemoryRouter>
      </QueryWrapper>,
    );

    const siteName = await screen.findByLabelText(/Site name/);
    expect(siteName).toHaveValue('Example');

    fireEvent.change(siteName, { target: { value: 'Example site' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(save).toHaveBeenCalled());
    expect(save.mock.calls[0][0]).toBe('1');
    expect(save.mock.calls[0][1].website.name).toBe('Example site');
  });

  it('shows a general message when the package is not available', async () => {
    jest
      .spyOn(api, 'fetchSiteAtuPackage')
      .mockRejectedValue(
        Object.assign(new Error('Not found'), { response: { status: 404 } }),
      );
    const QueryWrapper = createTestQueryClient()();

    render(
      <QueryWrapper>
        <MemoryRouter initialEntries={['/sites/1/atu-package/form']}>
          <Routes>
            <Route path="/sites/:id/atu-package/form" element={<AtuPackage />} />
          </Routes>
        </MemoryRouter>
      </QueryWrapper>,
    );

    expect(
      await screen.findByText('ATU package is not available for this site'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
  });
});
