import { render, screen } from '@testing-library/react';
import { generateNeuroglancerUrl } from '@/lib/neuroglancer.utils';
import NeuroglancerViewer from './NeuroglancerViewer';

const viewerFrame = () => screen.getByTitle<HTMLIFrameElement>(/Neuroglancer viewer for/);

describe('NeuroglancerViewer', () => {
    it('shows the viewer for the file on the first render', () => {
        render(<NeuroglancerViewer fileUrl="https://s3.example/a.nii.gz" fileName="a.nii.gz" />);
        expect(viewerFrame().getAttribute('src')).toBe(
            generateNeuroglancerUrl('https://s3.example/a.nii.gz', 'a.nii.gz', {})
        );
    });

    it('follows a new file', () => {
        const { rerender } = render(<NeuroglancerViewer fileUrl="https://s3.example/a.nii.gz" fileName="a.nii.gz" />);
        rerender(<NeuroglancerViewer fileUrl="https://s3.example/b.nii.gz" fileName="b.nii.gz" />);
        expect(viewerFrame().getAttribute('src')).toBe(
            generateNeuroglancerUrl('https://s3.example/b.nii.gz', 'b.nii.gz', {})
        );
    });

    it('shows an error and tells the parent about an unsupported file', () => {
        const onError = vi.fn();
        render(<NeuroglancerViewer fileUrl="https://s3.example/a.txt" fileName="a.txt" onError={onError} />);
        expect(screen.getByText('Unsupported neuroimaging file type: a.txt')).toBeTruthy();
        expect(onError).toHaveBeenCalledWith('Unsupported neuroimaging file type: a.txt');
    });
});
