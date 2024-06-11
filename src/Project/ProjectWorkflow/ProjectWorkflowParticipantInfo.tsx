function ProjectWorkflowParticipantInfo() {
    return <>ProjectWorkflowParticipantInfo</>;
}

export default ProjectWorkflowParticipantInfo;

/**
 * import { TableContainer, Thead, Tr, Th, Tbody, Td, Table, Text } from '@chakra-ui/react';
import { IParticipants } from '../../hooks/useGetParticipantsByProjectId';
import { useMemo } from 'react';

function ProjectOverviewAccordionItemParticipantInfoTable({
    participants,
}: {
    participants: IParticipants['subjects'];
}) {
    const participantTableColumns = useMemo(() => {
        const allPossibleParticipantKeys = new Set<string>();
        participants?.forEach((participant) => {
            Object.keys(participant).forEach((key) => {
                if (allPossibleParticipantKeys.has(key)) return;
                allPossibleParticipantKeys.add(key);
            });
        });
        return Array.from(allPossibleParticipantKeys);
    }, [participants]);

    if (!participants || participants?.length === 0) {
        return (
            <Text fontSize="sm" color="warning">
                No participant data
            </Text>
        );
    }

    return (
        <TableContainer>
            <Table variant="striped" size="sm">
                <Thead>
                    <Tr>
                        {participantTableColumns.map((key) => (
                            <Th key={key}>{key}</Th>
                        ))}
                    </Tr>
                </Thead>
                <Tbody>
                    {(participants || []).map((participant, index) => (
                        <Tr key={index}>
                            {participantTableColumns.map((key) => (
                                <Td key={key}>{participant[key]}</Td>
                            ))}
                        </Tr>
                    ))}
                </Tbody>
            </Table>
        </TableContainer>
    );
}

export default ProjectOverviewAccordionItemParticipantInfoTable;

 */
