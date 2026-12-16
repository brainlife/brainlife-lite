import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { launchReview } from '../launchReview';
import { stopReviewTask, waitForViewer } from '@/domains/task/viewerTask';
import { ReviewConfig } from '../review';
import { useReviewSession } from './useReviewSession';

vi.mock('../launchReview', () => ({ launchReview: vi.fn() }));
vi.mock('@/domains/task/viewerTask', () => ({ stopReviewTask: vi.fn(), waitForViewer: vi.fn() }));

const image = {
    path: 'image.nii.gz',
    url: 'https://brainlife.s3.us-east-2.amazonaws.com/competition/image.nii.gz',
};
const config: ReviewConfig = {
    title: 'Assessment review',
    references: { M: { DMRI: image, PSOCT: image }, V: { DMRI: image, PSOCT: image } },
    submissions: [
        {
            id: 'a1',
            label: 'Team A / method 1',
            subjects: { M: { PSOCT_to_DMRI: image, DMRI_to_PSOCT: image }, V: { PSOCT_to_DMRI: image } },
        },
    ],
};

afterEach(() => vi.resetAllMocks());

describe('useReviewSession', () => {
    it('starts with the first submission and builds the scene', () => {
        const { result } = renderHook(() => useReviewSession(config, 7));
        expect(result.current.submission).toBe('a1');
        expect(result.current.subject).toBe('M');
        expect(result.current.direction).toBe('PSOCT_to_DMRI');
        expect(result.current.mode).toBe('outline');
        expect(result.current.pair).toBeDefined();
        expect(result.current.scene).toBeDefined();
        expect(result.current.selectionError).toBe('');
        expect(result.current.locked).toBe(false);
        expect(result.current.inventory.length).toBeGreaterThan(0);
    });

    it('reports a selection error when no image exists for the choice', () => {
        const { result } = renderHook(() => useReviewSession(config, 7));
        act(() => result.current.setSubject('V'));
        act(() => result.current.setDirection('DMRI_to_PSOCT'));
        expect(result.current.selectionError).not.toBe('');
        expect(result.current.pair).toBeUndefined();
        expect(result.current.scene).toBeUndefined();
    });

    it('does not launch without a pair', async () => {
        const { result } = renderHook(() => useReviewSession(config, 7));
        act(() => result.current.setSubject('V'));
        act(() => result.current.setDirection('DMRI_to_PSOCT'));
        await act(() => result.current.handleReviewLaunch());
        expect(launchReview).not.toHaveBeenCalled();
    });

    it('launches, locks the selection and exposes the viewer url', async () => {
        vi.mocked(launchReview).mockImplementation(async (options) => {
            options.onTask('task-1');
            options.onProgress('Working');
            return { url: 'https://worker.example/vnc' } as Awaited<ReturnType<typeof launchReview>>;
        });
        const { result } = renderHook(() => useReviewSession(config, 7));
        await act(() => result.current.handleReviewLaunch());
        expect(vi.mocked(launchReview).mock.calls[0][0].groupId).toBe(7);
        expect(result.current.url).toBe('https://worker.example/vnc');
        expect(result.current.progress).toBe('Viewer desktop is ready.');
        expect(result.current.taskId).toBe('task-1');
        expect(result.current.busy).toBe(false);
        expect(result.current.locked).toBe(true);
    });

    it('shows the launch error message', async () => {
        vi.mocked(launchReview).mockRejectedValue(new Error('Launch failed'));
        const { result } = renderHook(() => useReviewSession(config, 7));
        await act(() => result.current.handleReviewLaunch());
        expect(result.current.error).toBe('Launch failed');
        expect(result.current.busy).toBe(false);
    });

    it('reconnects to the viewer for the running task', async () => {
        vi.mocked(launchReview).mockImplementation(async (options) => {
            options.onTask('task-1');
            throw new Error('Lost');
        });
        vi.mocked(waitForViewer).mockResolvedValue('https://worker.example/again');
        const { result } = renderHook(() => useReviewSession(config, 7));
        await act(() => result.current.handleReviewLaunch());
        await act(() => result.current.handleSessionReconnect());
        expect(waitForViewer).toHaveBeenCalledWith('task-1', expect.any(AbortSignal), expect.any(Function));
        expect(result.current.url).toBe('https://worker.example/again');
        expect(result.current.progress).toBe('Viewer desktop is ready.');
    });

    it('shows the reconnect error message', async () => {
        vi.mocked(launchReview).mockImplementation(async (options) => {
            options.onTask('task-1');
            throw new Error('Lost');
        });
        vi.mocked(waitForViewer).mockRejectedValue(new Error('No viewer'));
        const { result } = renderHook(() => useReviewSession(config, 7));
        await act(() => result.current.handleReviewLaunch());
        await act(() => result.current.handleSessionReconnect());
        expect(result.current.error).toBe('No viewer');
    });

    it('does not reconnect without a task', async () => {
        const { result } = renderHook(() => useReviewSession(config, 7));
        await act(() => result.current.handleSessionReconnect());
        expect(waitForViewer).not.toHaveBeenCalled();
    });

    it('stops the session and clears the task and url', async () => {
        vi.mocked(launchReview).mockImplementation(async (options) => {
            options.onTask('task-1');
            return { url: 'https://worker.example/vnc' } as Awaited<ReturnType<typeof launchReview>>;
        });
        vi.mocked(stopReviewTask).mockResolvedValue(undefined);
        const { result } = renderHook(() => useReviewSession(config, 7));
        await act(() => result.current.handleReviewLaunch());
        await act(() => result.current.handleSessionStop());
        expect(stopReviewTask).toHaveBeenCalledWith('task-1');
        await waitFor(() => expect(result.current.taskId).toBe(''));
        expect(result.current.url).toBe('');
        expect(result.current.stopping).toBe(false);
        expect(result.current.progress).toBe('Session stop requested. You can choose another view.');
    });

    it('shows the stop error and keeps the task', async () => {
        vi.mocked(launchReview).mockImplementation(async (options) => {
            options.onTask('task-1');
            throw new Error('Lost');
        });
        vi.mocked(stopReviewTask).mockRejectedValue(new Error('Cannot stop'));
        const { result } = renderHook(() => useReviewSession(config, 7));
        await act(() => result.current.handleReviewLaunch());
        await act(() => result.current.handleSessionStop());
        expect(result.current.error).toBe('Cannot stop');
        expect(result.current.taskId).toBe('task-1');
    });

    it('does not stop without a task', async () => {
        const { result } = renderHook(() => useReviewSession(config, 7));
        await act(() => result.current.handleSessionStop());
        expect(stopReviewTask).not.toHaveBeenCalled();
    });

    describe('guards and lifecycle', () => {
        type LaunchResult = Awaited<ReturnType<typeof launchReview>>;
        const withTask = () =>
            vi.mocked(launchReview).mockImplementation(async (options) => {
                options.onTask('task-1');
                throw new Error('Lost');
            });
        const pendingLaunch = () => {
            let finish: (value: LaunchResult) => void = () => undefined;
            vi.mocked(launchReview).mockImplementation(
                (options) =>
                    new Promise<LaunchResult>((resolve) => {
                        options.onTask('task-1');
                        finish = resolve;
                    })
            );
            return () => finish({ url: 'https://worker.example/vnc' } as LaunchResult);
        };
        const pendingStop = () => {
            let finish: () => void = () => undefined;
            vi.mocked(stopReviewTask).mockImplementation(
                () =>
                    new Promise<void>((resolve) => {
                        finish = resolve;
                    })
            );
            return () => finish();
        };
        const stagedImage = { datasetId: 'a'.repeat(24), path: 'image.nii.gz' };
        const stagedConfig: ReviewConfig = {
            ...config,
            references: { M: { DMRI: stagedImage, PSOCT: stagedImage }, V: { DMRI: stagedImage, PSOCT: stagedImage } },
            submissions: [
                {
                    id: 'a1',
                    label: 'A',
                    subjects: { M: { PSOCT_to_DMRI: stagedImage, DMRI_to_PSOCT: stagedImage } },
                },
            ],
        };

        it('is locked while a launch is in flight and ignores a second launch', async () => {
            vi.mocked(launchReview).mockImplementation(() => new Promise(() => undefined));
            const { result } = renderHook(() => useReviewSession(config, 7));
            act(() => {
                void result.current.handleReviewLaunch();
            });
            expect(result.current.busy).toBe(true);
            expect(result.current.locked).toBe(true);
            await act(() => result.current.handleReviewLaunch());
            expect(launchReview).toHaveBeenCalledTimes(1);
        });

        it('ignores a launch while a task already exists', async () => {
            withTask();
            const { result } = renderHook(() => useReviewSession(config, 7));
            await act(() => result.current.handleReviewLaunch());
            expect(result.current.busy).toBe(false);
            expect(result.current.locked).toBe(true);
            await act(() => result.current.handleReviewLaunch());
            expect(launchReview).toHaveBeenCalledTimes(1);
        });

        it('ignores a launch while stopping', async () => {
            withTask();
            const finishStop = pendingStop();
            const { result } = renderHook(() => useReviewSession(config, 7));
            await act(() => result.current.handleReviewLaunch());
            act(() => {
                void result.current.handleSessionStop();
            });
            expect(result.current.stopping).toBe(true);
            expect(result.current.locked).toBe(true);
            await act(() => result.current.handleReviewLaunch());
            expect(launchReview).toHaveBeenCalledTimes(1);
            await act(async () => finishStop());
        });

        it('clears the previous error and url when launching again', async () => {
            vi.mocked(launchReview).mockRejectedValueOnce(new Error('Launch failed'));
            const { result } = renderHook(() => useReviewSession(config, 7));
            await act(() => result.current.handleReviewLaunch());
            expect(result.current.error).toBe('Launch failed');
            vi.mocked(launchReview).mockResolvedValueOnce({ url: 'https://worker.example/vnc' } as LaunchResult);
            await act(() => result.current.handleReviewLaunch());
            expect(result.current.url).toBe('https://worker.example/vnc');
            vi.mocked(launchReview).mockImplementationOnce(() => new Promise(() => undefined));
            act(() => {
                void result.current.handleReviewLaunch();
            });
            expect(result.current.url).toBe('');
            expect(result.current.error).toBe('');
        });

        it('shows progress reported before the viewer is ready', () => {
            vi.mocked(launchReview).mockImplementation((options) => {
                options.onProgress('Starting the desktop');
                return new Promise(() => undefined);
            });
            const { result } = renderHook(() => useReviewSession(config, 7));
            act(() => {
                void result.current.handleReviewLaunch();
            });
            expect(result.current.progress).toBe('Starting the desktop');
        });

        it('aborts the in-flight launch on unmount', () => {
            vi.mocked(launchReview).mockImplementation(() => new Promise(() => undefined));
            const { result, unmount } = renderHook(() => useReviewSession(config, 7));
            act(() => {
                void result.current.handleReviewLaunch();
            });
            const signal = vi.mocked(launchReview).mock.calls[0][0].signal as AbortSignal;
            expect(signal.aborted).toBe(false);
            unmount();
            expect(signal.aborted).toBe(true);
        });

        it('aborts the in-flight launch and stops busy when stopping', async () => {
            const finishLaunch = pendingLaunch();
            const finishStop = pendingStop();
            const { result } = renderHook(() => useReviewSession(config, 7));
            act(() => {
                void result.current.handleReviewLaunch();
            });
            expect(result.current.busy).toBe(true);
            const signal = vi.mocked(launchReview).mock.calls[0][0].signal as AbortSignal;
            act(() => {
                void result.current.handleSessionStop();
            });
            expect(signal.aborted).toBe(true);
            expect(result.current.busy).toBe(false);
            expect(result.current.stopping).toBe(true);
            await act(async () => {
                finishLaunch();
                finishStop();
            });
            expect(result.current.url).toBe('');
        });

        it('does not reconnect while busy', async () => {
            pendingLaunch();
            const { result } = renderHook(() => useReviewSession(config, 7));
            act(() => {
                void result.current.handleReviewLaunch();
            });
            await act(() => result.current.handleSessionReconnect());
            expect(waitForViewer).not.toHaveBeenCalled();
        });

        it('does not reconnect while stopping', async () => {
            withTask();
            const finishStop = pendingStop();
            const { result } = renderHook(() => useReviewSession(config, 7));
            await act(() => result.current.handleReviewLaunch());
            act(() => {
                void result.current.handleSessionStop();
            });
            await act(() => result.current.handleSessionReconnect());
            expect(waitForViewer).not.toHaveBeenCalled();
            await act(async () => finishStop());
        });

        it('does not reconnect when the images are not S3 urls', async () => {
            withTask();
            const { result } = renderHook(() => useReviewSession(stagedConfig, 7));
            await act(() => result.current.handleReviewLaunch());
            expect(result.current.taskId).toBe('task-1');
            await act(() => result.current.handleSessionReconnect());
            expect(waitForViewer).not.toHaveBeenCalled();
        });

        it('is no longer busy after reconnecting', async () => {
            withTask();
            vi.mocked(waitForViewer).mockResolvedValue('https://worker.example/again');
            const { result } = renderHook(() => useReviewSession(config, 7));
            await act(() => result.current.handleReviewLaunch());
            await act(() => result.current.handleSessionReconnect());
            expect(result.current.busy).toBe(false);
        });

        it('uses fallback messages for failures that are not Errors', async () => {
            vi.mocked(launchReview).mockRejectedValueOnce('nope');
            const { result } = renderHook(() => useReviewSession(config, 7));
            await act(() => result.current.handleReviewLaunch());
            expect(result.current.error).toBe('Unable to open FSLeyes.');

            withTask();
            await act(() => result.current.handleReviewLaunch());
            vi.mocked(waitForViewer).mockRejectedValue('nope');
            await act(() => result.current.handleSessionReconnect());
            expect(result.current.error).toBe('Unable to connect to the viewer.');

            vi.mocked(stopReviewTask).mockRejectedValue('nope');
            await act(() => result.current.handleSessionStop());
            expect(result.current.error).toBe('Unable to stop the session.');
        });

        it('hides raw failure text in blind reviews', async () => {
            const blind = { ...config, blindReview: true };
            vi.mocked(launchReview).mockRejectedValueOnce(new Error('Team_Secret launch'));
            const { result } = renderHook(() => useReviewSession(blind, 7));
            await act(() => result.current.handleReviewLaunch());
            expect(result.current.error).toBe('Unable to open FSLeyes. Stop this session before retrying.');

            withTask();
            await act(() => result.current.handleReviewLaunch());
            vi.mocked(waitForViewer).mockRejectedValue(new Error('Team_Secret viewer'));
            await act(() => result.current.handleSessionReconnect());
            expect(result.current.error).toBe(
                'Unable to connect to the viewer. Retry the connection or stop this session.'
            );

            vi.mocked(stopReviewTask).mockRejectedValue(new Error('Team_Secret stop'));
            await act(() => result.current.handleSessionStop());
            expect(result.current.error).toBe('Unable to stop the session. Please retry.');
        });
    });
});
