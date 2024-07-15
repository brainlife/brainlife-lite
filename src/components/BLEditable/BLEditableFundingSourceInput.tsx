import { Box, FormControl, FormHelperText, Input, InputGroup, InputLeftAddon, Select } from '@chakra-ui/react';
import { FUNDING_SOURCES } from '../../features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsFundingSources';
import { IFunding } from '@models/Publication.model';
import { IBLEditableInput } from './BLEditable.models';

function BLEditableFundingSourceInput({
    onChange,
    value,
    isValid,
    errorMessage,
    inputProps,
}: IBLEditableInput<IFunding>) {
    const handleIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = { ...value, id: e.target.value };
        onChange(newValue);
    };

    const handleFunderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newValue = { ...value, funder: e.target.value };
        onChange(newValue);
    };

    return (
        <Box mr="4" {...inputProps}>
            <FormControl isInvalid={!isValid}>
                <InputGroup display="flex" alignItems="center">
                    <InputLeftAddon w="88px" h="32px">
                        Funder
                    </InputLeftAddon>
                    <InputLeftAddon w="225px" h="32px" bgColor="inherit" p="0">
                        <Select
                            bgColor="currBgColor"
                            required
                            onChange={handleFunderChange}
                            h="32px"
                            textAlign="center"
                            variant="outline"
                            value={value.funder}
                            borderRadius={0}
                        >
                            <option value="">Select a funding source</option>
                            {FUNDING_SOURCES.map((fundingSource) => (
                                <option value={fundingSource} key={fundingSource}>
                                    {fundingSource}
                                </option>
                            ))}
                        </Select>
                    </InputLeftAddon>
                    <InputLeftAddon w="105px" h="32px" borderRadius={0}>
                        Identifier
                    </InputLeftAddon>
                    <Input
                        h="32px"
                        autoFocus
                        bgColor="currBgColor"
                        variant="outline"
                        required
                        placeholder="Funding source identifier (e.g. 5R01MH1928371-22)"
                        value={value.id}
                        onChange={handleIdChange}
                    />
                </InputGroup>
                {!isValid && errorMessage && <FormHelperText color="error">{errorMessage}</FormHelperText>}
            </FormControl>
        </Box>
    );
}

export default BLEditableFundingSourceInput;
