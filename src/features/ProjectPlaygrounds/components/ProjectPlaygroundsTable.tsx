import { IProjectPipelinePlayground } from '@/models/Pipeline.model';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';

function ProjectPlaygroundsTable({ playgrounds }: { playgrounds: IProjectPipelinePlayground[] }) {
    const navigate = useNavigate();
    const { projectId } = useParams<{ projectId: string }>();

    return (
        <TableContainer>
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell>Name</TableCell>
                        <TableCell>Created</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {playgrounds.map((playground) => {
                        const createdDate = new Date(playground.create_date || '');
                        return (
                            <TableRow
                                key={playground._id}
                                style={{ marginBottom: '8px' }}
                                sx={{ ':hover': { bgcolor: 'lightgray', cursor: 'pointer' } }}
                                onClick={() => {
                                    navigate(`/projects/${projectId}/processing/playgrounds/${playground._id}`);
                                }}
                            >
                                <TableCell>{playground.name || ''}</TableCell>
                                <TableCell>{createdDate.toLocaleDateString()}</TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

export default ProjectPlaygroundsTable;
