// import { taskQueries } from '@/hooks/taskQueries';
// import useGetTaskById from '@/hooks/useGetTaskById';
// import { isValidatorService } from '@/utils/Task.helpers';
// import { useQuery } from '@tanstack/react-query';
// import { useSnackbar } from 'notistack';
import { IDataset } from '@/models/Dataset.model';
import { Button, ButtonOwnProps, Divider, ListSubheader, Menu, MenuItem } from '@mui/material';
import { DownloadIcon } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { forwardRef, useMemo, useState } from 'react';

const DownloadDatasetButton = forwardRef(function DownloadOutputButton(
    { dataset, children, ...buttonProps }: { dataset?: IDataset } & ButtonOwnProps,
    ref: React.ForwardedRef<HTMLButtonElement>
) {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    // const { enqueueSnackbar } = useSnackbar();

    // const appTaskId = useMemo(() => {
    //     if (isValidatorService(dataset?.prov?.task?.service || '')) {
    //         return dataset?.prov?.task?.follow_task_id;
    //     } else {
    //         // we assume the dataset is being archived directly from the app task
    //         return dataset?.prov?.task_id;
    //     }
    // }, [dataset?.prov]);

    // const { data: appTask } = useQuery(taskQueries.detail(appTaskId));

    const datasetSize = useMemo(() => {
        if (!dataset?.size) return '';
        return `(${prettyBytes(dataset?.size || 0)})`;
    }, [dataset?.size]);

    // const handleClick = (event: React.MouseEvent) => {
    //     event.stopPropagation();
    //     event.preventDefault();
    //     if (!taskId) return;

    //     const { jwt } = getAuth();

    //     let downloadURL = `${import.meta.env.VITE_AMARETTI_API_URL}/task/download/${taskId}/`;
    //     if (output.subdir) downloadURL += `${output.subdir}/`;
    //     downloadURL += `?at=${jwt}`;
    //     document.location = downloadURL;

    //     enqueueSnackbar({
    //         message: 'Started download',
    //         variant: 'info',
    //     });
    // };

    const isOpen = Boolean(anchorEl);

    return (
        <>
            <Menu
                open={isOpen}
                onClose={() => setAnchorEl(null)}
                anchorEl={anchorEl}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                sx={{ maxHeight: '450px' }}
            >
                <MenuItem sx={{ fontSize: '14px' }}>
                    <DownloadIcon size={16} style={{ marginRight: '6px' }} />
                    This Dataset {datasetSize}
                </MenuItem>
                <Divider />
                <ListSubheader>Provenance (history) Data</ListSubheader>
                <MenuItem sx={{ fontSize: '14px' }}>
                    <DownloadIcon size={16} style={{ marginRight: '6px' }} />
                    provenance.json
                </MenuItem>
                <MenuItem sx={{ fontSize: '14px' }}>
                    <DownloadIcon size={16} style={{ marginRight: '6px' }} />
                    reproduce.sh (experimental)
                </MenuItem>
                <MenuItem sx={{ fontSize: '14px' }}>
                    <DownloadIcon size={16} style={{ marginRight: '6px' }} />
                    App Code
                </MenuItem>
                {/* <MenuItem sx={{ fontSize: '14px' }}>
                    <DownloadIcon size={16} style={{ marginRight: '6px' }} />
                    Boutique Descriptor
                </MenuItem> */}
            </Menu>
            <Button {...buttonProps} onClick={(event) => setAnchorEl(event.currentTarget)} ref={ref}>
                {children}
            </Button>
        </>
    );
});

export default DownloadDatasetButton;
