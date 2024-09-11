import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbProps, Text } from '@chakra-ui/react';
import { Link } from 'react-router-dom';

interface IBreadcrumbItem {
    name: string;
    path?: string;
    isActive: boolean;
}

function Breadcrumbs({ breadcrumbItems, ...rest }: { breadcrumbItems: IBreadcrumbItem[] } & BreadcrumbProps) {
    return (
        <Breadcrumb {...rest}>
            {breadcrumbItems.map((item) => (
                <BreadcrumbItem key={item.name}>
                    {item.isActive ? (
                        <Text color="gray.700">{item.name}</Text>
                    ) : (
                        <BreadcrumbLink as={Link} color="gray.400" to={item.path}>
                            {item.name}
                        </BreadcrumbLink>
                    )}
                </BreadcrumbItem>
            ))}
        </Breadcrumb>
    );
}

export default Breadcrumbs;
