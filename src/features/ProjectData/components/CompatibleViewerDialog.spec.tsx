import { act, fireEvent, screen } from '@testing-library/react';
import { createRoot, Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';
import api from '@/app/axios.config';
import { EDatasetStatus, IDataset } from '@/domains/dataset/Dataset.model';
import CompatibleViewerDialog from './CompatibleViewerDialog';
import { ComboViewer, viewerName } from '@/features/ProjectData/compatibleViewerScene';
import { launchCombo } from '@/features/ProjectData/compatibleViewerLaunch';
import { stopReviewTask } from '@/features/CompetitionReview/launchReview';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/domains/project/projectQueries', () => ({
    projectQueries: {
        detail: () => ({
            queryKey: ['project-test'],
            queryFn: async () => ({ group_id: 10 }),
        }),
    },
}));
vi.mock('@/features/ProjectData/compatibleViewerLaunch', () => ({ launchCombo: vi.fn() }));
vi.mock('@/features/CompetitionReview/launchReview', () => ({ stopReviewTask: vi.fn() }));
let root: Root;
let host: HTMLDivElement;
let client: QueryClient;
(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(async () => {
    if (root) await act(async () => root.unmount());
    host?.remove();
    client?.clear();
    vi.resetAllMocks();
});
function dataset(id: string, name: string, subject = '01'): IDataset {
    return {
        _id: id,
        datatype: { name },
        meta: { subject },
        status: EDatasetStatus.ARCHIVED,
        storage: 's3fs',
        tags: [id],
    };
}
const base = dataset('anatomy', 'neuro/anat/t1w');
const tensor = dataset('tensor-one', 'neuro/tensor');
const tract = dataset('left-arcuate', 'neuro/track/tck');
const extra = dataset('tensor-two', 'neuro/tensor');
async function until(check: () => boolean) {
    for (let attempt = 0; attempt < 80; attempt++) {
        if (check()) return;
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 10));
        });
    }
    throw new Error('UI did not reach expected state');
}
function button(text: string) {
    return [...document.querySelectorAll('button')].find((node) => node.textContent?.includes(text))!;
}
async function clickFile(datasetId: string, filename: string) {
    const groupLabel = [...document.querySelectorAll('label')].find((label) => label.textContent?.includes(datasetId))!;
    const group = groupLabel.parentElement!;
    const file = [...group.querySelectorAll('label')]
        .find((label) => label.textContent?.startsWith(filename))!
        .querySelector('input')!;
    await act(async () => file.click());
}
async function render(initialDatasets = [base, tensor, tract], viewer: ComboViewer = 'mrview') {
    vi.mocked(api.get).mockImplementation(async (url) => {
        if (url.endsWith('mrview-preflight.json'))
            return {
                data: {
                    state: 'ready',
                    totalBytes: 1024,
                    mountedBytes: 512,
                    cachedBytes: 256,
                    downloadBytes: 256,
                    availableMemoryBytes: 1024 ** 3,
                    diskAvailableBytes: 10 * 1024 ** 3,
                    warnings: ['This selection may be slow to display. Try opening fewer files at once.'],
                },
            } as never;
        if (url.endsWith('/mrview-files'))
            return {
                data: {
                    files: (url.includes('anatomy')
                        ? ['t1.nii.gz']
                        : url.includes('csd')
                          ? ['lmax6.nii.gz', 'lmax8.nii.gz', 'response.txt']
                          : url.includes('dwi')
                            ? ['dwi.nii.gz', 'dwi.bvals', 'dwi.bvecs']
                            : url.includes('tensor')
                              ? ['fa.nii.gz', 'rd.nii.gz']
                              : url.includes('mask')
                                ? ['mask.nii.gz']
                                : url.includes('parc')
                                  ? ['parc.nii.gz']
                                  : url.includes('bundles')
                                    ? ['tracts/left.tck', 'tracts/right.tck', 'tracts/index.json']
                                    : ['track.tck']
                    ).map((name) => ({ name, size: 1024 ** 3 })),
                },
            } as never;
        return {
            data: {
                datasets: [
                    base,
                    tensor,
                    tract,
                    extra,
                    dataset('foreign-subject', 'neuro/track/tck', '02'),
                    dataset('mask-extra', 'neuro/mask'),
                    dataset('parc-extra', 'parcellation/volume'),
                ],
                count: 7,
            },
        } as never;
    });
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    await act(async () =>
        root.render(
            <QueryClientProvider client={client}>
                <CompatibleViewerDialog
                    viewer={viewer}
                    projectId="project"
                    initialDatasets={initialDatasets}
                    onClose={vi.fn()}
                />
            </QueryClientProvider>
        )
    );
    await until(
        () => !!button(`Open in ${viewerName(viewer)}`) && !document.body.textContent?.includes('Finding datasets')
    );
}
it('offers only this subject, adds a second tensor, selects maps, and launches one scene', async () => {
    await render();
    expect(document.body.textContent).toContain('Subject 01');
    expect(document.body.textContent).toContain('3.0 GiB selected');
    expect(document.body.textContent).toContain('Large selection: 3.0 GiB');
    expect(
        [...document.querySelectorAll('label')].find((label) => label.textContent?.startsWith('track.tck'))?.textContent
    ).toContain('1.0 GiB');
    expect(document.body.textContent).not.toContain('foreign-subject');
    expect(
        vi
            .mocked(api.get)
            .mock.calls.some(
                ([, config]) =>
                    JSON.parse((config?.params as { find?: string } | undefined)?.find || '{}')['meta.subject'] === '01'
            )
    ).toBe(true);
    const extraCheckbox = [...document.querySelectorAll('label')]
        .find((label) => label.textContent?.includes('tensor-two'))!
        .querySelector('input')!;
    await act(async () => extraCheckbox.click());
    await until(() => !document.body.textContent?.includes('Finding datasets'));
    await clickFile('tensor-two', 'rd.nii.gz');
    await clickFile('tensor-one', 'fa.nii.gz');
    vi.mocked(launchCombo).mockImplementation(async (options) => {
        options.onTask('viewer');
        return { taskId: 'viewer', url: 'https://worker.example/vnc' };
    });
    await act(async () => button('Open in MrView').click());
    expect(launchCombo).toHaveBeenCalledTimes(1);
    const layers = vi.mocked(launchCombo).mock.calls[0][0].scene.layers;
    expect(layers.map((layer) => `${layer.datasetId}/${layer.path}`)).toEqual([
        'anatomy/t1.nii.gz',
        'left-arcuate/track.tck',
        'tensor-two/fa.nii.gz',
        'tensor-two/rd.nii.gz',
    ]);
    await until(() => !!document.body.textContent?.includes('Session details'));
    expect(document.body.textContent).toContain(
        'This selection may be slow to display. Try opening fewer files at once.'
    );
    expect(button('Session details').getAttribute('aria-expanded')).toBe('false');
    expect(document.body.textContent).not.toContain('available memory');
    await act(async () => button('Session details').click());
    expect(button('Session details').getAttribute('aria-expanded')).toBe('true');
    expect(document.body.textContent).toContain('available memory');
    expect(document.body.textContent).toContain('already downloaded');
    expect(document.querySelector('iframe')?.title).toBe('Combined MrView desktop');
    expect(document.querySelector('[role="dialog"]')?.classList.contains('MuiDialog-paperFullScreen')).toBe(true);
    expect(document.querySelector('a[target="_blank"]')?.getAttribute('href')).toBe('https://worker.example/vnc');
    await act(async () => button('Stop session').click());
    expect(stopReviewTask).toHaveBeenCalledWith('viewer');
    expect(document.querySelector('iframe')).toBeNull();
});
it('blocks a mixed-subject selection even when the modal is called directly', async () => {
    await render([base, dataset('other-tract', 'neuro/track/tck', '02')]);
    expect(button('Open in MrView').disabled).toBe(true);
    expect(document.body.textContent).toContain('exactly one subject');
});

it('blocks incompatible inputs instead of silently dropping them', async () => {
    await render([base, tract, dataset('unsupported', 'anat/t2w')]);
    expect(button('Open in MrView').disabled).toBe(true);
    expect(document.body.textContent).toContain(
        'Choose anat/t1w, dwi, tensor, track/tck, tcks, and csd datasets only.'
    );
});
it('starts T1w and tracks without requiring tensors, and adds optional maps hidden by default', async () => {
    await render([base, tract]);
    const tensorCheckbox = [...document.querySelectorAll('label')]
        .find((label) => label.textContent?.includes('tensor-one'))!
        .querySelector('input')!;
    expect(tensorCheckbox.checked).toBe(false);
    expect(button('Open in MrView').disabled).toBe(false);
    await act(async () => tensorCheckbox.click());
    await until(() => !document.body.textContent?.includes('Finding datasets'));
    const visibility = [...document.querySelectorAll('label')]
        .find((label) => label.textContent?.includes('Load image overlay on launch'))!
        .querySelector('input')!;
    expect(visibility.checked).toBe(false);
    vi.mocked(launchCombo).mockResolvedValue({ taskId: 'viewer', url: 'https://worker.example/vnc' });
    await act(async () => button('Open in MrView').click());
    const scene = vi.mocked(launchCombo).mock.calls[0][0].scene;
    expect(scene.showTensorOnStart).toBe(false);
    expect(scene.layers.map((layer) => layer.role)).toEqual(['base', 'tract', 'overlay']);
});
it('lets users turn initial tensor visibility off without excluding selected maps', async () => {
    await render();
    const visibility = [...document.querySelectorAll('label')]
        .find((label) => label.textContent?.includes('Load image overlay on launch'))!
        .querySelector('input')!;
    expect(visibility.checked).toBe(true);
    await act(async () => visibility.click());
    vi.mocked(launchCombo).mockResolvedValue({ taskId: 'viewer', url: 'https://worker.example/vnc' });
    await act(async () => button('Open in MrView').click());
    const scene = vi.mocked(launchCombo).mock.calls[0][0].scene;
    expect(scene.showTensorOnStart).toBe(false);
    expect(scene.layers.some((layer) => layer.role === 'overlay')).toBe(true);
});

it('ITK-SNAP selects masks and parcellations with the base and scalar maps, then stops its desktop', async () => {
    await render([base, tensor, dataset('mask', 'neuro/mask'), dataset('parc', 'neuro/parc')], 'itksnap');
    expect(document.body.textContent).toContain('Set up ITK-SNAP');
    expect(document.body.textContent).toContain('Additional images');
    expect(document.body.textContent).toContain('Masks and parcellations');
    expect(document.body.textContent).not.toContain('Tractography');
    expect(document.body.textContent).not.toContain('Load image overlay on launch');
    expect(button('Open in ITK-SNAP').disabled).toBe(false);
    vi.mocked(launchCombo).mockImplementation(async (options) => {
        options.onTask('itk-task');
        return { taskId: 'itk-task', url: 'https://worker.example/itksnap' };
    });
    await act(async () => button('Open in ITK-SNAP').click());
    const request = vi.mocked(launchCombo).mock.calls[0][0];
    expect(request.viewer).toBe('itksnap');
    expect(request.scene.layers.map(({ path, role }) => [path, role])).toEqual([
        ['t1.nii.gz', 'base'],
        ['fa.nii.gz', 'overlay'],
        ['mask.nii.gz', 'segmentation'],
        ['parc.nii.gz', 'segmentation'],
    ]);
    expect(document.querySelector('iframe')?.title).toBe('Combined ITK-SNAP desktop');
    await act(async () => button('Stop session').click());
    expect(stopReviewTask).toHaveBeenCalledWith('itk-task');
    expect(document.querySelector('iframe')).toBeNull();
});
it('ITK-SNAP blocks tract inputs instead of silently omitting them', async () => {
    await render([base, tract], 'itksnap');
    expect(button('Open in ITK-SNAP').disabled).toBe(true);
    expect(document.body.textContent).toContain('Choose T1w, DWI, T2w, tensor, mask, or parcellation datasets only.');
});

it('keeps ITK-SNAP selections editable and displays a grid mismatch without opening a desktop', async () => {
    await render([base, dataset('parc', 'parcellation/volume')], 'itksnap');
    const message =
        'Cannot load segmentation: dimensions differ (256 × 256 × 256 versus base 182 × 218 × 182). Select the matching anatomical volume.';
    vi.mocked(launchCombo).mockRejectedValueOnce(new Error(message));
    await act(async () => button('Open in ITK-SNAP').click());
    expect(document.body.textContent).toContain(message);
    expect(document.body.textContent).toContain('Set up ITK-SNAP');
    expect(document.querySelector('iframe')).toBeNull();
    expect(button('Open in ITK-SNAP').disabled).toBe(false);
    expect(button('Close').disabled).toBe(false);
    expect(document.querySelector('input[type="checkbox"]:disabled')).toBeNull();
});

it('loads masks and parcellations independently as additional images and allows switching back', async () => {
    await render([base, dataset('mask', 'neuro/mask'), dataset('parc', 'parcellation/volume')], 'itksnap');
    const choices = (label = 'Additional image') =>
        [...document.querySelectorAll('button')].filter((node) => node.textContent === label);
    expect(choices()).toHaveLength(2);
    expect(choices('Segmentation').every((node) => node.getAttribute('aria-pressed') === 'true')).toBe(true);
    expect(document.body.textContent).toContain('1 base image · 0 additional images · 2 segmentations');
    await act(async () => choices()[0].click());
    await act(async () => choices()[1].click());
    vi.mocked(launchCombo).mockRejectedValue(new Error('Retry test'));
    await act(async () => button('Open in ITK-SNAP').click());
    expect(vi.mocked(launchCombo).mock.calls[0][0].scene.layers.map(({ role }) => role)).toEqual([
        'base',
        'overlay',
        'overlay',
    ]);
    await act(async () => choices('Segmentation')[0].click());
    expect(document.body.textContent).toContain('1 base image · 1 additional image · 1 segmentation');
    await act(async () => button('Open in ITK-SNAP').click());
    expect(vi.mocked(launchCombo).mock.calls[1][0].scene.layers.map(({ role }) => role)).toEqual([
        'base',
        'segmentation',
        'overlay',
    ]);
    expect(vi.mocked(launchCombo).mock.calls[1][0].scene.layers).toHaveLength(3);
});

it('explains a grid mismatch on its parcellation card and clears it when changing mode', async () => {
    await render([base, dataset('parc', 'parcellation/volume')], 'itksnap');
    vi.mocked(launchCombo).mockImplementation(async ({ scene }) => {
        const layer = scene.layers.find((item) => item.role === 'segmentation')!;
        throw new Error(`Cannot load segmentation “${layer.label}” with base: dimensions differ.`);
    });
    await act(async () => button('Open in ITK-SNAP').click());
    const mode = [...document.querySelectorAll('button')].find((node) => node.textContent === 'Additional image')!;
    expect(mode.parentElement?.parentElement?.textContent).toContain('This does not register or align the images.');
    await act(async () => mode.click());
    expect(document.body.textContent).not.toContain('Cannot load segmentation');
    expect(document.body.textContent).toContain('View as an image layer rather than editable labels.');
});

it('keeps compatibility warnings visible when the desktop opens', async () => {
    await render([base, dataset('mask', 'neuro/mask')], 'itksnap');
    vi.mocked(launchCombo).mockImplementation(async (options) => {
        options.onWarnings?.(['Possible segmentation incompatibility: dimensions differ.']);
        options.onTask('viewer');
        return { taskId: 'viewer', url: 'https://worker.example/itksnap' };
    });
    await act(async () => button('Open in ITK-SNAP').click());
    expect(document.querySelector('iframe')).not.toBeNull();
    expect(document.body.textContent).toContain('Possible segmentation incompatibility: dimensions differ.');
});

it('fetches masks and parcellations added inside the modal without reloading existing inventories', async () => {
    await render([base, tensor], 'itksnap');
    const originalGet = vi.mocked(api.get).getMockImplementation()!;
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
        release = resolve;
    });
    vi.mocked(api.get).mockImplementation(async (...args) => {
        if (args[0].includes('mask-extra/mrview-files')) await pending;
        return originalGet(...args);
    });
    const select = async (id: string) => {
        const label = [...document.querySelectorAll('label')].find((node) =>
            node.textContent?.includes(`Dataset ID: ${id}`)
        )!;
        await act(async () => label.querySelector('input')!.click());
    };
    const baseCalls = () =>
        vi.mocked(api.get).mock.calls.filter(([url]) => url.includes('anatomy/mrview-files')).length;
    const before = baseCalls();
    await select('mask-extra');
    expect(button('Open in ITK-SNAP').disabled).toBe(true);
    expect(document.body.textContent).not.toContain('No supported image files');
    await select('parc-extra');
    await act(async () => release());
    await until(() => !button('Open in ITK-SNAP').disabled);
    expect(baseCalls()).toBe(before);
    vi.mocked(launchCombo).mockResolvedValue({ taskId: 'viewer', url: 'https://worker.example/itksnap' });
    await act(async () => button('Open in ITK-SNAP').click());
    expect(vi.mocked(launchCombo).mock.calls[0][0].scene.layers.map(({ datasetId }) => datasetId)).toEqual([
        'anatomy',
        'tensor-one',
        'mask-extra',
        'parc-extra',
    ]);
});

for (const viewer of ['itksnap', 'mrview'] as const) {
    it(`${viewer} launches DWI with a compatible layer without requiring T1`, async () => {
        const dwi = dataset('dwi', 'neuro/dwi');
        await render([dwi, viewer === 'itksnap' ? dataset('mask', 'neuro/mask') : tract], viewer);
        await until(() => !button(`Open in ${viewerName(viewer)}`).disabled);
        vi.mocked(launchCombo).mockResolvedValue({ taskId: 'dwi-task', url: 'https://worker.example/viewer' });
        await act(async () => button(`Open in ${viewerName(viewer)}`).click());
        const layers = vi.mocked(launchCombo).mock.calls[0][0].scene.layers;
        expect(layers.map(({ path, role }) => [path, role])).toEqual([
            ['dwi.nii.gz', 'base'],
            [viewer === 'itksnap' ? 'mask.nii.gz' : 'track.tck', viewer === 'itksnap' ? 'segmentation' : 'tract'],
        ]);
    });
}
it('defaults T1/DWI to T1 and lets DWI become the base with T1 as an additional image', async () => {
    await render([dataset('dwi', 'neuro/dwi'), base], 'itksnap');
    await until(() => !button('Open in ITK-SNAP').disabled);
    expect(screen.getByRole('combobox', { name: 'Base dataset' }).textContent).toContain('anatomy');
    await act(async () => fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Base dataset' })));
    await act(async () => fireEvent.click(screen.getByRole('option', { name: 'dwi · Dataset ID: dwi' })));
    await until(() => !button('Open in ITK-SNAP').disabled);
    vi.mocked(launchCombo).mockResolvedValue({ taskId: 'pair-task', url: 'https://worker.example/viewer' });
    await act(async () => button('Open in ITK-SNAP').click());
    expect(vi.mocked(launchCombo).mock.calls[0][0].scene.layers.map(({ path, role }) => [path, role])).toEqual([
        ['dwi.nii.gz', 'base'],
        ['t1.nii.gz', 'overlay'],
    ]);
});

it('launches T1 plus selected tcks bundles and a tensor map', async () => {
    await render([base, dataset('bundles', 'neuro/tcks'), tensor]);
    await until(() => !!button('Open in MrView') && !button('Open in MrView').disabled);
    expect(document.body.textContent).not.toContain('tracts/index.json');
    await clickFile('bundles', 'tracts/right.tck');
    vi.mocked(launchCombo).mockResolvedValue({ taskId: 'bundle-task', url: 'https://worker.example/viewer' });
    await act(async () => button('Open in MrView').click());
    expect(vi.mocked(launchCombo).mock.calls[0][0].scene.layers.map(({ path, role }) => [path, role])).toEqual([
        ['t1.nii.gz', 'base'],
        ['tracts/left.tck', 'tract'],
        ['fa.nii.gz', 'overlay'],
    ]);
});

it.each(['anatomy', 'tensor'])('launches CSD with a %s background', async (background) => {
    const csd = dataset('csd-one', 'neuro/csd');
    await render([csd, background === 'anatomy' ? base : tensor]);
    await until(() => !!button('Open in MrView') && !button('Open in MrView').disabled);
    expect(document.body.textContent).toContain('CSD fiber orientations');
    expect(document.body.textContent).not.toContain('response.txt');
    await clickFile('csd-one', 'lmax6.nii.gz');
    vi.mocked(launchCombo).mockResolvedValue({ taskId: 'csd-task', url: 'https://worker.example/viewer' });
    await act(async () => button('Open in MrView').click());
    expect(vi.mocked(launchCombo).mock.calls[0][0].scene.layers.map(({ path, role }) => [path, role])).toEqual([
        ['lmax8.nii.gz', 'odf'],
        [background === 'anatomy' ? 't1.nii.gz' : 'fa.nii.gz', 'base'],
    ]);
});
