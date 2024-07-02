import { AddIcon } from '@chakra-ui/icons';
import { FormControl, Button, IconButton, Box, Heading, Text } from '@chakra-ui/react';
import { Trash } from 'lucide-react';
import BLEditableFundingSourceInput from '../../components/BLEditable/BLEditableFundingSourceInput';
import { IFunding } from '../../models/Publication.model';
import { memo } from 'react';

function ProjectPublicationNewFormComponentFundingSources({
    onChange,
    value,
}: {
    value: IFunding[];
    onChange: (fundings: IFunding[]) => void;
}) {
    return (
        <FormControl mt="4">
            <Box mb="2" display="flex" justifyContent="space-between" alignItems="center">
                <Heading size="sm" color="primary.400" mb="2">
                    Funding Sources
                </Heading>
                <Button
                    onClick={() => {
                        onChange([...(value || []), { id: '', funder: '', _id: undefined }]);
                    }}
                    leftIcon={<AddIcon />}
                    size="sm"
                    colorScheme="primary"
                >
                    Add funding source
                </Button>
            </Box>
            {(value || []).length === 0 && (
                <Text color="warning" fontSize="sm">
                    No funding sources
                </Text>
            )}
            {(value || []).map((fundingSource, index) => (
                <Box display="flex" key={index}>
                    <Box w="100%">
                        <BLEditableFundingSourceInput
                            isValid={!!fundingSource.id && !!fundingSource.funder}
                            inputProps={{ mr: '0', mb: '2' }}
                            value={{ id: fundingSource.id, funder: fundingSource.funder }}
                            onChange={(newVal) => {
                                const fundings = [...(value || [])];
                                fundings[index] = {
                                    ...fundings[index],
                                    ...newVal,
                                };
                                onChange(fundings);
                            }}
                            onSubmit={() => {}}
                            errorMessage="Misisng funder or funding identifier"
                        />
                    </Box>
                    <IconButton
                        ml="2"
                        onClick={() => {
                            const fundings = [...(value || [])];
                            fundings.splice(index, 1);
                            onChange(fundings);
                        }}
                        size="sm"
                        colorScheme="red"
                        aria-label="delete-funding"
                        icon={<Trash size={20} />}
                    ></IconButton>
                </Box>
            ))}
        </FormControl>
    );
}

const Memoized = memo(ProjectPublicationNewFormComponentFundingSources);

export default Memoized;
