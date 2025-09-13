import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbProps, Text } from '@chakra-ui/react';
import { Link } from 'react-router-dom';

interface IBreadcrumbItem {
    name: string | undefined;
    path?: string;
}

function BreadcrumbsChakra({ breadcrumbItems, ...rest }: { breadcrumbItems: IBreadcrumbItem[] } & BreadcrumbProps) {
    return (
        <Breadcrumb {...rest}>
            {breadcrumbItems.map(({ name = '', path = '' }, index) => (
                <BreadcrumbItem key={index}>
                    {/* we assume the last item is active */}
                    {index === breadcrumbItems.length - 1 ? (
                        <Text
                            maxW="200px"
                            whiteSpace="nowrap"
                            textOverflow="ellipsis"
                            overflow="hidden"
                            color="secondary.600"
                        >
                            {name}
                        </Text>
                    ) : (
                        <BreadcrumbLink
                            maxW="200px"
                            whiteSpace="nowrap"
                            textOverflow="ellipsis"
                            overflow="hidden"
                            as={Link}
                            color="primary"
                            to={path}
                        >
                            {name}
                        </BreadcrumbLink>
                    )}
                </BreadcrumbItem>
            ))}
        </Breadcrumb>
    );
}

export default BreadcrumbsChakra;
