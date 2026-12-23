import { fireEvent, render, screen } from '@testing-library/react';
import { EInputType, IForm } from '@/domains/assistant/Assistant.model';
import FormPrompt from './FormPrompt';

describe('FormPrompt', () => {
    it('advances tabs as questions are answered and submits all field values', () => {
        const form: IForm = {
            fields: [
                {
                    id: 'q1',
                    type: EInputType.ENUM_INPUT,
                    label: 'Pick a platform',
                    required: true,
                    options: [
                        { id: 'bl', option: 'Brainlife' },
                        { id: 'dandi', option: 'DANDI' },
                    ],
                },
                { id: 'q2', type: EInputType.TEXT_INPUT, label: 'Name it', placeholder: 'name...' },
            ],
            submitLabel: 'Confirm',
        };
        const onSubmit = vi.fn();
        render(<FormPrompt form={form} onSubmit={onSubmit} />);

        // answering the single-select advances to the second question
        fireEvent.click(screen.getByRole('button', { name: 'DANDI' }));
        const input = screen.getByPlaceholderText('name...');
        fireEvent.change(input, { target: { value: 'my-run' } });

        fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
        expect(onSubmit).toHaveBeenCalledWith([
            { id: 'q1', value: 'dandi' },
            { id: 'q2', value: 'my-run' },
        ]);
    });

    it('blocks submit until required fields are answered', () => {
        const form: IForm = {
            fields: [{ id: 'q1', type: EInputType.TEXT_INPUT, label: 'Required one', required: true }],
        };
        const onSubmit = vi.fn();
        render(<FormPrompt form={form} onSubmit={onSubmit} />);
        expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    });

    it('counts "No" as an answer to a required question', () => {
        const form: IForm = {
            fields: [{ id: 'q1', type: EInputType.BOOLEAN_INPUT, label: 'Proceed?', required: true }],
        };
        const onSubmit = vi.fn();
        render(<FormPrompt form={form} onSubmit={onSubmit} />);
        fireEvent.click(screen.getByRole('button', { name: 'No' }));
        fireEvent.click(screen.getByRole('button', { name: 'Send' }));
        expect(onSubmit).toHaveBeenCalledWith([{ id: 'q1', value: false }]);
    });

    it('counts 0 as an answer to a required number', () => {
        const form: IForm = {
            fields: [
                {
                    id: 'q1',
                    type: EInputType.NUMERIC_INPUT,
                    label: 'How many?',
                    required: true,
                    placeholder: 'count',
                },
            ],
        };
        const onSubmit = vi.fn();
        render(<FormPrompt form={form} onSubmit={onSubmit} />);
        fireEvent.change(screen.getByPlaceholderText('count'), { target: { value: '0' } });
        fireEvent.click(screen.getByRole('button', { name: 'Send' }));
        expect(onSubmit).toHaveBeenCalledWith([{ id: 'q1', value: 0 }]);
    });

    it('renders a fieldless form as a single confirmation button', () => {
        const onSubmit = vi.fn();
        render(<FormPrompt form={{ submitLabel: 'Run it' }} onSubmit={onSubmit} />);
        fireEvent.click(screen.getByRole('button', { name: 'Run it' }));
        expect(onSubmit).toHaveBeenCalledWith([]);
    });

    it('renders a secret field as a masked password input', () => {
        const form: IForm = {
            fields: [
                {
                    id: 'token',
                    type: EInputType.TEXT_INPUT,
                    label: 'Token',
                    required: true,
                    secret: true,
                    placeholder: 'paste...',
                },
            ],
        };
        render(<FormPrompt form={form} onSubmit={vi.fn()} />);
        const input = screen.getByPlaceholderText('paste...') as HTMLInputElement;
        expect(input.type).toBe('password');
    });

    it('joins multi-select values with commas', () => {
        const form: IForm = {
            fields: [
                {
                    id: 'q1',
                    type: EInputType.ENUM_INPUT,
                    label: 'Pick tools',
                    multiple: true,
                    options: [
                        { id: 'a', option: 'Tool A' },
                        { id: 'b', option: 'Tool B' },
                    ],
                },
            ],
        };
        const onSubmit = vi.fn();
        render(<FormPrompt form={form} onSubmit={onSubmit} />);
        fireEvent.click(screen.getByRole('button', { name: 'Tool A' }));
        fireEvent.click(screen.getByRole('button', { name: 'Tool B' }));
        fireEvent.click(screen.getByRole('button', { name: 'Send' }));
        expect(onSubmit).toHaveBeenCalledWith([{ id: 'q1', value: 'a,b' }]);
    });

    it.each([
        [EInputType.TEXT_INPUT, false, 'text', '7', '7'],
        [EInputType.NUMERIC_INPUT, false, 'number', '7', 7],
        [EInputType.NUMERIC_INPUT, true, 'password', '7', 7],
        [EInputType.TEXT_INPUT, false, 'text', '', ''],
        [EInputType.NUMERIC_INPUT, false, 'number', '', null],
    ])('submits a %s field (secret: %s) shown as %s with "%s" as %o', (type, secret, inputType, text, value) => {
        const onSubmit = vi.fn();
        const form: IForm = { fields: [{ id: 'q1', type, label: 'Answer', secret, placeholder: 'answer' }] };
        render(<FormPrompt form={form} onSubmit={onSubmit} />);
        const input = screen.getByPlaceholderText('answer');
        expect(input).toHaveAttribute('type', inputType);
        fireEvent.change(input, { target: { value: '1' } });
        fireEvent.change(input, { target: { value: text } });
        fireEvent.click(screen.getByRole('button', { name: 'Send' }));
        expect(onSubmit).toHaveBeenCalledWith([{ id: 'q1', value }]);
    });
});
