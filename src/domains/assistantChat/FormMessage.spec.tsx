import { render, screen } from '@testing-library/react';
import {
    EInputType,
    EMessageType,
    IForm,
    IFormInputProperties,
    IMessage,
    TFormValue,
} from '@/domains/assistant/Assistant.model';
import FormMessage from './FormMessage';

const answered = (field: Partial<IFormInputProperties>, value: TFormValue): IMessage => ({
    id: 'form-1',
    type: EMessageType.FORM,
    author: 'AGENT',
    sentAt: new Date(),
    content: {
        fields: [{ id: 'field', type: EInputType.TEXT_INPUT, label: 'Field', ...field }],
        response: { content: { reference: 'form-1', responses: [{ id: 'field', value }] } },
    } as IForm,
});

describe('FormMessage', () => {
    it('renders nothing while the form is unanswered', () => {
        const message = { ...answered({}, 'x'), content: { fields: [] } as IForm };
        const { container } = render(<FormMessage message={message} />);
        expect(container).toBeEmptyDOMElement();
    });

    it('never shows the value of a secret field', () => {
        render(<FormMessage message={answered({ secret: true }, 'super-secret-token')} />);
        expect(screen.queryByText(/super-secret-token/)).not.toBeInTheDocument();
        expect(screen.getByText(/••••••••/)).toBeInTheDocument();
    });

    it('shows booleans as Yes and No', () => {
        const { unmount } = render(<FormMessage message={answered({ type: EInputType.BOOLEAN_INPUT }, true)} />);
        expect(screen.getByText(/Yes/)).toBeInTheDocument();
        unmount();

        render(<FormMessage message={answered({ type: EInputType.BOOLEAN_INPUT }, false)} />);
        expect(screen.getByText(/No/)).toBeInTheDocument();
    });

    it('shows option labels, including multi-selects', () => {
        const options = [
            { id: 'bl', option: 'Brainlife' },
            { id: 'd', option: 'DANDI' },
        ];
        render(<FormMessage message={answered({ type: EInputType.ENUM_INPUT, options }, 'bl,d')} />);
        expect(screen.getByText(/Brainlife, DANDI/)).toBeInTheDocument();
    });

    it('shows a dash for an empty answer', () => {
        render(<FormMessage message={answered({}, '')} />);
        expect(screen.getByText(/—/)).toBeInTheDocument();
    });

    it('shows the submit label when there was nothing to answer', () => {
        const message = {
            ...answered({}, null),
            content: {
                submitLabel: 'Approved',
                fields: [],
                response: { content: { reference: 'form-1', responses: [] } },
            } as IForm,
        };
        render(<FormMessage message={message} />);
        expect(screen.getByText('Approved')).toBeInTheDocument();
    });
});
