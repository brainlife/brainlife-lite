import { Chip, Tooltip } from '@mui/material';
import { Link2 } from 'lucide-react';
import type { S3Item } from '../helpers/s3.helpers';
import useFileReferences from '../hooks/useFileReferences';

/** Shows how many data objects point to the selected files or folders; renders nothing when none do. */
function S3SelectionReferences({ projectId, items }: { projectId: string | undefined; items: S3Item[] }) {
    const { count, datasets } = useFileReferences(
        projectId,
        items.map((item) => item.path)
    );
    if (count === 0) return null;

    return (
        <Tooltip title={datasets.map((dataset) => dataset.desc || dataset._id).join(', ')}>
            <Chip
                size="small"
                variant="outlined"
                icon={<Link2 size={14} />}
                label={`Used by ${count} data object${count === 1 ? '' : 's'}`}
                sx={{ ml: 1 }}
            />
        </Tooltip>
    );
}

export default S3SelectionReferences;
