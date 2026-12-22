import { useAuth } from '@/app/AuthContext';
import AvatarBrainlife from '@/ui/AvatarBrainlife';
import ExpandableText from '@/ui/ExpandableText';
import Product from '@/domains/task/Product';
import type { IProduct } from '@/domains/task/Product.model';
import SidePanelTaskRun from '@/domains/taskRun/SidePanelTaskRun';
import { appQueries } from '@/domains/app/appQueries';
import useGetProductByTaskId from '@/domains/task/useGetProductByTaskId';
import {
    Box,
    Chip,
    CircularProgress,
    DialogContent,
    DialogTitle,
    Skeleton,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import type { IProcessEditorAppNodeData } from '@/domains/instance/ProcessGraph.model';

type AppNodeModalView = 'result' | 'run';

function ProcessEditorNodeModalAppResult({
    product,
    isLoading,
    isError,
}: {
    product: IProduct | null | undefined;
    isLoading: boolean;
    isError: boolean;
}) {
    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                <CircularProgress color="primary" size={20} />
            </Box>
        );
    }

    if (isError) {
        return (
            <Typography color="error" variant="body2">
                There was an error retrieving the result for this app
            </Typography>
        );
    }

    if (product) {
        return (
            <Box sx={{ width: '100%' }}>
                <Product product={product} />
            </Box>
        );
    }

    return (
        <Typography variant="body2" color="text.secondary">
            No result for this app
        </Typography>
    );
}

function ProcessEditorNodeModalApp({ data }: { data: IProcessEditorAppNodeData }) {
    const { auth } = useAuth();
    const {
        data: app,
        isLoading: appIsLoading,
        isError: appIsError,
    } = useQuery({
        ...appQueries.detail(data.appId),
        enabled: !!data.appId,
    });
    const {
        data: product,
        isLoading: productIsLoading,
        isError: productIsError,
    } = useGetProductByTaskId(data.task._id);
    const hasResult = !productIsError && !!product;
    const [view, setView] = useState<AppNodeModalView | null>(null);
    const selectedView = view ?? (productIsLoading || hasResult ? 'result' : 'run');

    return (
        <>
            <DialogTitle sx={{ pr: 6 }}>
                {appIsLoading ? (
                    <Skeleton width="60%" />
                ) : (
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <AvatarBrainlife {...app} avatarProps={{ sx: { width: 64, height: 64 } }} />
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
                            <Typography variant="h6" sx={{ whiteSpace: 'break-spaces' }}>
                                <span style={{ marginRight: '0.5rem' }}>
                                    {app?.name || data.task.name || data.task.service || 'App'}
                                </span>
                                {app?.github && (
                                    <Chip
                                        size="small"
                                        sx={{ margin: '0 4px', borderRadius: '4px' }}
                                        label={app.github}
                                    />
                                )}
                                {app?.github_branch && (
                                    <Chip
                                        size="small"
                                        sx={{ margin: '0 4px', borderRadius: '4px' }}
                                        label={app.github_branch}
                                    />
                                )}
                            </Typography>
                            <ExpandableText variant="body2" sx={{ color: 'text.secondary' }}>
                                {app?.desc_override || app?.desc || 'No description'}
                            </ExpandableText>
                            {appIsError && (
                                <Typography variant="body2" color="error">
                                    There was an error loading the app
                                </Typography>
                            )}
                        </Box>
                    </Box>
                )}
            </DialogTitle>
            <DialogContent dividers>
                <ToggleButtonGroup
                    exclusive
                    fullWidth
                    size="small"
                    value={selectedView}
                    onChange={(_event, nextView: AppNodeModalView | null) => {
                        if (nextView) setView(nextView);
                    }}
                    sx={{
                        mb: 1.5,
                        '& .MuiToggleButton-root': {
                            px: 1,
                            py: 0,
                            minHeight: 26,
                            fontSize: 'caption.fontSize',
                            lineHeight: 1.2,
                            textTransform: 'none',
                        },
                    }}
                >
                    <ToggleButton value="result">Result</ToggleButton>
                    <ToggleButton value="run">Run config and logs</ToggleButton>
                </ToggleButtonGroup>
                {selectedView === 'result' ? (
                    <ProcessEditorNodeModalAppResult
                        product={product}
                        isLoading={productIsLoading}
                        isError={productIsError}
                    />
                ) : (
                    <SidePanelTaskRun appTask={data.task} token={auth.jwt} />
                )}
            </DialogContent>
        </>
    );
}

export default ProcessEditorNodeModalApp;
