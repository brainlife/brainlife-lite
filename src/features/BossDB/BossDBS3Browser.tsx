import { useEffect, useMemo, useState } from 'react';
import {
    Box,
    Button,
    Container,
    IconButton,
    Input,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    Breadcrumbs,
    Link,
    CircularProgress,
} from '@mui/material';
import { Folder, File, ArrowDown } from 'lucide-react';
import prettyBytes from 'pretty-bytes';

/**
 * BossDB Open Data S3 bucket browser (unsigned).
 * Lists "folders" (CommonPrefixes) and files (Contents) using S3's ListObjectsV2 REST API.
 * - Bucket: bossdb-open-data
 * - Region: us-east-1
 * - No credentials required
 */

type S3Object = {
    Key: string;
    Size: number;
    LastModified: string;
};

type CommonPrefix = {
    Prefix: string;
};

type ListResult = {
    CommonPrefixes: CommonPrefix[];
    Contents: S3Object[];
    IsTruncated: boolean;
    NextContinuationToken?: string;
};

const BUCKET = 'bossdb-open-data';
const BASE = `https://${BUCKET}.s3.amazonaws.com`;

const getTagText = (parent: Element | Document, tagName: string) =>
    parent.getElementsByTagName(tagName)[0]?.textContent ?? '';

function encodeS3Key(key: string) {
    return key.split('/').map(encodeURIComponent).join('/');
}

function makeBreadcrumbs(prefix: string) {
    const parts = prefix.split('/').filter(Boolean);
    const crumbs: { label: string; prefix: string }[] = [];
    let acc = '';
    for (const p of parts) {
        acc += p + '/';
        crumbs.push({ label: p, prefix: acc });
    }
    return crumbs;
}

/**
 * Fetch one "page" of ListObjectsV2 results.
 */
async function listObjectsV2(params: {
    prefix?: string;
    continuationToken?: string;
    maxKeys?: number;
    delimiter?: string; // usually "/"
}): Promise<ListResult> {
    const { prefix = '', continuationToken, maxKeys = 1000, delimiter = '/' } = params;

    const url = new URL(BASE);
    url.searchParams.set('list-type', '2');
    url.searchParams.set('max-keys', String(maxKeys));
    url.searchParams.set('delimiter', delimiter);
    if (prefix) url.searchParams.set('prefix', prefix);
    if (continuationToken) url.searchParams.set('continuation-token', continuationToken);

    const res = await fetch(url.toString(), { method: 'GET' });
    if (!res.ok) {
        const text = await res.text();
        throw new Error(`S3 list failed: ${res.status} ${res.statusText}\n${text}`);
    }
    const xml = await res.text();

    // Minimal XML parsing using DOMParser (no extra deps)
    const doc = new DOMParser().parseFromString(xml, 'application/xml');

    const errorCode = getTagText(doc, 'Code');
    if (errorCode && !doc.getElementsByTagName('ListBucketResult').length) {
        const msg = getTagText(doc, 'Message') || 'Unknown S3 error';
        throw new Error(`S3 error: ${errorCode} — ${msg}`);
    }

    const isTruncated = getTagText(doc, 'IsTruncated') === 'true';
    const nextToken = getTagText(doc, 'NextContinuationToken') || undefined;

    const contents: S3Object[] = Array.from(doc.getElementsByTagName('Contents')).map((c) => ({
        Key: getTagText(c, 'Key'),
        Size: Number(getTagText(c, 'Size') || '0'),
        LastModified: getTagText(c, 'LastModified'),
    }));

    const commonPrefixes: CommonPrefix[] = Array.from(doc.getElementsByTagName('CommonPrefixes')).map((cp) => ({
        Prefix: getTagText(cp, 'Prefix'),
    }));

    return {
        CommonPrefixes: commonPrefixes,
        Contents: contents,
        IsTruncated: isTruncated,
        NextContinuationToken: nextToken,
    };
}

export default function BossDBS3Browser() {
    const [prefix, setPrefix] = useState<string>(''); // start at bucket root
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<ListResult | null>(null);
    const [continuationToken, setContinuationToken] = useState<string | undefined>(undefined);
    const [sortBySize, setSortBySize] = useState<'desc' | 'asc' | undefined>(undefined);
    const [sortByModified, setSortByModified] = useState<'desc' | 'asc' | undefined>(undefined);
    const [searchQuery, setSearchQuery] = useState<string>('');

    const breadcrumbs = useMemo(() => makeBreadcrumbs(prefix), [prefix]);

    const toggleSizeSort = () => {
        setSortByModified(undefined);
        setSortBySize(sortBySize === 'desc' ? 'asc' : sortBySize === 'asc' ? undefined : 'desc');
    };

    const toggleModifiedSort = () => {
        setSortBySize(undefined);
        setSortByModified(sortByModified === 'desc' ? 'asc' : sortByModified === 'asc' ? undefined : 'desc');
    };

    async function load(token?: string, append = false) {
        setLoading(true);
        setError(null);
        try {
            const page = await listObjectsV2({ prefix, continuationToken: token, delimiter: '/' });
            setResult((previous) => {
                if (!append || !previous) return page;
                return {
                    ...page,
                    CommonPrefixes: [...previous.CommonPrefixes, ...page.CommonPrefixes],
                    Contents: [...previous.Contents, ...page.Contents],
                };
            });
            setContinuationToken(page.NextContinuationToken);
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        // load whenever prefix changes
        void load();
        // eslint-disable-next-line react-hooks/exhaustive-deps -- `load` is recreated every render, so listing it would refetch on every render; the effect should run only when `prefix` changes
    }, [prefix]);

    const goUpOne = () => {
        if (!prefix) return;
        const parts = prefix.split('/').filter(Boolean);
        parts.pop();
        setPrefix(parts.length ? parts.join('/') + '/' : '');
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Typography variant="h4" gutterBottom>
                BossDB Open Data (S3) Browser
            </Typography>

            {/* Controls */}
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 3, flexWrap: 'wrap' }}>
                <Button variant="outlined" onClick={goUpOne} disabled={!prefix} title="Go up one level">
                    ⬆ Up
                </Button>

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
                        s3://{BUCKET}/
                    </Typography>
                    {breadcrumbs.length === 0 ? (
                        <Typography variant="body2" fontWeight="bold">
                            /
                        </Typography>
                    ) : (
                        <Breadcrumbs separator="/">
                            <Link
                                component="button"
                                variant="body2"
                                onClick={() => setPrefix('')}
                                sx={{ fontWeight: 'bold' }}
                            >
                                root
                            </Link>
                            {breadcrumbs.map((c) => (
                                <Link
                                    key={c.prefix}
                                    component="button"
                                    variant="body2"
                                    onClick={() => setPrefix(c.prefix)}
                                >
                                    {c.label}
                                </Link>
                            ))}
                        </Breadcrumbs>
                    )}
                </Box>
            </Box>

            {/* Search filter */}
            <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
                <Input
                    fullWidth
                    placeholder="Search files and folders..."
                    value={searchQuery}
                    onChange={(e) => {
                        setSearchQuery(e.target.value);
                    }}
                />
            </Box>

            {/* Status */}
            {loading && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    <CircularProgress size={20} />
                    <Typography>Loading…</Typography>
                </Box>
            )}
            {error && (
                <Typography color="error" sx={{ mb: 3, whiteSpace: 'pre-wrap' }}>
                    Error: {error}
                </Typography>
            )}

            {/* Results */}
            {result && (
                <TableContainer
                    sx={{
                        flexGrow: 1,
                        position: 'relative',
                        maxHeight: 600,
                    }}
                >
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ width: '35%' }}>Name</TableCell>
                                <TableCell sx={{ width: 100, textAlign: 'center' }}>Type</TableCell>
                                <TableCell
                                    sx={{ width: 120, textAlign: 'right', cursor: 'pointer', userSelect: 'none' }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                        Size
                                        <IconButton sx={{ marginLeft: '4px' }} size="small" onClick={toggleSizeSort}>
                                            <ArrowDown
                                                size="18"
                                                color={
                                                    sortBySize === undefined
                                                        ? 'var(--mui-palette-secondary-dark)'
                                                        : 'var(--mui-palette-primary-main)'
                                                }
                                                style={{
                                                    transform: `rotate(${sortBySize === 'desc' ? 180 : 0}deg)`,
                                                    transition: 'transform 0.2s ease',
                                                }}
                                            />
                                        </IconButton>
                                    </Box>
                                </TableCell>
                                <TableCell
                                    sx={{ width: 120, textAlign: 'right', cursor: 'pointer', userSelect: 'none' }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                        Modified
                                        <IconButton
                                            sx={{ marginLeft: '4px' }}
                                            size="small"
                                            onClick={toggleModifiedSort}
                                        >
                                            <ArrowDown
                                                size="18"
                                                color={
                                                    sortByModified === undefined
                                                        ? 'var(--mui-palette-secondary-dark)'
                                                        : 'var(--mui-palette-primary-main)'
                                                }
                                                style={{
                                                    transform: `rotate(${sortByModified === 'desc' ? 180 : 0}deg)`,
                                                    transition: 'transform 0.2s ease',
                                                }}
                                            />
                                        </IconButton>
                                    </Box>
                                </TableCell>
                                <TableCell sx={{ textAlign: 'right' }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {/* Folders (always show first) */}
                            {result.CommonPrefixes.filter((cp) => {
                                const name = cp.Prefix.slice(prefix.length).replace(/\/$/, '');
                                return name.toLowerCase().includes(searchQuery.toLowerCase());
                            }).map((cp) => {
                                const name = cp.Prefix.slice(prefix.length).replace(/\/$/, '');
                                return (
                                    <TableRow key={cp.Prefix} hover>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Folder size={16} style={{ fill: 'var(--mui-palette-primary-main)' }} />
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        cursor: 'pointer',
                                                        color: 'primary.main',
                                                        '&:hover': { textDecoration: 'underline' },
                                                        textTransform: 'none',
                                                    }}
                                                    onClick={() => setPrefix(cp.Prefix)}
                                                >
                                                    {name}
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell sx={{ textAlign: 'center' }}></TableCell>
                                        <TableCell sx={{ textAlign: 'right' }}></TableCell>
                                        <TableCell sx={{ textAlign: 'right' }}></TableCell>
                                        <TableCell sx={{ textAlign: 'right' }}></TableCell>
                                    </TableRow>
                                );
                            })}
                            {/* Files (sorted) */}
                            {result.Contents.filter((o) => o.Key !== prefix)
                                .filter((obj) => {
                                    const name = obj.Key.slice(prefix.length);
                                    return name.toLowerCase().includes(searchQuery.toLowerCase());
                                })
                                .sort((a, b) => {
                                    if (sortBySize) {
                                        const sizeA = a.Size || 0;
                                        const sizeB = b.Size || 0;
                                        return sortBySize === 'desc' ? sizeB - sizeA : sizeA - sizeB;
                                    }
                                    if (sortByModified) {
                                        const dateA = new Date(a.LastModified).getTime();
                                        const dateB = new Date(b.LastModified).getTime();
                                        return sortByModified === 'desc' ? dateB - dateA : dateA - dateB;
                                    }
                                    return 0;
                                })
                                .map((obj) => {
                                    const name = obj.Key.slice(prefix.length);
                                    const href = `${BASE}/${encodeS3Key(obj.Key)}`;
                                    const fileExtension = name.split('.').pop()?.toUpperCase() || '';
                                    return (
                                        <TableRow key={obj.Key} hover>
                                            <TableCell>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <File
                                                        size={16}
                                                        style={{ color: 'var(--mui-palette-primary-main)' }}
                                                    />
                                                    <Typography
                                                        variant="body2"
                                                        sx={{
                                                            cursor: 'pointer',
                                                            color: 'primary.main',
                                                            '&:hover': { textDecoration: 'underline' },
                                                            textTransform: 'none',
                                                        }}
                                                        component="a"
                                                        href={href}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        {name}
                                                    </Typography>
                                                </Box>
                                            </TableCell>
                                            <TableCell sx={{ textAlign: 'center' }}>
                                                <Typography variant="body2" sx={{ textTransform: 'uppercase' }}>
                                                    {fileExtension}
                                                </Typography>
                                            </TableCell>
                                            <TableCell sx={{ textAlign: 'right' }}>
                                                <Typography variant="body2">{prettyBytes(obj.Size)}</Typography>
                                            </TableCell>
                                            <TableCell sx={{ textAlign: 'right' }}>
                                                <Typography variant="body2">
                                                    {new Date(obj.LastModified).toLocaleDateString()}
                                                </Typography>
                                            </TableCell>
                                            <TableCell sx={{ textAlign: 'right' }}>
                                                <Button
                                                    variant="text"
                                                    size="small"
                                                    href={href}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    Open
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            {result.IsTruncated && (
                                <TableRow>
                                    <TableCell colSpan={5} sx={{ textAlign: 'center', py: 2 }}>
                                        <Button variant="outlined" onClick={() => void load(continuationToken, true)}>
                                            Load more…
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {!result && !loading && !error && (
                <Typography color="text.secondary" sx={{ textAlign: 'center', mt: 4 }}>
                    Enter or click into a prefix to explore the bucket.
                </Typography>
            )}
        </Container>
    );
}
