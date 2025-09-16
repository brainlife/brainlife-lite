import ConfirmationModalChakra from '@/components/ConfirmationModalChakra';
import useDeleteDatasets from '@/hooks/useDeleteDatasets';
import { IDataset } from '@/models/Dataset.model';
import { Box, Button, ButtonGroup, Icon, Tooltip, useToast } from '@chakra-ui/react';
import { Row, Table } from '@tanstack/react-table';
import { Download, Trash } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import DataTableFooterActionCopy from './DataTableFooterActionCopy';

function DataTableHeaderActions({
    selectedItems,
    table,
    showActions = false,
}: {
    selectedItems: Row<IDataset>[];
    table: Table<IDataset>;
    showActions?: boolean;
}) {
    const { mutate, isPending } = useDeleteDatasets();
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const [confirmationModalIsOpen, setConfirmationModalIsOpen] = useState(false);

    const hasSelectedItems = selectedItems.length > 0;

    const onCloseConfirmationModal = (ok: boolean | undefined) => {
        if (!projectId) return;
        if (!ok) {
            setConfirmationModalIsOpen(false);
            return;
        } else {
            mutate(
                {
                    projectId: projectId,
                    datasetIds: selectedItems.map((item) => item.original._id as string),
                },
                {
                    onSuccess: () => {
                        toast({
                            title: 'Dataset(s) deleted',
                            status: 'success',
                            isClosable: true,
                            position: 'top-right',
                        });
                        table.resetRowSelection();
                    },
                    onError: (err) => {
                        console.error(err);
                        toast({
                            title: 'There was an error',
                            status: 'error',
                            isClosable: true,
                            position: 'top-right',
                        });
                    },
                    onSettled: () => {
                        setConfirmationModalIsOpen(false);
                    },
                }
            );
        }
    };

    return (
        <Box ml="auto" display="flex" alignItems="center" mr={1}>
            {showActions && hasSelectedItems && (
                <>
                    <ConfirmationModalChakra
                        isLoading={isPending}
                        isOpen={confirmationModalIsOpen}
                        onClose={onCloseConfirmationModal}
                        title="Are you sure you want to delete the selected datasets?"
                        modalContent={<></>}
                    />
                    <ButtonGroup spacing={1}>
                        <Tooltip label="Delete selected datasets">
                            <Button
                                onClick={() => setConfirmationModalIsOpen(true)}
                                size={{ base: 'xs', xl: 'sm' }}
                                variant="solid"
                                colorScheme="red"
                            >
                                <Icon style={{ marginRight: '4px' }}>
                                    <Trash />
                                </Icon>
                                Delete ({selectedItems.length})
                            </Button>
                        </Tooltip>
                        <Tooltip label="Download selected datasets (not yet implemented)">
                            <Button size={{ base: 'xs', xl: 'sm' }} variant="solid" colorScheme="blue">
                                <Icon style={{ marginRight: '4px' }}>
                                    <Download />
                                </Icon>
                                Download ({selectedItems.length})
                            </Button>
                        </Tooltip>
                        <DataTableFooterActionCopy selectedItems={selectedItems} />
                    </ButtonGroup>
                </>
            )}
        </Box>
    );
}

export default DataTableHeaderActions;
