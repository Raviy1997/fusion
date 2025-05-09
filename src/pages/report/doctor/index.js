import React, { useEffect, useState } from 'react'
import { Box, Button, Card, Dialog,
    DialogTitle,
    Grid,
    DialogContent,
    DialogActions,IconButton,InputAdornment,Switch, Typography,Divider,Tooltip ,TextareaAutosize,FormControlLabel, FormGroup, Checkbox} from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'

const CustomCloseButton = styled(IconButton)(({ theme }) => ({
    top: 0,
    right: 0,
    color: 'grey.500',
    position: 'absolute',
    boxShadow: theme.shadows[2],
    transform: 'translate(10px, -10px)',
    borderRadius: theme.shape.borderRadius,
    backgroundColor: '#FFF',
    transition: 'transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out',
    '&:hover': {
        transform: 'translate(7px, -5px)',
        backgroundColor: '#FFF'
    }
}))



const requestInventoryConfirmation = () => {
    return (
        <div>

            <Box className="general-header-title" >
                <Typography className="content-header-title" variant='h2' sx={{ pt: 2 }}>
                Doctor Trends <small>Monthly Sales Trends - Last updated 05/07/2025 at 11:26AM  </small>
                </Typography>
            </Box>
            <Card sx={{ padding:5,minHeight:120, mb:5}}>
                    <Box className="requestInvenAction" display="flex" flexDirection="column" >
                                                  <Grid container spacing={5}>
                                                  <Grid className="leftSide" item xs={12} sm={12} md={4} lg={4}> 
                                                  <Typography variant='h4' sx={{ fontSize: '18.48px'}}>My Top Physicians</Typography>
                                                  </Grid> 
                                                  <Grid className="rightSide" item xs={12} sm={12} md={8} lg={8}>
                                                 
                                                  </Grid> 
                                                  </Grid> 

                                                   </Box> 
                    </Card>

                    <Card sx={{ padding:5,minHeight:120, mb:5}}>
                    <Box className="requestInvenAction" display="flex" flexDirection="column" >
                                                  <Grid container spacing={5}>
                                                  <Grid className="leftSide" item xs={12} sm={12} md={4} lg={4}> 
                                                  <Typography variant='h4' sx={{ fontSize: '18.48px'}}>Sales Trend Graph</Typography>
                                                  </Grid> 
                                                  <Grid className="rightSide" item xs={12} sm={12} md={8} lg={8} sx={{display:'flex',flexWrap:'wrap', flexDirection:'row',justifyContent:'end',gap:4}}>
                                                 <Box>
                                                  <CustomTextField
                                                  label="Doctors"
                                                  fullWidth
                                                  /> 
                                                  </Box>
                                                  <Box>
                                                  <CustomTextField
                                                  label="Date Range"
                                                  fullWidth
                                                  /> 
                                                  </Box>
                                                  <Box sx={{mt:5}}>
                                                  <Button variant="contained" sx={{px:'7px',py:'22px',minWidth:'120px !important'}}>Apply</Button>
                                                  </Box>
                                                  </Grid> 

                                                  <Grid className="leftSide" item xs={12} sm={12} md={12} lg={12}> 
                                                  <Typography variant='h2'>Graph</Typography>
                                                  </Grid>    
                                                  </Grid> 

                                                   </Box> 
                    </Card>

                    <Card sx={{ padding:5,minHeight:120, mb:5}}>
                    <Box className="requestInvenAction" display="flex" flexDirection="column" >
                                                  <Grid container spacing={5}>
                                                  <Grid className="leftSide" item xs={12} sm={12} md={4} lg={4}> 
                                                  <Typography variant='h4' sx={{ fontSize: '18.48px'}}>Products Used By Physician</Typography>
                                                  </Grid> 
                                                  <Grid className="rightSide" item xs={12} sm={12} md={8} lg={8} sx={{display:'flex',flexWrap:'wrap', flexDirection:'row',justifyContent:'end',gap:4}}>
                                                 <Box>
                                                  <CustomTextField
                                                  label="Doctors"
                                                  fullWidth
                                                  /> 
                                                  </Box>
                                                  <Box>
                                                  <CustomTextField
                                                  label="Date Range"
                                                  fullWidth
                                                  /> 
                                                  </Box>
                                                  <Box sx={{mt:5}}>
                                                  <Button variant="contained" sx={{px:'7px',py:'22px',minWidth:'120px !important'}}>Apply</Button>
                                                  </Box>
                                                  </Grid> 
                                                  <Grid className="leftSide" item xs={12} sm={12} md={12} lg={12}> 
                                                  <Typography variant='h2'>PieChart</Typography>
                                                  </Grid>
                                                  </Grid> 

                                                   </Box> 
                    </Card>
        </div>
    )
}

export default requestInventoryConfirmation
