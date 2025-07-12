import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { Box } from '@mui/material';
import { CellContext } from '@tanstack/react-table';
import { PropsWithChildren } from 'react';

function ProcessesTableCell({ getValue }: PropsWithChildren<CellContext<IFlowchartTask, string>>) {
    const cellValue = getValue();

    return <Box sx={{ whiteSpace: 'nowrap' }}>{cellValue}</Box>;
}

export default ProcessesTableCell;

// {dummyData.map((data) => (
//     <TableRow
//         key={data.id}
//         onClick={() => {
//             if (selectedRow === data.id) {
//                 onSelectRow(null);
//             } else {
//                 onSelectRow(data.id);
//             }
//         }}
//         sx={{
//             color: selectedRow === data.id ? 'white' : 'primary.main',
//             bgcolor:
//                 selectedRow === data.id
//                     ? 'secondary.dark'
//                     : data.status === 'success'
//                         ? '#edf7ed'
//                         : data.status === 'running'
//                         ? '#e5f6fd'
//                         : data.status === 'failed'
//                             ? '#fdeded'
//                             : data.status === 'collision'
//                             ? '#faf8ec'
//                             : 'primary',
//             ':hover': {
//                 bgcolor: selectedRow === data.id ? 'secondary.dark' : 'lightgray',
//                 cursor: 'pointer',
//             },
//         }}
//     >
//         <TableCell sx={{ padding: '0px 4px', color: 'inherit' }}>
//             <Checkbox sx={{ padding: '0px', color: 'primary.main' }} size="small" />
//         </TableCell>
//         <TableCell sx={{ padding: '4px 12px' }}>
//             {data.status === 'success' ? (
//                 <CheckCircle color="green" size={16} />
//             ) : data.status === 'running' ? (
//                 <CircularProgress color="primary" size={16} />
//             ) : data.status === 'failed' ? (
//                 <XCircle color="red" size={16} />
//             ) : data.status === 'collision' ? (
//                 <AlertCircle size={16} />
//             ) : // <AlertCircle color="orange" size={16} />
//             null}
//         </TableCell>
//         <TableCell sx={{ padding: '0px 4px', color: 'inherit' }}>
//             {data.subject} / {data.session}
//         </TableCell>
//         <TableCell sx={{ padding: '0px 4px', color: 'inherit' }}>
//             <Typography className="line-clamp-1">{data.automation}</Typography>
//         </TableCell>
//         <TableCell sx={{ padding: '0px 4px', color: 'inherit' }}>{data.resource}</TableCell>
//         <TableCell sx={{ padding: '0px 4px', color: 'inherit' }}>
//             {new Date(data.startDate).toDateString()}
//         </TableCell>
//         <TableCell sx={{ padding: '0px 4px', color: 'inherit' }}>
//             {new Date(data.lastUpdated).toDateString()}
//         </TableCell>
//     </TableRow>
// ))}
