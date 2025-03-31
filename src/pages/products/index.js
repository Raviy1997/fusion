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
    Button,
    CardActions,
    TextField,
    InputAdornment,
    IconButton
} from '@mui/material'
import { Icon } from '@iconify/react'
import Head from 'next/head'
import themeConfig from 'src/configs/themeConfig'


const index = () => {
    const [open, setOpen] = useState(true)

    const [selectedItems, setSelectedItems] = useState([]);

    const handleClick = () => {
        setOpen(!open);
    };

    const products = [
        { id: 1, name: "9mm Implant Instrument Kit (Sterile)", price: "$980.00", code: "CD-DB-0909-SA", img: "https://demos.pixinvent.com/vuexy-nextjs-admin-template/demo-1/images/pages/google-home.png" },
        { id: 2, name: "11mm Implant Instrument Kit (Sterile)", price: "$980.00", code: "CD-DB-1111-SA", img: "https://demos.pixinvent.com/vuexy-nextjs-admin-template/demo-1/images/pages/google-home.png" },
        { id: 3, name: "13mm Implant Instrument Kit (Sterile)", price: "$980.00", code: "CD-DB-1313-SA", img: "https://demos.pixinvent.com/vuexy-nextjs-admin-template/demo-1/images/pages/google-home.png" },

        { id: 2, name: "11mm Implant Instrument Kit (Sterile)", price: "$980.00", code: "CD-DB-1111-SA", img: "https://demos.pixinvent.com/vuexy-nextjs-admin-template/demo-1/images/pages/google-home.png" },
        { id: 3, name: "13mm Implant Instrument Kit (Sterile)", price: "$980.00", code: "CD-DB-1313-SA", img: "https://demos.pixinvent.com/vuexy-nextjs-admin-template/demo-1/images/pages/google-home.png" },

        { id: 2, name: "11mm Implant Instrument Kit (Sterile)", price: "$980.00", code: "CD-DB-1111-SA", img: "https://demos.pixinvent.com/vuexy-nextjs-admin-template/demo-1/images/pages/google-home.png" },
        { id: 3, name: "13mm Implant Instrument Kit (Sterile)", price: "$980.00", code: "CD-DB-1313-SA", img: "https://demos.pixinvent.com/vuexy-nextjs-admin-template/demo-1/images/pages/google-home.png" },

        { id: 2, name: "11mm Implant Instrument Kit (Sterile)", price: "$980.00", code: "CD-DB-1111-SA", img: "https://demos.pixinvent.com/vuexy-nextjs-admin-template/demo-1/images/pages/google-home.png" },
        { id: 3, name: "13mm Implant Instrument Kit (Sterile)", price: "$980.00", code: "CD-DB-1313-SA", img: "https://demos.pixinvent.com/vuexy-nextjs-admin-template/demo-1/images/pages/google-home.png" }
    ];

    return (
        <>
            <Head>
                <title>Products - {themeConfig.templateName}</title>

                <meta
                    name="productsPage"
                    content={`Product Listing - ${themeConfig.templateName}`}
                />
            </Head>
            <Typography sx={{ mb: 5 }}>
                Products | View product catalog
            </Typography>
            <TextField
                placeholder="Search by Part # or Description"
                variant="outlined"
                InputProps={{
                    endAdornment: (
                        <InputAdornment position="end">
                            <IconButton color='inherit'>
                                <Icon icon="mdi:search"></Icon>
                            </IconButton>
                        </InputAdornment>
                    ),
                }}
                sx={{ backgroundColor: 'primary' }}
            />

            <Box sx={{ flexGrow: 1, padding: 2 }}>
                <Grid container spacing={2}>
                    {/* Left Section - Category List */}
                    <Grid item xs={12} sm={3} md={3} lg={3}>
                        <Card>
                            <CardContent>

                                <List component="nav" aria-label="main mailbox">
                                    <ListItem disablePadding>
                                        <ListItemButton onClick={handleClick} sx={{ backgroundColor: '#E6E6E6' }}>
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
                                                    <ListItemButton sx={{ pl: 4 }}>
                                                        -  <ListItemText primary={item} />
                                                    </ListItemButton>
                                                </ListItem>
                                            ))}
                                        </List>
                                    </Collapse>
                                </List>
                            </CardContent>

                        </Card>
                    </Grid>

                    {/* Right Section - Product List */}
                    <Grid item xs={12} sm={9} md={9} lg={9}>
                        <Grid container spacing={2}>
                            {products.map((product) => (
                                <Grid item xs={12} sm={4} key={product.id}>
                                    <Card
                                        sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'space-between',
                                            height: '100%',
                                            borderRadius: 3,
                                            boxShadow: 3,
                                        }}
                                    >
                                        <CardContent sx={{ textAlign: 'center' }}>
                                            <Box display="flex" justifyContent="center" mb={2}>
                                                <img
                                                    src={product.img}
                                                    alt={product.name}
                                                    style={{ maxHeight: 160, objectFit: 'contain' }}
                                                />
                                            </Box>
                                            <Box sx={{ textAlign: 'left' }}>
                                                <Typography variant="h6" fontWeight="bold" mb={3}>
                                                    {product.price}
                                                </Typography>
                                                <Typography variant="body1" mb={0.5}>
                                                    {product.name}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {product.code}
                                                </Typography>
                                            </Box>
                                        </CardContent>

                                        <CardActions sx={{ px: 2, pb: 2, pt: 0, }}>
                                            <Button variant="contained" fullWidth sx={{ backgroundColor: '#062D4E', '&:hover': { backgroundColor: '#031a2e' }, fontSize: '10px' }}>+ TO SALES ORDER</Button>
                                            <Button variant="contained" fullWidth sx={{ backgroundColor: '#E7E9EC', color: '#000', '&:hover': { backgroundColor: '#d5d8db' }, fontSize: '10px' }}>+ TO INVENTORY ORDER</Button>
                                        </CardActions>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    </Grid>
                </Grid>
            </Box>
        </>
    )
}

export default index
