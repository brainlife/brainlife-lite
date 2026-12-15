import { lazy, Suspense, useState } from 'react';
import { Button, CircularProgress } from '@mui/material';
import { ScanSearch } from 'lucide-react';
import { useAuth } from '@/app/AuthContext';
import type { Batch, MetricGroup } from '@/domains/validation/validationEngine';
const ImageReviewDrawer = lazy(() => import('./ImageReviewDrawer'));
export default function ImageInspectButton({
    batch,
    imageId,
    group,
    teams,
}: {
    batch: Batch;
    imageId?: string;
    group?: MetricGroup;
    teams?: Batch[];
}) {
    const { auth } = useAuth();
    const [open, setOpen] = useState(false);
    if (batch.status !== 'complete' || (!batch.projectId && !auth.payload.scopes?.warehouse?.includes('admin')))
        return null;
    return (
        <>
            <Button size="small" startIcon={<ScanSearch size={16} />} onClick={() => setOpen(true)}>
                Inspect {imageId ? 'image' : 'images'}
            </Button>
            {open && (
                <Suspense fallback={<CircularProgress size={18} aria-label="Loading image inspector" />}>
                    <ImageReviewDrawer
                        batch={batch}
                        imageId={imageId}
                        group={group}
                        teams={teams}
                        onClose={() => setOpen(false)}
                    />
                </Suspense>
            )}
        </>
    );
}
