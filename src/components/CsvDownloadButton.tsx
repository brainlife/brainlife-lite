import { CsvValue, downloadCsv, toCsv } from '@/utils/csv.helpers';
import { Button } from '@mui/material';
import { Download } from 'lucide-react';

/** Small "CSV" button that downloads the given table. Rows are built only when clicked. */
function CsvDownloadButton({
    filename,
    header,
    getRows,
    disabled,
}: {
    filename: string;
    header: string[];
    getRows: () => CsvValue[][];
    disabled?: boolean;
}) {
    return (
        <Button
            size="small"
            startIcon={<Download size={14} />}
            disabled={disabled}
            onClick={() => downloadCsv(filename, toCsv(header, getRows()))}
            sx={{ textTransform: 'none', minWidth: 0 }}
        >
            CSV
        </Button>
    );
}

export default CsvDownloadButton;
