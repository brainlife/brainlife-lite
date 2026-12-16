import { useEffect, useState } from 'react';
import { getReviewErrorMessage } from '../CompetitionReview.helpers';
import { discoverSubmissions } from '../discoverSubmissions';
import { ReviewConfig } from '../review';

export function useDiscoveredReview(config: ReviewConfig) {
    const [loaded, setLoaded] = useState<ReviewConfig>();
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        if (!config.discoverSubmissions) return;
        const controller = new AbortController();
        setError('');
        discoverSubmissions(controller.signal)
            .then((submissions) => {
                if (!controller.signal.aborted) setLoaded({ ...config, submissions });
            })
            .catch((reason) => {
                if (!controller.signal.aborted)
                    setError(
                        getReviewErrorMessage(
                            config.blindReview,
                            reason,
                            'Unable to discover entries. Please retry.',
                            'Unable to discover submissions.'
                        )
                    );
            });
        return () => controller.abort();
    }, [config, attempt]);

    const handleDiscoveryRetry = () => setAttempt(attempt + 1);

    return { loaded, error, handleDiscoveryRetry };
}
