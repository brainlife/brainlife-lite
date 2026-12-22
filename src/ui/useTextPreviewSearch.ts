import { useEffect, useMemo, useRef, useState } from 'react';
import type { OnMount } from '@monaco-editor/react';
import { PreviewKind, getSearchHighlightedHtml, getSearchMatchRanges } from './TextPreviewDialog.helpers';

interface UseTextPreviewSearchParams {
    content: string;
    previewKind: PreviewKind;
    showMarkdownRaw: boolean;
    hasSource: boolean;
}

export function useTextPreviewSearch({ content, previewKind, showMarkdownRaw, hasSource }: UseTextPreviewSearchParams) {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeMatchIndex, setActiveMatchIndex] = useState(0);
    const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
    const monacoRef = useRef<Parameters<OnMount>[1] | null>(null);
    const decorationsRef = useRef<ReturnType<Parameters<OnMount>[0]['createDecorationsCollection']> | null>(null);
    const preContainerRef = useRef<HTMLPreElement | null>(null);

    const searchRanges = useMemo(() => getSearchMatchRanges(content, searchQuery), [content, searchQuery]);
    const searchMatchCount = searchRanges.length;
    const searchHighlightedHtml = useMemo(
        () => getSearchHighlightedHtml(content, searchRanges, activeMatchIndex),
        [content, searchRanges, activeMatchIndex]
    );
    const canHighlightPre = !!searchQuery.trim() && searchMatchCount > 0 && (previewKind === 'json' || showMarkdownRaw);

    const [prevContent, setPrevContent] = useState(content);
    const [prevHasSource, setPrevHasSource] = useState(hasSource);
    if (prevContent !== content) {
        setPrevContent(content);
        setActiveMatchIndex(0);
    }
    if (prevHasSource !== hasSource) {
        setPrevHasSource(hasSource);
        if (!hasSource) {
            setSearchQuery('');
            setActiveMatchIndex(0);
        }
    }

    const handleSearchQueryChange = (query: string) => {
        setSearchQuery(query);
        setActiveMatchIndex(0);
    };

    // Scroll pre-block matches into view
    useEffect(() => {
        if (!canHighlightPre) return;
        const el = preContainerRef.current?.querySelector<HTMLElement>(`[data-match-index="${activeMatchIndex}"]`);
        el?.scrollIntoView({ block: 'center', inline: 'nearest' });
    }, [activeMatchIndex, canHighlightPre]);

    // Apply Monaco decorations + scroll for text/code
    useEffect(() => {
        if (previewKind !== 'text' && previewKind !== 'code') return;
        const editor = editorRef.current;
        const monaco = monacoRef.current;
        if (!editor || !monaco) return;
        if (!searchQuery.trim()) {
            decorationsRef.current?.clear();
            return;
        }
        const matches = editor.getModel()?.findMatches(searchQuery, false, false, false, null, false) ?? [];
        const newDecorations = matches.map((match, idx) => ({
            range: match.range,
            options: {
                inlineClassName: idx === activeMatchIndex ? 'search-match-active' : 'search-match',
            },
        }));
        decorationsRef.current?.clear();
        decorationsRef.current = editor.createDecorationsCollection(newDecorations);
        const activeMatch = matches[activeMatchIndex];
        if (activeMatch) {
            editor.revealPositionInCenter({
                lineNumber: activeMatch.range.startLineNumber,
                column: activeMatch.range.startColumn,
            });
        }
    }, [searchQuery, activeMatchIndex, previewKind, content]);

    const handleNextMatch = () => {
        if (!searchMatchCount) return;
        setActiveMatchIndex((c) => (c + 1) % searchMatchCount);
    };

    const handlePreviousMatch = () => {
        if (!searchMatchCount) return;
        setActiveMatchIndex((c) => (c - 1 + searchMatchCount) % searchMatchCount);
    };

    const handleEditorMount: OnMount = (editor, monaco) => {
        editorRef.current = editor;
        monacoRef.current = monaco;
    };

    return {
        searchQuery,
        handleSearchQueryChange,
        activeMatchIndex,
        searchMatchCount,
        searchHighlightedHtml,
        canHighlightPre,
        preContainerRef,
        handleNextMatch,
        handlePreviousMatch,
        handleEditorMount,
    };
}
