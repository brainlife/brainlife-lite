import { Box, FormControl, FormHelperText, Input, InputGroup, InputLeftAddon, Select } from '@chakra-ui/react';
import { FUNDING_SOURCES } from '../../Project/ProjectPublicationEdit/ProjectPublicationEditFundingSources';
import { IFunding } from '../../models/Publication.model';
import { IBLEditableInput } from './BLEditable.models';

function BLEditableFundingSourceInput({
    onChange,
    onSubmit,
    value,
    isValid,
    errorMessage,
}: IBLEditableInput<IFunding>) {
    const handleIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = { ...value, id: e.target.value };
        onChange(newValue);
    };

    const handleFunderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newValue = { ...value, funder: e.target.value };
        onChange(newValue);
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        onSubmit();
    };

    return (
        <Box mr="4">
            <form onSubmit={handleSubmit}>
                <FormControl isInvalid={!isValid}>
                    <InputGroup display="flex" alignItems="center">
                        <InputLeftAddon h="32px" bgColor="inherit" p="0">
                            <Select
                                onChange={handleFunderChange}
                                h="32px"
                                textAlign="center"
                                w="220px"
                                variant="outline"
                                value={value.funder}
                                borderTopRightRadius={0}
                                borderBottomRightRadius={0}
                            >
                                <option value="">Select a funding source</option>
                                {FUNDING_SOURCES.map((fundingSource) => (
                                    <option value={fundingSource} key={fundingSource}>
                                        {fundingSource}
                                    </option>
                                ))}
                            </Select>
                        </InputLeftAddon>
                        <Input
                            h="32px"
                            autoFocus
                            variant="outline"
                            required
                            placeholder="Funding source identifier (e.g. 5R01MH1928371-22)"
                            value={value.id}
                            onChange={handleIdChange}
                        />
                    </InputGroup>
                    {errorMessage && <FormHelperText color="error">{errorMessage}</FormHelperText>}
                </FormControl>
            </form>
        </Box>
    );
}

export default BLEditableFundingSourceInput;
