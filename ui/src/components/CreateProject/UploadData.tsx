import { Box, Button, Divider, RadioGroup, Stack, Radio, Heading, Text } from '@chakra-ui/react';
import { List, Upload } from 'lucide-react';

function UploadData({ onPrevious, onNext }: { onPrevious: () => void; onNext: () => void }) {
    return (
        <Box my={6} display="flex" justifyContent="space-between" height="50vh">
            <RadioGroup defaultValue="1">
                <Stack>
                    <Radio mb="2" size="lg" value="1">
                        <Box ml="4">
                            <Heading mb="2" size="md" color="primary">
                                Upload data via ezBIDS
                            </Heading>
                            <Text fontSize="sm">
                                Lorem ipsum dolor sit amet consectetur adipisicing elit. Reiciendis quidem beatae eum
                                accusamus fugit? Dolore vel provident nulla sapiente nobis autem ex numquam voluptatem
                                quae sunt, nihil accusantium porro asperiores.
                            </Text>
                        </Box>
                    </Radio>
                    <Radio mb="2" size="lg" value="2">
                        <Box ml="4">
                            <Heading mb="2" size="md" color="primary">
                                Upload data directly from files
                            </Heading>
                            <Text fontSize="sm">
                                Lorem ipsum dolor sit amet consectetur adipisicing elit. Reiciendis quidem beatae eum
                                accusamus fugit? Dolore vel provident nulla sapiente nobis autem ex numquam voluptatem
                                quae sunt, nihil accusantium porro asperiores.
                            </Text>
                        </Box>
                    </Radio>
                    <Radio mb="2" size="lg" value="3">
                        <Box ml="4">
                            <Heading mb="2" size="md" color="primary">
                                Import existing dataset
                            </Heading>
                            <Text fontSize="sm">
                                Lorem ipsum dolor sit amet consectetur adipisicing elit. Reiciendis quidem beatae eum
                                accusamus fugit? Dolore vel provident nulla sapiente nobis autem ex numquam voluptatem
                                quae sunt, nihil accusantium porro asperiores.
                            </Text>
                        </Box>
                    </Radio>
                </Stack>
            </RadioGroup>
            <Box
                position="fixed"
                left={0}
                width="100%"
                px=""
                bottom={0}
                padding={{
                    base: '0.5rem 2rem',
                    md: '0.5rem 6rem',
                    lg: '0.5rem 8rem',
                    xl: '0.5rem 10rem',
                }}
            >
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                        <Button width="200px" colorScheme="orange" onClick={() => onPrevious()}>
                            PREVIOUS
                        </Button>
                    </Box>
                    <Box display="flex" alignItems="center">
                        <Button onClick={() => onNext()} size="md" variant="solid" width="200px" colorScheme="green">
                            NEXT
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default UploadData;
