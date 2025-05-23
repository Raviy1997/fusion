// ** React Imports
import { useEffect, useRef, useState } from 'react'

// ** MUI Imports
import { styled } from '@mui/material/styles'
import {
  Box,
  Switch,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  Typography,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Menu,
  InputAdornment
} from '@mui/material'
import { Icon } from '@iconify/react'


const myDoctor = () => {


  return (
    <div>
      <Box className="general-header-title">
        <Typography className="content-header-title" variant='h2' sx={{ pb: 3 }}>
          My Doctors <small>View Doctors Here</small>
        </Typography>
      </Box>

      <Grid container spacing={10}>
        <Grid item xs={12} sm={5} lg={4} >
          <Card sx={{ flex: 1, padding: 2, overflow: 'visible' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <Typography variant='h4' sx={{ pb: 1 }}>
                  Search by Name or Location:
                </Typography>
              </Box>
              <Box className="fus-search-sec" sx={{ position: 'relative' }}>
                <TextField
                  fullWidth
                  className="fus-search-field"
                  placeholder="Search by Part # or Description"
                  variant="outlined"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton color="inherit">
                          <Icon icon="mdi:search" />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'end', gap: '6px', justifyContent: 'space-between', my: 5 }}>
                <Typography variant='div' sx={{ display: 'block', fontSize: 18 }}>Metric:</Typography>
                <Switch className='cus_switch' sx={{ position: 'relative', top: 1 }} />
                <Typography variant='div' sx={{ display: 'block', fontSize: 18, opacity: 0.4 }}>YoY / MoM</Typography>
              </Box>

              <Box className="doctorsList">
                <Box className="userInfo" sx={{ my: 5 }}>
                  <Box sx={{ mx: 'auto', textAlign: 'center', mb: 2 }}><img width={40} height={40} src='/images/pages/user.jpg' />
                    <Typography variant='body' sx={{ mt: 1, pb: 1, display: 'block', fontWeight: '700', fontSize: 14 }}>Fusion</Typography>
                  </Box>
                  <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 18.48 }}>AARON BEAN</Typography>
                  <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>Aaron S Bean Dpm</Typography>
                  <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>1067.34 miles</Typography>
                  <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 14, color: '#28C76F', fontWeight: '700' }}>$12,410.00 (552%)</Typography>
                </Box>

                <Box className="userInfo" sx={{ my: 5 }}>
                  <Box sx={{ mx: 'auto', textAlign: 'center', mb: 2 }}><img width={40} height={40} src='/images/pages/user.jpg' />
                    <Typography variant='body' sx={{ mt: 1, pb: 1, display: 'block', fontWeight: '700', fontSize: 14 }}>Fusion</Typography>
                  </Box>
                  <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 18.48 }}>AARON BEAN</Typography>
                  <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>Aaron S Bean Dpm</Typography>
                  <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>1067.34 miles</Typography>
                  <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 14, color: '#28C76F', fontWeight: '700' }}>$12,410.00 (552%)</Typography>
                </Box>
                <Box className="userInfo" sx={{ my: 5 }}>
                  <Box sx={{ mx: 'auto', textAlign: 'center', mb: 2 }}><img width={40} height={40} src='/images/pages/user.jpg' />
                    <Typography variant='body' sx={{ mt: 1, pb: 1, display: 'block', fontWeight: '700', fontSize: 14 }}>Fusion</Typography>
                  </Box>
                  <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 18.48 }}>AARON BEAN</Typography>
                  <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>Aaron S Bean Dpm</Typography>
                  <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>1067.34 miles</Typography>
                  <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 14, color: '#28C76F', fontWeight: '700' }}>$12,410.00 (552%)</Typography>
                </Box>
                <Box className="userInfo" sx={{ my: 5 }}>
                  <Box sx={{ mx: 'auto', textAlign: 'center', mb: 2 }}><img width={40} height={40} src='/images/pages/user.jpg' />
                    <Typography variant='body' sx={{ mt: 1, pb: 1, display: 'block', fontWeight: '700', fontSize: 14 }}>Fusion</Typography>
                  </Box>
                  <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 18.48 }}>AARON BEAN</Typography>
                  <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>Aaron S Bean Dpm</Typography>
                  <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>1067.34 miles</Typography>
                  <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 14, color: '#28C76F', fontWeight: '700' }}>$12,410.00 (552%)</Typography>
                </Box>
                <Box className="userInfo" sx={{ my: 5 }}>
                  <Box sx={{ mx: 'auto', textAlign: 'center', mb: 2 }}><img width={40} height={40} src='/images/pages/user.jpg' />
                    <Typography variant='body' sx={{ mt: 1, pb: 1, display: 'block', fontWeight: '700', fontSize: 14 }}>Fusion</Typography>
                  </Box>
                  <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 18.48 }}>AARON BEAN</Typography>
                  <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>Aaron S Bean Dpm</Typography>
                  <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>1067.34 miles</Typography>
                  <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 14, color: '#28C76F', fontWeight: '700' }}>$12,410.00 (552%)</Typography>
                </Box>
                <Box className="userInfo" sx={{ my: 5 }}>
                  <Box sx={{ mx: 'auto', textAlign: 'center', mb: 2 }}><img width={40} height={40} src='/images/pages/user.jpg' />
                    <Typography variant='body' sx={{ mt: 1, pb: 1, display: 'block', fontWeight: '700', fontSize: 14 }}>Fusion</Typography>
                  </Box>
                  <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 18.48 }}>AARON BEAN</Typography>
                  <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>Aaron S Bean Dpm</Typography>
                  <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>1067.34 miles</Typography>
                  <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 14, color: '#28C76F', fontWeight: '700' }}>$12,410.00 (552%)</Typography>
                </Box>
                <Box className="userInfo" sx={{ my: 5 }}>
                  <Box sx={{ mx: 'auto', textAlign: 'center', mb: 2 }}><img width={40} height={40} src='/images/pages/user.jpg' />
                    <Typography variant='body' sx={{ mt: 1, pb: 1, display: 'block', fontWeight: '700', fontSize: 14 }}>Fusion</Typography>
                  </Box>
                  <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 18.48 }}>AARON BEAN</Typography>
                  <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>Aaron S Bean Dpm</Typography>
                  <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>1067.34 miles</Typography>
                  <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 14, color: '#28C76F', fontWeight: '700' }}>$12,410.00 (552%)</Typography>
                </Box>

              </Box>

            </CardContent>
          </Card>

        </Grid>
        <Grid item xs={12} sm={7} lg={8}>
          Google map
        </Grid>
      </Grid>
    </div>
  )
}

export default myDoctor