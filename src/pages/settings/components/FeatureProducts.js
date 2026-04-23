// ** React Imports
import { useEffect, useState } from 'react'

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
    ListItemText,
    Grid,
    Checkbox,
    Button,
    Tooltip,
    CircularProgress
} from '@mui/material'
import Icon from 'src/@core/components/icon'
import { featuredProducts } from 'src/hooks/settings/featuredProducts'
import { useSpinner } from 'src/context/SpinnerContext'
import { useSyncCrons } from 'src/hooks/settings/syncCrons'

const FeatureProducts = () => {
    const products = featuredProducts()
    const { setLoading } = useSpinner()
    const crons = useSyncCrons()

    const productsData = products.featuredProducts
    const activeProducts = productsData?.active_featured_Products

    const [expandedMenu, setExpandedMenu] = useState(null)
    const [selectedItems, setSelectedItems] = useState([])
    const isLoading = products.loading || crons.loading;
    const getFullPath = (item, parent = null) => {
        return parent ? `${parent} > ${item}` : `${item} > ${item}`
    }

    // useEffect(() => {
    //     setLoading(products.loading || crons.loading);
    // }, [products.loading, crons.loading, setLoading]);

    useEffect(() => {
        products.fetchFeaturedProducts()
    }, [])

    useEffect(() => {
        crons.fetchSyncCrons()
    }, [])

    useEffect(() => {
        if (activeProducts) {
            const active = activeProducts.flatMap(item => {
                if (item.submenu) {
                    return item.submenu
                        .split(',')
                        .map(sub => `${item.menu} > ${sub.trim()}`)
                } else {
                    return [`${item.menu} > ${item.menu}`]
                }
            })
            setSelectedItems(active)
        }
    }, [activeProducts])


    const handleMenuToggle = (menuItem) => {
        setExpandedMenu(prev => (prev === menuItem ? null : menuItem))
    }

    const handleToggle = async (item, parent = null) => {
        const fullPath = getFullPath(item, parent)
        const isChecked = !selectedItems.includes(fullPath)

        setSelectedItems(prev =>
            isChecked ? [...prev, fullPath] : prev.filter(i => i !== fullPath)
        )

        const payload = new URLSearchParams()
        payload.append('product_category', parent || item)
        payload.append('product_name', item.split(' > ').pop())
        payload.append('is_active', isChecked ? 1 : 0)

        const payloadObj = Object.fromEntries(payload.entries())

        const res = await products.saveFeaturedProducts(payloadObj)
        if (res.messageCode === 200 && res.messageType === 'success') {
            products.fetchFeaturedProducts()
        }
    }

    const renderItems = (items, parent = '') => {
        return items.map((item) => {
            const fullPath = getFullPath(item.name, parent)

            return (
                <Box key={fullPath} sx={{ pl: 4 }}>
                    <ListItem disablePadding>
                        <Checkbox
                            checked={selectedItems.includes(fullPath)}
                            onChange={() => handleToggle(item.name, parent)}
                        />
                        <ListItemButton>
                            <ListItemText primary={item.name} />
                        </ListItemButton>
                    </ListItem>
                </Box>
            )
        })
    }
    const [openTooltip, setOpenTooltip] = useState(false);
    const handleSyncProducts = async () => {
        // const res = await products.syncProductTree()

        const userData = JSON.parse(localStorage.getItem('userData'))

        const useremail = userData?.useremail;
        const userFullName = userData?.userFullName;

        crons.triggerSyncCrons(3, useremail, userFullName)
    }

    const syncProductTreeStatus = crons?.syncCrons[2]?.buttonStatus === 1

    return (
        <div>
            <Card>
                <CardContent>
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2}
                        className="general-title"
                    >
                        <Typography className="text-orange" variant="h4" sx={{ pb: 2, color: '#FDB615' }}>
                            Featured Products
                        </Typography>
                        {syncProductTreeStatus ? (
                            // <Tooltip title="Product Tree sync is currently in progress. Please wait until the process is complete." arrow>
                            //     <span>
                            //         <Button
                            //             variant="outlined"
                            //             disabled
                            //             sx={{ cursor: 'default', padding: '6px 16px !important' }}
                            //         >
                            //             In Progress
                            //         </Button>
                            //     </span>
                            // </Tooltip>

                            <Tooltip
                                title="Product Tree sync is currently in progress. Please wait until the process is complete."
                                arrow
                                open={openTooltip}
                                enterTouchDelay={0}
                                onOpen={() => setOpenTooltip(true)}
                                onClose={() => setOpenTooltip(false)}
                                disableHoverListener={false}
                                disableFocusListener
                                disableTouchListener={false}
                            >
                                <span>
                                    <Button
                                        variant="outlined"
                                        disabled
                                        sx={{ cursor: 'default', padding: '6px 16px !important' }}
                                        onClick={() => setOpenTooltip(prev => !prev)}
                                    >
                                        In Progress
                                    </Button>
                                </span>
                            </Tooltip>
                        ) : (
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
                                onClick={handleSyncProducts}
                            >
                                Sync Product Tree
                            </Button>
                        )}
                    </Box>

                    <Box>
                        {isLoading ? (
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    minHeight: 250
                                }}
                            >
                                <CircularProgress
                                    size={40}
                                    thickness={4}
                                    sx={{ color: '#fdb615' }}
                                />
                            </Box>
                        ) : (
                            <Grid container spacing={4}>
                                {/* Sidebar Tree */}
                                <Grid className="sidebar-shop-list" item xs={12} sm={12} md={4} lg={4}>
                                    <List component="nav" aria-label="main mailbox">
                                        {productsData?.product_tree?.map((product) => {
                                            const hasChildren = product.items && product.items.length > 0
                                            const menuKey = product.menu_item

                                            return (
                                                <Box key={menuKey}>
                                                    <ListItem disablePadding>
                                                        {hasChildren ? (
                                                            <ListItemButton
                                                                onClick={() => handleMenuToggle(menuKey)}
                                                                sx={{ backgroundColor: 'rgba(115, 103, 240, 0.08)' }}
                                                            >
                                                                <ListItemText primary={menuKey.toUpperCase()} />
                                                                <Icon icon={expandedMenu === menuKey ? 'tabler:chevron-up' : 'tabler:chevron-down'} />
                                                            </ListItemButton>
                                                        ) : (
                                                            <>
                                                                <Checkbox
                                                                    checked={
                                                                        selectedItems.includes(getFullPath(menuKey)) ||
                                                                        selectedItems.includes(`${menuKey} > ${menuKey}`)
                                                                    }
                                                                    onChange={() => handleToggle(menuKey)}
                                                                />
                                                                <ListItemButton>
                                                                    <ListItemText primary={menuKey.toUpperCase()} />
                                                                </ListItemButton>
                                                            </>
                                                        )}
                                                    </ListItem>

                                                    {hasChildren && (
                                                        <Collapse in={expandedMenu === menuKey} timeout="auto" unmountOnExit>
                                                            <List component="div" disablePadding>
                                                                {renderItems(product?.items, menuKey)}x
                                                            </List>
                                                        </Collapse>
                                                    )}
                                                </Box>
                                            )
                                        })}
                                    </List>
                                </Grid>

                                {/* Right Side: Selected Products */}
                                <Grid className="content-detached" item xs={12} sm={12} md={8} lg={8}>
                                    {selectedItems?.length > 0 && (
                                        <>
                                            <Typography
                                                className="text-orange"
                                                variant="h5"
                                                sx={{ pb: 2, color: '#FDB615' }}
                                            >
                                                Selected Featured Products
                                            </Typography>

                                            <Box>
                                                {Object.entries(
                                                    selectedItems.reduce((acc, item) => {
                                                        const parts = item.split(' > ')
                                                        const category = parts[0]
                                                        const name = parts[1] || parts[0]

                                                        if (!acc[category]) acc[category] = new Set()
                                                        acc[category].add(name)

                                                        return acc
                                                    }, {})
                                                ).map(([category, items]) => (
                                                    <Typography key={category} sx={{ mt: 1, fontSize: '14px' }}>
                                                        <strong>{category}</strong>
                                                        {items.size > 0 && ` > ${Array.from(items).join(', ')}`}
                                                    </Typography>
                                                ))}

                                            </Box>
                                        </>
                                    )}
                                </Grid>
                            </Grid>
                        )}
                    </Box>
                </CardContent>
            </Card>
        </div >
    )
}

export default FeatureProducts

