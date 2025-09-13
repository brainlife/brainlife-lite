import AppsTable from '@/features/Apps/components/AppsTable';
import { appQueries } from '@/hooks/appQueries';
import useGetAppByIdImperative from '@/hooks/useGetAppByIdImperative';
import { IApp } from '@/models/App.model';
import { Box, Button, HTMLChakraProps, ModalBody, ModalFooter, Skeleton, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

const tableContainerProps: HTMLChakraProps<'div'> = {
    width: '100%',
    maxHeight: 'calc(100vh - 286px)',
    overflowY: 'auto',
};

function AddRuleModalSelectApp({ onNext, onClose }: { onNext: (app: IApp) => void; onClose: () => void }) {
    const { data: apps, isLoading: getAppsIsLoading, isError: getAppsIsError } = useQuery(appQueries.list());
    const { mutateAsync, isPending } = useGetAppByIdImperative();
    const [selectedApp, setSelectedApp] = useState<IApp>();

    const handleSelectApp = async () => {
        const app = await mutateAsync(selectedApp?._id);
        if (!app) return;
        onNext(app);
    };

    if (getAppsIsError) {
        return <Text color="error">There was an error getting apps. Please refresh the page and try again.</Text>;
    }

    return (
        <>
            <ModalBody py="0" mb="0" mx="16">
                <Box w="100%">
                    {getAppsIsLoading ? (
                        <Skeleton w="100%" mt="12" h={tableContainerProps.maxHeight} />
                    ) : (
                        <AppsTable
                            tableContainerProps={tableContainerProps}
                            stickyFooter={false}
                            numTotalItems={apps?.length || 0}
                            apps={apps || []}
                            onSelectItem={setSelectedApp}
                        />
                    )}
                </Box>
            </ModalBody>
            <ModalFooter
                justifyContent="space-between"
                alignItems="flex-end"
                display="flex"
                my="0"
                pb="4"
                pt="0"
                position="sticky"
                bottom="0"
                bgColor="currBgColor"
                mx="16"
            >
                <Button w="120px" colorScheme="red" onClick={onClose}>
                    Cancel
                </Button>
                <Button
                    w="140px"
                    colorScheme="primary"
                    onClick={handleSelectApp}
                    isDisabled={selectedApp === undefined}
                    isLoading={isPending}
                >
                    Select App
                </Button>
            </ModalFooter>
        </>
    );
}

export default AddRuleModalSelectApp;
