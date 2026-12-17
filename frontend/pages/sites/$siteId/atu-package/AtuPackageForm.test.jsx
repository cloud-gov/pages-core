import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import notificationActions from '@actions/notificationActions';
import AtuPackageForm from './AtuPackageForm';

jest.mock('@actions/notificationActions');

function enterSiteName(value) {
  fireEvent.change(screen.getByLabelText(/Site name/), { target: { value } });
}

function clickButton(name) {
  fireEvent.click(screen.getByRole('button', { name }));
}

describe('<AtuPackageForm />', () => {
  const props = {
    savedData: {},
    missingFields: [],
    onSave: jest.fn(),
  };

  it('renders saved values', () => {
    render(<AtuPackageForm {...props} savedData={{ website: { name: 'Example' } }} />);

    expect(screen.getByLabelText(/Site name/)).toHaveValue('Example');
  });

  it('saves the entered values', async () => {
    const onSave = jest.fn((values) => Promise.resolve({ data: values }));
    render(<AtuPackageForm {...props} onSave={onSave} />);

    enterSiteName('Example');
    clickButton('Save');

    await waitFor(() => expect(notificationActions.success).toHaveBeenCalled());
    expect(onSave.mock.calls[0][0].website.name).toBe('Example');
  });

  it('shows missing sections after saving', async () => {
    const onSave = jest.fn(() => Promise.resolve({ data: {} }));
    render(
      <AtuPackageForm
        {...props}
        missingFields={['website.name']}
        missingSections={[{ title: 'Website Information', missing: ['Site Name'] }]}
        onSave={onSave}
      />,
    );

    clickButton('Save');

    expect(await screen.findByText('Website Information')).toBeInTheDocument();
    expect(screen.getByText(/: Site Name/)).toBeInTheDocument();
  });

  it('adds and removes a third-party representative', () => {
    render(<AtuPackageForm {...props} />);

    clickButton('Add a third-party representative');
    expect(screen.getByText('Third-party representative #1')).toBeInTheDocument();

    clickButton('Remove third-party representative #1');
    expect(screen.queryByText('Third-party representative #1')).not.toBeInTheDocument();
  });

  it('answers and clears a review question', () => {
    render(<AtuPackageForm {...props} />);
    const [yes] = screen.getAllByLabelText('Yes');

    fireEvent.click(yes);
    expect(yes).toBeChecked();

    clickButton(/Clear .*PII.* answer/);
    expect(yes).not.toBeChecked();
  });

  it('resets unsaved changes', () => {
    render(<AtuPackageForm {...props} savedData={{ website: { name: 'Example' } }} />);

    enterSiteName('Changed');
    clickButton('Reset');
    clickButton('Discard changes');

    expect(screen.getByLabelText(/Site name/)).toHaveValue('Example');
  });
});
