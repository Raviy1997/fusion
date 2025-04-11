import React from 'react'

import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import { IconButton } from '@mui/material';
import { Icon } from '@iconify/react'


const index = () => {
    return (
        <div>

            <Grid container spacing={6}>
                <Grid item xs={6} sm={4} md={3}>
                    <Card sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2, boxShadow: 3 }}>
                        <IconButton sx={{ color: '#f7a847', fontSize: 50 }}>
                            <Icon icon="mdi:folder-outline" />
                        </IconButton>
                        <CardContent sx={{ textAlign: 'center', width: '100%' }}>
                            <Typography variant="div" sx={{ fontSize: 15 }} >
                                Certificates
                            </Typography>
                            <Divider sx={{ my: 5, width: '90%', mx: 'auto' }} />
                            <Button
                                variant="contained"
                                sx={{ backgroundColor: '#f7a847' }}
                            >
                                View
                            </Button>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={6} sm={4} md={3}>
                    <Card sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2, boxShadow: 3 }}>
                        <IconButton sx={{ color: '#f7a847', fontSize: 50 }}>
                            <Icon icon="mdi:folder-outline" />
                        </IconButton>
                        <CardContent sx={{ textAlign: 'center', width: '100%' }}>
                            <Typography variant="div" sx={{ fontSize: 15 }} >
                                Control Sheets
                            </Typography>
                            <Divider sx={{ my: 5, width: '90%', mx: 'auto' }} />
                            <Button
                                variant="contained"
                                sx={{ backgroundColor: '#f7a847' }}
                            >
                                View
                            </Button>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={6} sm={4} md={3}>
                    <Card sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2, boxShadow: 3 }}>
                        <IconButton sx={{ color: '#f7a847', fontSize: 50 }}>
                            <Icon icon="mdi:folder-outline" />
                        </IconButton>
                        <CardContent sx={{ textAlign: 'center', width: '100%' }}>
                            <Typography variant="div" sx={{ fontSize: 15 }} >
                                Form
                            </Typography>
                            <Divider sx={{ my: 5, width: '90%', mx: 'auto' }} />
                            <Button
                                variant="contained"
                                sx={{ backgroundColor: '#f7a847' }}
                            >
                                View
                            </Button>
                        </CardContent>
                    </Card>
                </Grid >
                <Grid item xs={6} sm={4} md={3}>
                    <Card sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2, boxShadow: 3 }}>
                        <IconButton sx={{ color: '#f7a847', fontSize: 50 }}>
                            <Icon icon="mdi:folder-outline" />
                        </IconButton>
                        <CardContent sx={{ textAlign: 'center', width: '100%' }}>
                            <Typography variant="div" sx={{ fontSize: 15 }} >
                                Other
                            </Typography>
                            <Divider sx={{ my: 5, width: '90%', mx: 'auto' }} />
                            <Button
                                variant="contained"
                                sx={{ backgroundColor: '#f7a847' }}
                            >
                                View
                            </Button>
                        </CardContent>
                    </Card>
                </Grid >
                <Grid item xs={6} sm={4} md={3}>
                    <Card sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2, boxShadow: 3 }}>
                        <IconButton sx={{ color: '#f7a847', fontSize: 50 }}>
                            <Icon icon="mdi:folder-outline" />
                        </IconButton>
                        <CardContent sx={{ textAlign: 'center', width: '100%' }}>
                            <Typography variant="div" sx={{ fontSize: 15 }} >
                                Price Lists
                            </Typography>
                            <Divider sx={{ my: 5, width: '90%', mx: 'auto' }} />
                            <Button
                                variant="contained"
                                sx={{ backgroundColor: '#f7a847' }}
                            >
                                View
                            </Button>
                        </CardContent>
                    </Card>
                </Grid >
                <Grid item xs={6} sm={4} md={3}>
                    <Card sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2, boxShadow: 3 }}>
                        <IconButton sx={{ color: '#f7a847', fontSize: 50 }}>
                            <Icon icon="mdi:folder-outline" />
                        </IconButton>
                        <CardContent sx={{ textAlign: 'center', width: '100%' }}>
                            <Typography variant="div" sx={{ fontSize: 15 }} >
                                Training
                            </Typography>
                            <Divider sx={{ my: 5, width: '90%', mx: 'auto' }} />
                            <Button
                                variant="contained"
                                sx={{ backgroundColor: '#f7a847' }}
                            >
                                View
                            </Button>
                        </CardContent>
                    </Card>
                </Grid >
            </Grid >

        </div >
    )
}

export default index
