import { Box } from '@mui/material';
import { SIDEBAR_GENERAL_ITEMS } from './Sidebar.types';
import SidebarListItem from './SidebarListItem';

function SidebarGeneral({ expanded }: { expanded: boolean }) {
    return (
        <Box>
            {SIDEBAR_GENERAL_ITEMS.map((item) => {
                return (
                    <SidebarListItem
                        expanded={expanded}
                        key={item.name}
                        isVisible={true}
                        buttonProps={{
                            sx: {
                                textWrap: 'nowrap',
                            },
                        }}
                        {...item}
                    />
                );
            })}
        </Box>
    );
}

export default SidebarGeneral;
