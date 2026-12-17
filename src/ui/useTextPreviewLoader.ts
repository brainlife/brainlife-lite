import { useEffect, useState } from 'react';
import prettyBytes from 'pretty-bytes';
import { MAX_PREVIEW_BYTES, PreviewKind, isProbablyBinary, prepareTextPreview } from './TextPreviewDialog.helpers';

export interface TextPreviewContent {
    content: string;
    contentType?: string;
    byteLength?: number;
}

interface UseTextPreviewLoaderParams {
    open: boolean;
    fileName: string;
    sourceUrl: string | null;
    preview?: TextPreviewContent;
    allowJsonFormatting: boolean;
}

interface LoadedPreview {
    content: string;
    contentType: string;
    byteLength: number;
}

export async function loadPreviewFromUrl(sourceUrl: string): Promise<LoadedPreview> {
    const response = await fetch(sourceUrl);
    if (!response.ok) {
        throw new Error(`Failed to load preview (${response.status})`);
    }

    const contentType = response.headers.get('content-type') || '';
    const contentLength = Number(response.headers.get('content-length') || 0);
    if (contentLength && contentLength > MAX_PREVIEW_BYTES) {
        throw new Error(`Preview limited to files smaller than ${prettyBytes(MAX_PREVIEW_BYTES)}.`);
    }

    const buffer = await response.arrayBuffer();
    if (buffer.byteLength > MAX_PREVIEW_BYTES) {
        throw new Error(`Preview limited to files smaller than ${prettyBytes(MAX_PREVIEW_BYTES)}.`);
    }

    const bytes = new Uint8Array(buffer);
    if (isProbablyBinary(bytes, contentType)) {
        throw new Error('This file looks binary and cannot be previewed as text.');
    }

    const decoder = new TextDecoder('utf-8', { fatal: false });
    return {
        content: decoder.decode(bytes),
        contentType,
        byteLength: buffer.byteLength,
    };
}

export function useTextPreviewLoader({
    open,
    fileName,
    sourceUrl,
    preview: suppliedPreview,
    allowJsonFormatting,
}: UseTextPreviewLoaderParams) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [content, setContent] = useState('');
    const [contentType, setContentType] = useState('');
    const [contentBytes, setContentBytes] = useState(0);
    const [previewKind, setPreviewKind] = useState<PreviewKind>('text');
    const suppliedContent = suppliedPreview?.content;
    const suppliedType = suppliedPreview?.contentType;
    const suppliedBytes = suppliedPreview?.byteLength;
    const hasSource = open && (suppliedContent !== undefined || !!sourceUrl);

    useEffect(() => {
        let cancelled = false;

        if (!open || (suppliedContent === undefined && !sourceUrl)) {
            setLoading(false);
            setError(null);
            setContent('');
            setContentType('');
            setContentBytes(0);
            return undefined;
        }

        const load = async () => {
            setLoading(true);
            setError(null);

            try {
                const preview =
                    suppliedContent !== undefined
                        ? {
                              content: suppliedContent,
                              contentType: suppliedType ?? '',
                              byteLength: suppliedBytes ?? new TextEncoder().encode(suppliedContent).byteLength,
                          }
                        : await loadPreviewFromUrl(sourceUrl!);
                if (cancelled) return;

                const prepared = prepareTextPreview(
                    preview.content,
                    fileName,
                    preview.contentType,
                    allowJsonFormatting
                );
                setContentType(preview.contentType);
                setContentBytes(preview.byteLength);
                setContent(prepared.content);
                setPreviewKind(prepared.kind);
            } catch (loadError) {
                if (!cancelled) {
                    setError(loadError instanceof Error ? loadError.message : 'Unable to load preview.');
                    setContent('');
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        void load();

        return () => {
            cancelled = true;
        };
    }, [fileName, open, sourceUrl, suppliedContent, suppliedType, suppliedBytes, allowJsonFormatting]);

    return { loading, error, content, contentType, contentBytes, previewKind, hasSource };
}
