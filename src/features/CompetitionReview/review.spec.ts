import { describe, expect, it } from 'vitest';
import {
    buildScene,
    commandPreview,
    getPair,
    ReviewConfig,
    sceneArguments,
    validateRelativePath,
    validateSourceUrl,
    reviewConfigs,
    assessmentImages,
} from './review';
import { stagedPath } from './launchReview';

describe('competition assessment views', () => {
    it('labels all eight images by subject, role, modality and submission', () => {
        const images = assessmentImages(reviewConfigs['6aaa0b9bd53b7ad2023b3d91']);
        expect(images).toHaveLength(8);
        expect(images.filter((image) => image.role === 'Reference')).toHaveLength(4);
        expect(images.filter((image) => image.role === 'Registered result')).toHaveLength(4);
        expect(new Set(images.map((image) => image.subject))).toEqual(new Set(['Subject M', 'Subject V']));
        expect(new Set(images.map((image) => image.path)).size).toBe(8);
    });

    it('passes descriptive layer names and complete review context to FSLeyes', () => {
        const scene = buildScene('V', 'DMRI_to_PSOCT', 'outline', 'PSOCT.nii.gz', 'result.nii.gz', 'Team A / method 1');
        expect(scene.title).toBe('Team A / method 1 | Subject V | DMRI to PSOCT | Red outline');
        const args = sceneArguments(scene);
        expect(args.slice(0, 3)).toEqual(['PSOCT.nii.gz', '--name', 'Subject V | Reference | PSOCT (native)']);
        expect(args).toContain('Subject V | Team A / method 1 | DMRI to PSOCT (registered)');
    });
    it('configures the actual S3 images for every view of the selected project', () => {
        const config = reviewConfigs['6aaa0b9bd53b7ad2023b3d91'];
        for (const subject of ['M', 'V'] as const) {
            for (const direction of ['PSOCT_to_DMRI', 'DMRI_to_PSOCT'] as const) {
                const pair = getPair(config, 'Team_A_method_1', subject, direction);
                expect(pair.result.url).toBe(
                    `https://brainlife.s3.us-east-2.amazonaws.com/competition/Team_A_method_1/Subject_${subject}/${direction}.nii.gz`
                );
                expect(pair.reference.path).toBe(
                    `Data/Subject_${subject}/${direction === 'PSOCT_to_DMRI' ? 'DMRI' : 'PSOCT'}.nii.gz`
                );
            }
        }
    });

    it.each([
        'http://brainlife.s3.us-east-2.amazonaws.com/competition/image.nii.gz',
        'https://example.com/competition/image.nii.gz',
        'https://brainlife.s3.us-east-2.amazonaws.com/other/image.nii.gz',
        'https://brainlife.s3.us-east-2.amazonaws.com/competition/%2e%2e%2fsecret.nii.gz',
        'https://brainlife.s3.us-east-2.amazonaws.com/competition/image.nii.gz?token=abc',
    ])('rejects download URLs outside the competition source: %s', (url) => {
        expect(() => validateSourceUrl(url)).toThrow();
    });
    it.each([
        ['M', 'PSOCT_to_DMRI', [0, 0.7], [0, 40], [15, 50]],
        ['M', 'DMRI_to_PSOCT', [0, 40], [0, 0.7], [0.3, 1]],
        ['V', 'PSOCT_to_DMRI', [0, 0.7], [0, 1], [0.3, 1]],
        ['V', 'DMRI_to_PSOCT', [0, 0.7], [0, 0.7], [0.3, 1]],
    ] as const)('preserves both prescribed views for %s / %s', (subject, direction, reference, result, threshold) => {
        for (const mode of ['grayscale', 'outline'] as const) {
            const scene = buildScene(subject, direction, mode, 'reference.nii.gz', 'result.nii.gz');
            const args = sceneArguments(scene);
            expect(args.slice(0, 5)).toEqual([
                'reference.nii.gz',
                '--displayRange',
                ...reference.map(String),
                'result.nii.gz',
            ]);
            expect(args.slice(5)).toEqual(
                mode === 'grayscale'
                    ? ['--displayRange', ...result.map(String)]
                    : [
                          '--overlayType',
                          'mask',
                          '--maskColour',
                          '1',
                          '0',
                          '0',
                          '--threshold',
                          ...threshold.map(String),
                          '--outline',
                          '--outlineWidth',
                          '3',
                      ]
            );
        }
    });

    it('quotes command previews without shell interpolation', () => {
        const scene = buildScene(
            'M',
            'PSOCT_to_DMRI',
            'outline',
            'reference file.nii.gz',
            "result'$(touch nope).nii.gz"
        );
        expect(commandPreview(scene)).toContain("'reference file.nii.gz'");
        expect(commandPreview(scene)).toContain("'result'\\''$(touch nope).nii.gz'");
    });

    it.each(['../image.nii.gz', '/image.nii.gz', 'a//b', 'a/./b', 'a\\b', 'a\nb'])(
        'rejects invalid paths: %s',
        (path) => {
            expect(() => validateRelativePath(path)).toThrow();
        }
    );

    it('uses authoritative staged subdirectories and refuses remote-only outputs', () => {
        const source = { datasetId: 'a'.repeat(24), path: 'Data/Subject_M/DMRI.nii.gz' };
        expect(stagedPath({ config: { _outputs: [{ id: source.datasetId, subdir: 'actual-subdir' }] } }, source)).toBe(
            'actual-subdir/Data/Subject_M/DMRI.nii.gz'
        );
        expect(() => stagedPath({ config: { _outputs: [{ id: source.datasetId }] } }, source)).toThrow('not staged');
    });

    it('does not substitute another subject or direction for an incomplete submission', () => {
        const image = { datasetId: 'a'.repeat(24), path: 'image.nii.gz' };
        const config: ReviewConfig = {
            title: 'Review',
            references: { M: { DMRI: image, PSOCT: image }, V: { DMRI: image, PSOCT: image } },
            submissions: [{ id: 'team-a', label: 'Team A', subjects: { M: { PSOCT_to_DMRI: image } } }],
        };
        expect(getPair(config, 'team-a', 'M', 'PSOCT_to_DMRI')).toEqual({ reference: image, result: image });
        expect(() => getPair(config, 'team-a', 'V', 'PSOCT_to_DMRI')).toThrow('both images');
        expect(() => getPair(config, 'team-a', 'M', 'DMRI_to_PSOCT')).toThrow('both images');
    });
});
