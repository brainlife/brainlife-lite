import { Box, Typography, TypographyOwnProps } from '@mui/material';
import { GitBranch } from 'lucide-react';

function DisplayService({
    service,
    service_branch,
    serviceTypographyProps,
    serviceBranchTypographyProps,
}: {
    service?: string;
    service_branch?: string;
    serviceTypographyProps?: TypographyOwnProps;
    serviceBranchTypographyProps?: TypographyOwnProps;
}) {
    const serviceSx = serviceTypographyProps?.sx;
    const branchSx = serviceBranchTypographyProps?.sx;

    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                border: '1px solid',
                borderColor: 'secondary.light',
                borderRadius: '4px',
            }}
        >
            {service && (
                <Typography
                    variant="caption"
                    {...serviceTypographyProps}
                    sx={[
                        {
                            bgcolor: 'secondary.light',
                            padding: '2px 8px',
                            fontSize: '10px',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            maxWidth: '50%',
                        },
                        ...(Array.isArray(serviceSx) ? serviceSx : serviceSx ? [serviceSx] : []),
                        (theme) => theme.applyStyles('dark', { color: 'secondary.contrastText' }),
                    ]}
                >
                    {service}
                </Typography>
            )}
            {service_branch && (
                <Typography
                    variant="caption"
                    {...serviceBranchTypographyProps}
                    sx={[
                        {
                            fontSize: '10px',
                            marginLeft: '6px',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            maxWidth: '50%',
                        },
                        ...(Array.isArray(branchSx) ? branchSx : branchSx ? [branchSx] : []),
                    ]}
                >
                    <GitBranch size={10} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                    {service_branch}
                </Typography>
            )}
        </Box>
    );
}

export default DisplayService;
