import ProvenanceGraphView from '@/components/DatasetProvenanceGraph/ProvenanceGraphView';
import { EProvenanceFlowchartSelected } from '@/components/DatasetProvenanceGraph/DatasetProvenanceGraph.types';
import { useAuth } from '@/contexts/AuthContext';
import { appQueries } from '@/hooks/appQueries';
import { IApp } from '@/models/App.model';
import { Alert, Box, Skeleton, Tab, Tabs, ToggleButton } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { ReactFlowProvider } from 'reactflow';

function AppExamples({ app }: { app: IApp }) {
    const { auth } = useAuth();
    const { data: provs, isLoading, isError } = useQuery(appQueries.examples(app._id));
    const [selected, setSelected] = useState(0);
    const [showFull, setShowFull] = useState(false);

    const isWarehouseAdmin = auth.payload.scopes?.warehouse?.includes('admin') ?? false;

    useEffect(() => {
        setSelected(0);
        setShowFull(false);
    }, [app._id]);

    useEffect(() => {
        if (!provs?.length) return;
        if (selected >= provs.length) {
            setSelected(0);
        }
    }, [provs, selected]);

    if (isLoading) {
        return <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 1 }} />;
    }

    if (isError || !provs?.length) {
        return (
            <Alert severity="info" variant="outlined">
                No example workflows found
            </Alert>
        );
    }

    const selectedProv = provs[selected];

    return (
        <Box>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: 1,
                    mb: 1,
                }}
            >
                <Tabs
                    value={selected}
                    onChange={(_, value) => setSelected(value)}
                    variant="scrollable"
                    scrollButtons="auto"
                >
                    {provs.map((prov, idx) => (
                        <Tab
                            key={idx}
                            value={idx}
                            label={`${prov.nodes.length} nodes (prob: ${((prov._prob ?? 0) * 100).toFixed(0)}%)`}
                            sx={{ textTransform: 'none', minHeight: 36 }}
                        />
                    ))}
                </Tabs>
                {isWarehouseAdmin && (
                    <ToggleButton
                        size="small"
                        value="full"
                        selected={showFull}
                        onChange={() => setShowFull((prev) => !prev)}
                        sx={{ flexShrink: 0 }}
                    >
                        Show {showFull ? 'Simplified' : 'Full'} Provenance
                    </ToggleButton>
                )}
            </Box>
            <Box
                sx={{
                    height: 500,
                    borderRadius: 1,
                    overflow: 'hidden',
                }}
            >
                <ReactFlowProvider>
                    <ProvenanceGraphView
                        prov={selectedProv}
                        selectedItem={app}
                        selectedType={EProvenanceFlowchartSelected.APP}
                        showFullGraph={showFull}
                        onShowFullGraphChange={setShowFull}
                        showFullGraphToggle={false}
                    />
                </ReactFlowProvider>
            </Box>
        </Box>
    );
}

export default AppExamples;
