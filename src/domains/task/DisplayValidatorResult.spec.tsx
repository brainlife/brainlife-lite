import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { ReactElement } from 'react';
import DisplayValidatorResult from './DisplayValidatorResult';
import { IProduct } from './Product.model';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/ui/Plotly', () => ({ default: () => <div /> }));

function renderResult(element: ReactElement) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(element, {
        wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
    });
}

const failed: IProduct = {
    product: { errors: ['tcks: expected a directory', 'tcks.json: expected a file'], warnings: [] },
};

it('says the output was not archived when the validator reports errors', () => {
    renderResult(
        <DisplayValidatorResult
            validatorTask={undefined}
            outputId="tck"
            outputDatatype="tractogram"
            savedProduct={failed}
            token="t"
        />,
    );
    expect(screen.getByText('Validation failed: this output was not archived.')).toBeInTheDocument();
    expect(screen.getByText(/Fix the errors below/)).toBeInTheDocument();
    expect(screen.getByText('Error: tcks: expected a directory')).toBeInTheDocument();
});

it('does not show the notice when validation only has warnings', () => {
    renderResult(
        <DisplayValidatorResult
            validatorTask={undefined}
            outputId="tck"
            outputDatatype="tractogram"
            savedProduct={{ product: { errors: [], warnings: ['tcks: unexpected extra file'] } }}
            token="t"
        />,
    );
    expect(screen.queryByTestId('validator-not-archived')).not.toBeInTheDocument();
    expect(screen.getByText('Warning: tcks: unexpected extra file')).toBeInTheDocument();
});

it('does not claim "not archived" for a dataset that is already archived', () => {
    renderResult(
        <DisplayValidatorResult
            validatorTask={undefined}
            outputId="tck"
            outputDatatype="tractogram"
            savedProduct={failed}
            outputArchived
            token="t"
        />,
    );
    expect(screen.queryByTestId('validator-not-archived')).not.toBeInTheDocument();
});
