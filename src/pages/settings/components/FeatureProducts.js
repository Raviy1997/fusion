// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import {
    Card,
    CardContent,
    Typography,
    Box,
    List,
    ListItemButton,
    ListItem,
    Collapse,
    ListItemIcon,
    ListItemText,
    Grid,
    Checkbox,
    Button
} from '@mui/material'
import Icon from 'src/@core/components/icon'



const FeatureProducts = () => {
    const [open, setOpen] = useState(false)

    const [selectedItems, setSelectedItems] = useState([]);

    const handleClick = () => {
        setOpen(!open);
    };

    const handleToggle = (item) => {
        setSelectedItems((prev) =>
            prev.includes(item)
                ? prev.filter((i) => i !== item)
                : [...prev, item]
        );
    };

    return (
        <div>
            <Card>
                <CardContent >
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2}
                        className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#FDB615', }}>
                            Featured Products
                        </Typography>
                        <Button
                            variant="outlined"
                            sx={{
                                color: 'orange',
                                borderColor: 'orange',
                                '&:hover': {
                                    backgroundColor: 'rgba(255, 165, 0, 0.1)',
                                    borderColor: 'orange'
                                }
                            }}
                        >
                            Sync Product Tree
                        </Button>
                    </Box>
                    <Box>
                        <Grid container spacing={4}>
                            {/* Left Side: List */}
                            <Grid className="sidebar-shop-list" item xs={12} sm={12} md={4} lg={4}>
                                <List component="nav" aria-label="main mailbox">
                                    <ListItem disablePadding>
                                        <ListItemButton onClick={handleClick} sx={{ backgroundColor: 'rgba(115, 103, 240, 0.08)' }}>
                                            <ListItemText primary="DYNABRIDGE" />
                                            <Icon icon={open ? 'tabler:chevron-up' : 'tabler:chevron-down'} />
                                        </ListItemButton>
                                    </ListItem>
                                    <Collapse in={open} timeout="auto" unmountOnExit>
                                        <List component="div" disablePadding>
                                            {[
                                                'Drills',
                                                'Staple Instrument Kits',
                                                'Style A Staples',
                                                'Style B Staples',
                                                'Tamps',
                                                'Targeting Rods',
                                                'Tray Based Inserters',
                                                'YOCO Blade'
                                            ].map((item) => (
                                                <ListItem key={item} disablePadding>
                                                    <Checkbox
                                                        checked={selectedItems.includes(item)}
                                                        onChange={() => handleToggle(item)}
                                                    />
                                                    <ListItemButton sx={{ pl: 4 }}>
                                                        <ListItemText primary={item} />
                                                    </ListItemButton>
                                                </ListItem>
                                            ))}
                                        </List>
                                    </Collapse>
                                </List>
                            </Grid>

                            {/* Right Side: Selected Items */}
                            <Grid className="content-detached" item xs={12} sm={12} md={8} lg={8}>
                                {selectedItems.length > 0 && (
                                    <>
                                        <Typography className="text-orange" variant='h5' sx={{ pb: 2, color: '#FDB615', }}>
                                            Selected Featured Products
                                        </Typography>
                                        <Typography sx={{ mt: 1, fontSize: '14px' }}>
                                            <b>DynaBridge</b> &gt;{' '}
                                            {selectedItems.join(', ')}
                                        </Typography>
                                    </>
                                )}
                            </Grid>
                        </Grid>
                    </Box>



                </CardContent>
            </Card>
        </div>
    )
}

export default FeatureProducts
