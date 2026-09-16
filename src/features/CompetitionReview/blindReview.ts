import md5 from 'md5';
import { ReviewConfig } from './review';

// Presentation aliases, not a security boundary: source URLs remain public.
// Derived from the entry ID so votes keep the same identifier after uploads or reloads.
export function entryCode(id: string) {
    return md5(`competition-entry:${id}`).slice(0, 10).toUpperCase();
}

export function blindReview(config: ReviewConfig): ReviewConfig {
    if (!config.blindReview) return config;
    return {
        ...config,
        submissions: config.submissions
            .map((submission) => {
                const code = entryCode(submission.id);
                const subjects = Object.fromEntries(
                    Object.entries(submission.subjects).map(([subject, images]) => [
                        subject,
                        Object.fromEntries(
                            Object.entries(images).map(([direction, source]) => [
                                direction,
                                {
                                    ...source,
                                    // The S3 worker downloads by URL and uses an anonymous local filename.
                                    path: source.url
                                        ? `Entry_${code}/Subject_${subject}/${direction}.nii.gz`
                                        : source.path,
                                },
                            ])
                        ),
                    ])
                );
                return { id: code, label: `Entry ${code}`, subjects };
            })
            .sort((a, b) => a.id.localeCompare(b.id)),
    };
}
