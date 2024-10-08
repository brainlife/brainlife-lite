import AppsTable from '@/features/Apps/components/AppsTable';
import useGetApps from '@/hooks/useGetApps';
import { IApp } from '@/models/App.model';
import { Button, HTMLChakraProps, ModalBody, ModalFooter, Skeleton, Text, Box } from '@chakra-ui/react';
import { useState } from 'react';

const tableContainerProps: HTMLChakraProps<'div'> = {
    width: '100%',
    maxHeight: 'calc(100vh - 286px)',
    overflowY: 'auto',
};

function AddRuleModalSelectRule({ onNext, onClose }: { onNext: (app: IApp) => void; onClose: () => void }) {
    const { data: apps, isLoading: getAppsIsLoading, isError: getAppsIsError } = useGetApps();
    const [selectedApp, setSelectedApp] = useState<IApp>();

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
                    onClick={() => onNext(selectedApp as IApp)}
                    isDisabled={selectedApp === undefined}
                >
                    Select App
                </Button>
            </ModalFooter>
        </>
    );
}

export default AddRuleModalSelectRule;
