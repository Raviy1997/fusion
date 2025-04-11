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
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 3 }}>
                    Products  <small>View product catalog</small>
                </Typography>
            </Box>

            <Box className="fus-search-sec" sx={{ pb: 6 }}>
                <TextField
                    className="fus-search-field"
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
                />
            </Box>

            <Box className="product-grid-sec" sx={{ flexGrow: 1, padding: 2 }}>
                <Grid container spacing={7} >
                    {/* Left Section - Category List */}
                    <Grid item xs={12} sm={12} md={12} lg={12}>
                        <Card className="sidebar-left" sx={{ mb: 5 }} >
                            <CardContent>
                                <List className="product-sidebar sidebar-shop-list" component="nav" aria-label="main mailbox">
                                    <ListItem disablePadding>
                                        <ListItemButton onClick={handleClick} sx={{ backgroundColor: '#f6f6f6' }}>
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
                                                        <ListItemText primary={item} />
                                                    </ListItemButton>
                                                </ListItem>
                                            ))}
                                        </List>
                                    </Collapse>
                                </List>
                            </CardContent>

                        </Card>
                        {/* Right Section - Product List */}
                        < Grid container className="product-grid-block" spacing={7}>
                            {products.map((product) => (
                                <Grid className="product-item" item key={product.id}>
                                    <Card
                                        sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'space-between',
                                            height: '100%',
                                        }}
                                    >
                                        <CardContent sx={{ textAlign: 'center' }}>
                                            <Box display="flex" justifyContent="center" mb={2}>
                                                <img
                                                    src={product.img}
                                                    alt={product.name}
                                                    style={{ maxHeight: 180, objectFit: 'contain' }}
                                                />
                                            </Box>
                                            <Box sx={{ textAlign: 'left' }}>
                                                <Typography className="fus-product-price" variant="div" sx={{ fontWeight: '700', fontSize: 14 }}>
                                                    {product.price}
                                                </Typography>
                                                <Typography className="fus-product-title" variant="body1" sx={{ mt: 3, fontWeight: '600', fontSize: 16 }}>
                                                    {product.name}
                                                </Typography>
                                                <Typography className="fus-product-code" variant="div" sx={{ fontWeight: '400', fontSize: 12 }}>
                                                    {product.code}
                                                </Typography>
                                            </Box>
                                        </CardContent>
                                        <CardActions className="poduct-action" sx={{ px: 2, pb: 2, pt: 0, }}>
                                            <Button className="primary-btn" fullWidth sx={{ backgroundColor: '#fdb615', color: '#fff', fontSize: '10px' }}>+ TO SALES ORDER</Button>
                                            <Button className="secondary-btn" fullWidth sx={{ backgroundColor: '#F6F6F6', color: '#000', fontSize: '10px' }}>+ TO INVENTORY ORDER</Button>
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
