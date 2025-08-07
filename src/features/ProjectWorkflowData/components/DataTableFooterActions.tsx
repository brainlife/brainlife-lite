import ConfirmationModalChakra from '@/components/ConfirmationModalChakra';
import useDeleteDatasets from '@/hooks/useDeleteDatasets';
import { IDataset } from '@/models/Dataset.model';
import {
    Box,
    Button,
    Icon,
    Stack,
    StackDivider,
    Stat,
    StatLabel,
    StatNumber,
    Tooltip,
    useToast,
} from '@chakra-ui/react';
import { Row, Table } from '@tanstack/react-table';
import { Download, Trash } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import DataTableFooterActionCopy from './DataTableFooterActionCopy';

function DataTableFooterActions({
    numTotalItems,
    sizeTotalItems,
    selectedItems,
    table,
    showActions = false,
}: {
    numTotalItems: number;
    sizeTotalItems: number;
    selectedItems: Row<IDataset>[];
    table: Table<IDataset>;
    showActions?: boolean;
}) {
    const { mutate, isPending } = useDeleteDatasets();
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const [confirmationModalIsOpen, setConfirmationModalIsOpen] = useState(false);

    const hasSelectedItems = selectedItems.length > 0;
    const selectedSize = selectedItems.reduce((acc, curr) => acc + (curr.original?.size || 0), 0);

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
        <Box ml="auto" display="flex" alignItems="center">
            {showActions && hasSelectedItems && (
                <>
                    <ConfirmationModalChakra
                        isLoading={isPending}
                        isOpen={confirmationModalIsOpen}
                        onClose={onCloseConfirmationModal}
                        title="Are you sure you want to delete the selected datasets?"
                        modalContent={<></>}
                    />
                    <Stack direction="row" divider={<StackDivider sx={{ margin: '0px !important' }} />} mr="4">
                        <Tooltip label="Delete selected datasets">
                            <Button
                                onClick={() => setConfirmationModalIsOpen(true)}
                                size={{ base: 'xs', xl: 'md' }}
                                // colorScheme="red"
                                borderRightRadius={0}
                                variant="ghost"
                            >
                                <Icon color="error">
                                    <Trash />
                                </Icon>
                            </Button>
                        </Tooltip>
                        <Tooltip label="Download selected datasets (not yet implemented)">
                            <Button borderRadius={0} size={{ base: 'xs', xl: 'md' }} variant="ghost">
                                <Icon>
                                    <Download />
                                </Icon>
                            </Button>
                        </Tooltip>
                        <DataTableFooterActionCopy selectedItems={selectedItems} />
                    </Stack>
                </>
            )}
            <Stat>
                <StatLabel fontSize="xs">Total Datasets</StatLabel>
                <StatNumber mr="2" fontSize="sm">
                    {hasSelectedItems ? (
                        <>
                            {selectedItems.length} of {numTotalItems} ({prettyBytes(selectedSize)})
                        </>
                    ) : (
                        <>
                            {numTotalItems} ({prettyBytes(sizeTotalItems)})
                        </>
                    )}
                </StatNumber>
            </Stat>
        </Box>
    );
}

export default DataTableFooterActions;
