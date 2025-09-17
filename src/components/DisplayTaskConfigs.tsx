import { IApp } from '@/models/App.model';
import { ITaskConfig } from '@/models/Instance.model';
import { Box, Button, Typography } from '@mui/material';
import { MinusIcon, PlusIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import BaseConfigTable, { IConfigRow } from './BaseConfigTable/BaseConfigTable';

function DisplayTaskConfigs({
    originalAppConfig,
    newRuleOrTaskConfig,
}: {
    originalAppConfig: IApp['config'] | undefined;
    newRuleOrTaskConfig: ITaskConfig | undefined;
}) {
    const [advancedSettingsExpanded, setAdvancedSettingsExpanded] = useState(false);

    const configRows: IConfigRow[] = useMemo(() => {
        return Object.entries(originalAppConfig || {})
            .filter(([, value]) => value.default !== undefined && value.type !== 'input' && !value.advanced)
            .map(([key, value]) => {
                const override = (newRuleOrTaskConfig || {})[key];

                return {
                    key,
                    value: override === undefined ? value.default : override,
                    default: value.default,
                };
            });
    }, [originalAppConfig, newRuleOrTaskConfig]);

    const advancedConfigRows: IConfigRow[] = useMemo(() => {
        return Object.entries(originalAppConfig || {})
            .filter(([, value]) => value.default !== undefined && value.type !== 'input' && value.advanced)
            .map(([key, value]) => {
                const override = (newRuleOrTaskConfig || {})[key];

                return {
                    key,
                    value: override === undefined ? value.default : override,
                    default: value.default,
                };
            });
    }, [originalAppConfig, newRuleOrTaskConfig]);

    if (configRows.length === 0 && advancedConfigRows.length === 0) {
        return (
            <Typography variant="body2" color="warning">
                No configs
            </Typography>
        );
    }

    return (
        <Box>
            <BaseConfigTable configs={configRows} />
            {advancedConfigRows.length > 0 && (
                <Box sx={{ marginTop: '0.5rem' }}>
                    <Button
                        fullWidth
                        size="small"
                        sx={{ fontSize: '12px' }}
                        disableElevation
                        onClick={() => setAdvancedSettingsExpanded(!advancedSettingsExpanded)}
                    >
                        {advancedSettingsExpanded ? (
                            <MinusIcon size={18} style={{ marginRight: '4px' }} />
                        ) : (
                            <PlusIcon size={18} style={{ marginRight: '4px' }} />
                        )}
                        Advanced configs
                    </Button>
                    {advancedSettingsExpanded && <BaseConfigTable configs={advancedConfigRows} />}
                </Box>
            )}
        </Box>
    );
}

export default DisplayTaskConfigs;
