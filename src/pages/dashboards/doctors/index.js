import { Icon } from '@iconify/react'
import {
    Box, Button, Card, CardContent, IconButton, Menu, MenuItem, Typography,
    ListItemIcon, Switch, Grid,
    ListItemText,
    Chip
} from '@mui/material';
import CustomTextField from 'src/@core/components/mui/text-field';
import { DataGrid } from '@mui/x-data-grid';
import Paper from '@mui/material/Paper';

const columns = [
    { field: 'id', headerName: 'ID', minWidth: 70 },
    { field: 'doctorName', headerName: 'Doctor', minWidth: 130 },
    { field: 'date', headerName: 'June 8th - July 8th, 2024', minWidth: 130 },
    { field: 'date1', headerName: 'June 8th - July 8th, 2024', minWidth: 130 },

    {
        field: 'change',
        headerName: 'Change',
        sortable: false,
        color: '##EA5455',
        minWidth: 160,
    },
    {
        field: 'change1',
        headerName: 'Change',
        sortable: false,
        color: '##EA5455',
        minWidth: 160,
    },
];

const rows = [
    { id: 1, doctorName: 'Snow', date: '$20,235', date1: '50', change: '-$20,235', change1: -100 },
    { id: 2, doctorName: 'Snow', date: '$20,235', date1: '50', change: '-$20,235', change1: -100 },
    { id: 3, doctorName: 'Snow', date: '$20,235', date1: '50', change: '-$20,235', change1: -100 },
    { id: 4, doctorName: 'Snow', date: '$20,235', date1: '50', change: '-$20,235', change1: -100 },
    { id: 5, doctorName: 'Snow', date: '$20,235', date1: '50', change: '-$20,235', change1: -100 },
    { id: 6, doctorName: 'Snow', date: '$20,235', date1: '50', change: '-$20,235', change1: -100 },
    { id: 7, doctorName: 'Snow', date: '$20,235', date1: '50', change: '-$20,235', change1: -100 },
    { id: 8, doctorName: 'Snow', date: '$20,235', date1: '50', change: '-$20,235', change1: -100 },
    { id: 9, doctorName: 'Snow', date: '$20,235', date1: '50', change: '-$20,235', change1: -100 },



];

const paginationModel = { page: 0, pageSize: 5 };

const index = () => {
    return (
        <>
            <Grid container spacing={1} className="general-header-title">
                <Grid item xs={12} sm={9} >
                    <Box className="general-header-title">
                        <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                            Dashboards <small>Last updated 0/04/2025 at 11:52AM</small>
                            <IconButton sx={{ mt: -1 }}> <Icon icon='mdi:reload' width={20} height={20} /></IconButton>
                        </Typography>
                    </Box>
                </Grid>
                <Grid item xs={12} sm={3} sx={{ display: 'flex', justifyContent: 'flex-end;' }}>
                    <Box>
                        <Typography variant='div' sx={{ fontWeight: 700, fontSize: 16 }}> % </Typography>
                        <Switch defaultChecked />
                        <Typography variant='div' sx={{ fontWeight: 700, fontSize: 16 }}> $ </Typography>
                    </Box>
                </Grid>
            </Grid>
            <Card sx={{ padding: 0, width: 'auto', mb: 7 }}>
                <CardContent>
                    <Box sx={{ mb: 4 }}>
                        <Typography variant='h4' sx={{ fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> Doctor Sales Trends</Typography>
                    </Box>
                    <Grid container spacing={1}>
                        <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 4 }}>
                            <IconButton className='badge-light-primary'>
                                <Icon icon='mdi:trending-up' width={30} height={30} />
                            </IconButton>
                            <Box className="icon-content">
                                <Typography variant='div' sx={{ fontSize: 18, fontWeight: 700, letterSpacing: 0.5, display: 'block', lineHeight: 1.1, color: '#013047' }}> 4,104 </Typography>
                                <Typography variant='body' sx={{ fontSize: 16 }}> Sales Order </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 4 }}>
                            <IconButton className='badge-light-yellow'>
                                <Icon icon='mdi:currency-usd' width={30} height={30} />
                            </IconButton>
                            <Box className="icon-content">
                                <Typography variant='div' sx={{ fontSize: 18, fontWeight: 700, letterSpacing: 0.5, display: 'block', lineHeight: 1.1, color: '#FDB615' }}>  $13,153,353.58 </Typography>
                                <Typography variant='body' sx={{ fontSize: 16 }}> Sales </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 4 }}>
                            <IconButton className='badge-light-danger'>
                                <Icon icon='mdi:checkbox-multiple-blank-outline' width={30} height={30} />
                            </IconButton>
                            <Box className="icon-content">
                                <Typography variant='div' sx={{ fontSize: 18, fontWeight: 700, letterSpacing: 0.5, display: 'block', lineHeight: 1.1, color: '#EA5455' }}> 39</Typography>
                                <Typography variant='body' sx={{ fontSize: 16 }}> Remaining Opportunity</Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 4 }}>
                            <IconButton className='badge-light-success'>
                                <Icon icon='mdi:checkbox-multiple-blank-outline' width={30} height={30} />
                            </IconButton>
                            <Box className="icon-content">
                                <Typography variant='div' sx={{ fontSize: 18, fontWeight: 700, letterSpacing: 0.5, display: 'block', lineHeight: 1.1, color: '#28C76F' }}> 205 </Typography>
                                <Typography variant='body' sx={{ fontSize: 16 }}> Tray Turns</Typography>
                            </Box>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
            <Card sx={{ padding: 0, width: 'auto', mb: 7 }}>
                <CardContent>
                    <Grid container spacing={0}>
                        <Grid item xs={12} sm={12} md={5} sx={{ display: 'flex', alignItems: 'center' }} >
                            <Box mb={2} >
                                <Typography variant='h4' sx={{ fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>Doctor Sales Trends</Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={12} md={7} sx={{ mx: -0, justifyContent: 'end', alignItems: 'anchor-center' }} className="dropdown-list">
                            <Grid container spacing={2} sx={{ justifyContent: 'end', alignItems: 'anchor-center' }}>
                                <Grid item xs={12} sm={4} md={4} lg={4}>
                                    <CustomTextField
                                        fullWidth
                                        label="Doctors"
                                        sx={{ mb: 2 }}
                                        name="Doctors"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={4} md={4} lg={4} >
                                    <Button sx={{ width: '100%', minWidth: '100%', mb: 2, mt: 5 }} className="left-btn" variant='contained'> Apply   </Button>
                                </Grid>
                            </Grid>
                        </Grid>
                        <Grid item xs={12} md={12} >
                            <Box className="trends-graph" sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5, mb: 4, mt: 7 }}>
                                <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>2024 YTD</small><span className='text-org'>$ 11,711</span></Typography>
                                <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>2025 YTD</small>$ $11,711</Typography>
                            </Box>
                            <Typography variant='div' sx={{ fontSize: 18 }}>Doctor Sales Trends Graph Bar</Typography>
                            <Box className="trends-graph" sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5, mb: 4, mt: 7 }}>
                                <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>2024 YTD</small> <span className='text-org'>$ 11,711</span> </Typography>
                                <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>2025 YTD</small>$ 11,711</Typography>
                            </Box>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
            <Card sx={{ padding: 0, width: 'auto', mb: 7 }}>
                <CardContent>
                    <Grid container spacing={0}>
                        <Grid item xs={12} sm={12} md={5} sx={{ display: 'flex', alignItems: 'center' }} >
                            <Box mb={2} >
                                <Typography variant='h4' sx={{ fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>My Top Doctors</Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} md={12} >
                            <Typography variant='div' sx={{ fontSize: 18 }}>Doctor graph bar</Typography>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
            <Grid container spacing={7} sx={{ mb: 7 }} className="doctor-trends">
                <Grid item xs={12} sm={6} md={6} sx={{}} >
                    <Card sx={{ padding: 0, width: 'auto' }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 4 }}>
                                <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> Doctors Trending Down YoY
                                    <Icon icon='mdi:trending-down' color={'#EA5455'} width={20} height={20} />
                                </Typography>
                                <CustomTextField
                                    sx={{ maxWidth: 90 }}
                                />
                            </Box>
                            <Box className='cus-tabel-data'>
                                <Paper sx={{ height: 400, width: '100%' }}>
                                    <DataGrid
                                        rows={rows}
                                        columns={columns}
                                        initialState={{ pagination: { paginationModel } }}
                                        pageSizeOptions={[5, 10]}
                                        checkboxSelection
                                        sx={{ border: 0 }}
                                    />
                                </Paper>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={6} sx={{}} >
                    <Card sx={{ padding: 0, width: 'auto' }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 4 }}>
                                <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> Doctors Trending Down YoY
                                    <Icon icon='mdi:trending-down' color={'#EA5455'} width={20} height={20} />
                                </Typography>
                                <CustomTextField
                                    sx={{ maxWidth: 90 }}
                                />
                            </Box>
                            <Box className='cus-tabel-data'>
                                <Paper sx={{ height: 400, width: '100%' }}>
                                    <DataGrid
                                        rows={rows}
                                        columns={columns}
                                        initialState={{ pagination: { paginationModel } }}
                                        pageSizeOptions={[5, 10]}
                                        checkboxSelection
                                        sx={{ border: 0 }}
                                    />
                                </Paper>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={6} sx={{}} >
                    <Card sx={{ padding: 0, width: 'auto' }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 4 }}>
                                <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> Doctors Trending Down YoY
                                    <Icon icon='mdi:trending-down' color={'#EA5455'} width={20} height={20} />
                                </Typography>
                                <CustomTextField
                                    sx={{ maxWidth: 90 }}
                                />
                            </Box>
                            <Box className='cus-tabel-data'>
                                <Paper sx={{ height: 400, width: '100%' }}>
                                    <DataGrid
                                        rows={rows}
                                        columns={columns}
                                        initialState={{ pagination: { paginationModel } }}
                                        pageSizeOptions={[5, 10]}
                                        checkboxSelection
                                        sx={{ border: 0 }}
                                    />
                                </Paper>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={6} sx={{}} >
                    <Card sx={{ padding: 0, width: 'auto' }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 4 }}>
                                <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> Doctors Trending Down YoY
                                    <Icon icon='mdi:trending-up' color={'#28C76F'} width={20} height={20} />
                                </Typography>
                                <CustomTextField
                                    sx={{ maxWidth: 90 }}
                                />
                            </Box>
                            <Box className='cus-tabel-data'>
                                <Paper sx={{ height: 400, width: '100%' }}>
                                    <DataGrid
                                        rows={rows}
                                        columns={columns}
                                        initialState={{ pagination: { paginationModel } }}
                                        pageSizeOptions={[5, 10]}
                                        checkboxSelection
                                        sx={{ border: 0 }}
                                    />
                                </Paper>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
            <Card sx={{ padding: 0, width: 'auto', mb: 7 }}>
                <CardContent>
                    <Grid container spacing={0}>
                        <Grid item xs={12} sm={12} md={5} sx={{ display: 'flex', alignItems: 'center' }} >
                            <Box mb={2} >
                                <Typography variant='h4' sx={{ fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>Doctor Product Usage</Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={12} md={7} sx={{ mx: -0, justifyContent: 'end', alignItems: 'anchor-center' }} className="dropdown-list">
                            <Grid container spacing={2} sx={{ justifyContent: 'end', alignItems: 'anchor-center' }}>
                                <Grid item xs={12} sm={4} md={4} lg={4}>
                                    <CustomTextField
                                        fullWidth
                                        label="Doctors"
                                        sx={{ mb: 2 }}
                                        name="Doctors"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={4} md={4} lg={4}>
                                    <CustomTextField
                                        fullWidth
                                        label="Days"
                                        sx={{ mb: 2 }}
                                        name="Days"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={4} md={4} lg={4} >
                                    <Button sx={{ width: '100%', minWidth: '100%', mb: 2, mt: 5 }} className="left-btn" variant='contained'>  Apply   </Button>
                                </Grid>
                            </Grid>
                        </Grid>
                        <Grid item xs={12} md={12} >
                            <Typography variant='div' sx={{ fontSize: 18 }}>Product graph bar</Typography>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        </>
    );
}

export default index