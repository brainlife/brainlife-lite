import configuredReviews from './competitionReviews.json';

export type Subject = 'M' | 'V';
export type Direction = 'PSOCT_to_DMRI' | 'DMRI_to_PSOCT';
export type DisplayMode = 'grayscale' | 'outline';
export type ImageSource = { datasetId?: string; url?: string; path: string };
export type ReviewConfig = {
    title: string;
    discoverSubmissions?: boolean;
    blindReview?: boolean;
    references: Record<Subject, { PSOCT: ImageSource; DMRI: ImageSource }>;
    submissions: {
        id: string;
        label: string;
        subjects: Partial<Record<Subject, Partial<Record<Direction, ImageSource>>>>;
    }[];
};
export type ReviewScene = {
    version: 1;
    title?: string;
    reference: { path: string; url?: string; name?: string; range: [number, number] };
    result: { path: string; url?: string; name?: string; range: [number, number]; threshold: [number, number] };
    mode: DisplayMode;
};

export const REVIEW_VIEWER = 'fsleyes-review';
export const reviewConfigs = configuredReviews as Record<string, ReviewConfig>;
export const subjectLabels: Record<Subject, string> = { M: 'Subject M', V: 'Subject V' };

export function reviewLabels(subject: Subject, direction: Direction, submission: string, mode: DisplayMode) {
    const target = direction === 'PSOCT_to_DMRI' ? 'DMRI' : 'PSOCT';
    const source = direction === 'PSOCT_to_DMRI' ? 'PSOCT' : 'DMRI';
    return {
        title: `${submission} | ${subjectLabels[subject]} | ${source} to ${target} | ${mode === 'outline' ? 'Red outline' : 'Grayscale'}`,
        reference: `${subjectLabels[subject]} | Reference | ${target} (native)`,
        result: `${subjectLabels[subject]} | ${submission} | ${source} to ${target} (registered)`,
    };
}

export function assessmentImages(config: ReviewConfig) {
    return (['M', 'V'] as const).flatMap((subject) => [
        ...(['DMRI', 'PSOCT'] as const).map((modality) => ({
            subject: subjectLabels[subject],
            role: 'Reference',
            submission: 'Shared reference',
            image: `${modality} (native)`,
            path: config.references[subject][modality].path,
        })),
        ...config.submissions.flatMap((submission) =>
            (['PSOCT_to_DMRI', 'DMRI_to_PSOCT'] as const).flatMap((direction) => {
                const image = submission.subjects[subject]?.[direction];
                return image
                    ? [
                          {
                              subject: subjectLabels[subject],
                              role: 'Registered result',
                              submission: submission.label,
                              image: direction.replace('_to_', ' to '),
                              path: image.path,
                          },
                      ]
                    : [];
            })
        ),
    ]);
}

export function validateRelativePath(path: string): string {
    if (
        !path ||
        path.startsWith('/') ||
        path.includes('\\') ||
        [...path].some((character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127) ||
        path.split('/').some((part) => !part || part === '.' || part === '..')
    ) {
        throw new Error('Image paths must stay within their dataset folder.');
    }
    return path;
}

export function validateSourceUrl(value: string): string {
    const url = new URL(value);
    if (
        url.origin !== 'https://brainlife.s3.us-east-2.amazonaws.com' ||
        !url.pathname.startsWith('/competition/') ||
        url.search ||
        url.hash ||
        url.username ||
        url.password
    ) {
        throw new Error('Review downloads must come from the configured competition S3 folder.');
    }
    validateRelativePath(decodeURIComponent(url.pathname.slice('/competition/'.length)));
    if (!/\.nii(\.gz)?$/i.test(url.pathname)) throw new Error('Review images must be NIfTI files.');
    return url.toString();
}

export function getPair(config: ReviewConfig, submissionId: string, subject: Subject, direction: Direction) {
    const reference = config.references[subject][direction === 'PSOCT_to_DMRI' ? 'DMRI' : 'PSOCT'];
    const result = config.submissions.find((item) => item.id === submissionId)?.subjects[subject]?.[direction];
    if (!reference || !result) throw new Error('This submission does not have both images for this view.');
    for (const source of [reference, result]) {
        if (source.url) validateSourceUrl(source.url);
        else if (!/^[a-f\d]{24}$/i.test(source.datasetId || ''))
            throw new Error('Configure a valid brainlife.io dataset ID for each image.');
        validateRelativePath(source.path);
        if (!/\.nii(\.gz)?$/i.test(source.path)) throw new Error('Review images must be NIfTI files.');
    }
    if (!!reference.url !== !!result.url) throw new Error('Both images must use S3 or both must use dataset staging.');
    return { reference, result };
}

export function buildScene(
    subject: Subject,
    direction: Direction,
    mode: DisplayMode,
    referencePath: string,
    resultPath: string,
    submissionLabel?: string
): ReviewScene {
    const psoctResult = direction === 'PSOCT_to_DMRI';
    const labels = submissionLabel ? reviewLabels(subject, direction, submissionLabel, mode) : undefined;
    let resultRange: [number, number] = [0, 0.7];
    if (psoctResult) resultRange = subject === 'M' ? [0, 40] : [0, 1];
    return {
        version: 1,
        ...(labels ? { title: labels.title } : {}),
        reference: {
            path: validateRelativePath(referencePath),
            ...(labels ? { name: labels.reference } : {}),
            range: !psoctResult && subject === 'M' ? [0, 40] : [0, 0.7],
        },
        result: {
            path: validateRelativePath(resultPath),
            ...(labels ? { name: labels.result } : {}),
            range: resultRange,
            threshold: psoctResult && subject === 'M' ? [15, 50] : [0.3, 1],
        },
        mode,
    };
}

export function sceneArguments(scene: ReviewScene): string[] {
    const args = [
        scene.reference.path,
        ...(scene.reference.name ? ['--name', scene.reference.name] : []),
        '--displayRange',
        ...scene.reference.range.map(String),
        scene.result.path,
        ...(scene.result.name ? ['--name', scene.result.name] : []),
    ];
    return args.concat(
        scene.mode === 'grayscale'
            ? ['--displayRange', ...scene.result.range.map(String)]
            : [
                  '--overlayType',
                  'mask',
                  '--maskColour',
                  '1',
                  '0',
                  '0',
                  '--threshold',
                  ...scene.result.threshold.map(String),
                  '--outline',
                  '--outlineWidth',
                  '3',
              ]
    );
}

export function commandPreview(scene: ReviewScene): string {
    return ['fsleyes', ...sceneArguments(scene)]
        .map((arg) => (/^[\w./-]+$/.test(arg) ? arg : "'" + arg.replace(/'/g, "'\\''") + "'"))
        .join(' ');
}
