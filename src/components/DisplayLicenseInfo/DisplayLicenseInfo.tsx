import { LICENSE_OPTIONS } from '@/components/DisplayLicenseInfo/DisplayLicenseInfo.types';
import { Box, Link, Stack, Typography } from '@mui/material';
import { ExternalLink } from 'lucide-react';

function absoluteLicenseUrl(url: string) {
    return url.startsWith('//') ? `https:${url}` : url;
}

function DisplayLicenseInfo({ licenseId }: { licenseId: string | undefined }) {
    if (!licenseId) {
        return (
            <Typography variant="body2" color="warning.main">
                No license
            </Typography>
        );
    }

    const selectedLicense = LICENSE_OPTIONS.find((licenseOption) => licenseOption.id === licenseId.toLocaleLowerCase());
    if (!selectedLicense) {
        return <Typography variant="body2">{licenseId}</Typography>;
    }

    const separatorIndex = selectedLicense.label.indexOf(' - ');
    const licenseName = separatorIndex === -1 ? selectedLicense.label : selectedLicense.label.slice(0, separatorIndex);
    const licenseDetail = separatorIndex === -1 ? undefined : selectedLicense.label.slice(separatorIndex + 3);

    return (
        <Stack spacing={1.5} sx={{ mt: 1 }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
                {selectedLicense.imageURL ? (
                    <Box
                        component="img"
                        alt=""
                        src={absoluteLicenseUrl(selectedLicense.imageURL)}
                        sx={{ height: 31, width: 'auto', display: 'block', flexShrink: 0 }}
                    />
                ) : null}
                <Stack spacing={0.25} sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle2" component="p">
                        {licenseName}
                    </Typography>
                    {licenseDetail ? (
                        <Typography variant="body2" color="text.secondary">
                            {licenseDetail}
                        </Typography>
                    ) : null}
                </Stack>
            </Stack>
            {selectedLicense.description ? (
                <Typography variant="body2" color="text.secondary">
                    {selectedLicense.description}
                </Typography>
            ) : null}
            {selectedLicense.link ? (
                <Link
                    href={absoluteLicenseUrl(selectedLicense.link)}
                    target="_blank"
                    rel="noreferrer"
                    variant="body2"
                    underline="hover"
                    sx={{
                        alignSelf: 'flex-start',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.5,
                        fontWeight: 600,
                    }}
                >
                    View license
                    <ExternalLink size={14} />
                </Link>
            ) : null}
        </Stack>
    );
}

export default DisplayLicenseInfo;
