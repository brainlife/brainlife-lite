import Markdown from '@/ui/Markdown/Markdown';
import PageSection from '@/ui/Layout/PageSection';
import { IProject } from '@/domains/project/Project.model';
import { Box, FormControl, MenuItem, Select, Typography } from '@mui/material';

import { useMemo, useState } from 'react';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

function ProjectSectionDataAgreements({ project }: { project: IProject }) {
    const agreements = useMemo(() => project.agreements ?? [], [project.agreements]);

    const agreementOptions = useMemo(
        () =>
            agreements.map((agreement, index) => ({
                key: agreement._id ?? `agreement-${index}`,
                label: `Agreement ${index + 1}`,
                text: agreement.agreement ?? '',
            })),
        [agreements]
    );

    const [selectedKey, setSelectedKey] = useState<string | null>(null);
    const activeKey =
        selectedKey && agreementOptions.some((option) => option.key === selectedKey)
            ? selectedKey
            : agreementOptions[0]?.key ?? '';
    const selectedAgreement = agreementOptions.find((option) => option.key === activeKey);

    return (
        <PageSection title="Data Agreements">
            {agreementOptions.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                    No data agreements
                </Typography>
            ) : (
                <Box>
                    <FormControl fullWidth size="small" sx={{ mb: 1 }}>
                        <Select value={activeKey} onChange={(event) => setSelectedKey(event.target.value)} displayEmpty>
                            {agreementOptions.map((option) => (
                                <MenuItem key={option.key} value={option.key}>
                                    {option.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    {selectedAgreement?.text ? (
                        <Box
                            sx={{
                                ...sleekScrollbarSx,
                                maxHeight: 280,
                                overflow: 'auto',
                                bgcolor: 'surfaceMuted',
                                borderRadius: 2,
                                p: 1,
                            }}
                        >
                            <Markdown markdown={selectedAgreement.text} />
                        </Box>
                    ) : (
                        <Typography variant="body2" color="text.secondary">
                            This agreement has no content.
                        </Typography>
                    )}
                </Box>
            )}
        </PageSection>
    );
}

export default ProjectSectionDataAgreements;
