// ** React Imports
// ** React Imports
import { useCallback, useEffect, useRef, useState } from 'react'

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
  InputAdornment,
  Tab,
  RadioGroup,
  FormControlLabel,
  Radio
} from '@mui/material'
import { Icon } from '@iconify/react'
import {
  GoogleMap, useJsApiLoader, Marker, MarkerClusterer
} from '@react-google-maps/api'
import Head from 'next/head'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import { useMyDoctors } from 'src/hooks/myTeam/myDoctors'
import { useSpinner } from 'src/context/SpinnerContext'


const containerStyle = {
  width: '100%',
  height: '100%',
}

const center = {
  lat: -3.745,
  lng: -38.523,
}

const centerCoords = { lat: 39.8283, lng: -98.5795 }


const myDoctor = () => {
  const myDoctors = useMyDoctors()
  const { setLoading } = useSpinner()
  const mapARef = useRef(null)
  const mapBRef = useRef(null)

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_API_URL
  })


  useEffect(() => {
    myDoctors.fetchMyDoctors()
  }, [])

  useEffect(() => {
    setLoading(myDoctors.loading);
  }, [myDoctors.loading]);

  const doctorsArray = myDoctors?.myDoctors?.my_doctors || []

  const USDollar = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  });

  const formatCash = n => {
    if (n < 1e3) return n;
    if (n >= 1e3 && n < 1e6) return +(n / 1e3).toFixed(0) + "k";
    if (n >= 1e6 && n < 1e9) return +(n / 1e6).toFixed(2) + "m";
    if (n >= 1e9 && n < 1e12) return +(n / 1e9).toFixed(2) + "b";
    if (n >= 1e12) return +(n / 1e12).toFixed(2) + "t";
  };

  const generateClusterIcon = (total, color) => {
    const radius = 26;
    const fontSize = 14;
    const svg = `
      <svg width="${radius * 2}" height="${radius * 2}" xmlns="http://www.w3.org/2000/svg">
        <circle cx="${radius}" cy="${radius}" r="${radius}" fill="${color}" />
      </svg>`;
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  }

  const doctorDashboard = async (encrypted_npi, npi) => {
    localStorage.setItem('myDoctorNpi', npi)
    window.open(`/my-doctor/${encrypted_npi}/`, "_blank");
  };

  const initMap = (map, mydoctors) => {
    if (!window.google || !map || !Array.isArray(mydoctors)) return;

    const infoWindow = new window.google.maps.InfoWindow();

    const svgMarker = {
      path: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z",
      fillColor: "#fdb615",
      fillOpacity: 1,
      strokeColor: "#333",
      strokeWeight: 1,
      scale: 3,
      labelOrigin: new window.google.maps.Point(12, 10),
      anchor: new window.google.maps.Point(12, 24),
    };

    const markers = mydoctors.map((item) => {
      const { latitude: lat, longitude: lng, remaining_value, full_name, location, npi, encrypted_npi } = item;
      const label = {
        text: `$${formatCash(remaining_value)}`,
        color: "black",
        fontSize: "12px",
        fontWeight: "bold"
      };

      const marker = new window.google.maps.Marker({
        position: { lat, lng },
        icon: svgMarker,
        label,
        title: full_name,
        map,
      });

      marker.remainingOpportunity = remaining_value;

      // marker.addListener("click", () => {
      //   infoWindow.setContent(
      //     `<h4 style=cursor:pointer onClick="doctorDashboard(${encrypted_npi, npi});">${full_name}</h4>
      //      <p>${USDollar.format(remaining_value)}<br>${location}</p>`
      //   );
      //   infoWindow.open(map, marker);
      // });
      marker.addListener("click", () => {
        const div = document.createElement("div");
        div.innerHTML = `
          <h4 style=cursor:pointer id="info-window-click">${full_name}</h4>
          <p>${USDollar.format(remaining_value)} <br>${location}</p>
        `;
        infoWindow.setContent(div);
        infoWindow.open(map, marker);

        google.maps.event.addListenerOnce(infoWindow, 'domready', () => {
          document.getElementById('info-window-click')?.addEventListener('click', () => {
            localStorage.setItem('myDoctorNpi', npi);
            window.open(`/my-doctor/${encrypted_npi}/`, "_blank");
          });
        });
      });


      return marker;
    });

    const calculator = (markers) => {
      const total = markers.reduce((sum, m) => sum + (m.remainingOpportunity || 0), 0);
      const label = `$${formatCash(total)}`;
      const color = '#fdb615';

      return {
        text: label,
        index: 1,
        title: `${label} in this cluster`,
        url: generateClusterIcon(total, color),
      };
    };

    new MarkerClusterer(map, markers, {
      calculator,
    });
  };


  const initMapTrends = (map, mydoctors) => {
    if (!window.google || !map || !Array.isArray(mydoctors)) return;

    const infoWindow = new window.google.maps.InfoWindow();

    const markers = mydoctors.map(item => {
      const {
        latitude: lat,
        longitude: lng,
        change: total_sales_change,
        full_name,
        location,
        npi,
        trend_type,
        percent,
        encrypted_npi
      } = item;

      const color = trend_type === 'up' ? '#28C76F' : '#EA5455';
      const label = trend_type === 'up' ? { text: `$${formatCash(total_sales_change)}`, color: "dark" } : { text: `$${formatCash(total_sales_change)}`, color: "white" };

      const marker = new window.google.maps.Marker({
        position: { lat, lng },
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 20,
          fillColor: color,
          fillOpacity: 1,
          strokeWeight: 0,
          strokeColor: '#333',
        },
        // label: {
        //   text: `$${formatCash(total_sales_change)}`,
        //   color: labelColor,
        //   fontWeight: 'bold'
        // },
        label: label,
        title: full_name,
        map,
      });

      marker.salesTrends = total_sales_change;

      // marker.addListener("click", () => {
      //   infoWindow.setContent(
      //     `<h4 class="cursor-pointer" onClick="doctorDashboard(${encrypted_npi, npi});">${full_name}</h4>
      //      <p>${USDollar.format(total_sales_change)} (${percent}%)<br>${location}</p>`
      //   );
      //   infoWindow.open(map, marker);
      // });

      marker.addListener("click", () => {
        const div = document.createElement("div");
        div.innerHTML = `
          <h4 style=cursor:pointer id="info-window-click">${full_name}</h4>
          <p>${USDollar.format(total_sales_change)} (${percent}%)<br>${location}</p>
        `;
        infoWindow.setContent(div);
        infoWindow.open(map, marker);

        google.maps.event.addListenerOnce(infoWindow, 'domready', () => {
          document.getElementById('info-window-click')?.addEventListener('click', () => {
            localStorage.setItem('myDoctorNpi', npi);
            window.open(`/my-doctor/${encrypted_npi}/`, "_blank");
          });
        });
      });

      return marker;
    });

    const calculator = (markers) => {
      const total = markers.reduce((sum, m) => sum + (m.salesTrends || 0), 0);
      const label = `$${formatCash(total)}`;
      const color = '#00FFFF';

      return {
        text: label,
        index: 1,
        title: `${label} in this cluster`,
        url: generateClusterIcon(total, color),
      };
    };

    new MarkerClusterer(map, markers, {
      calculator,
    });
  };

  const [compareType, setCompareType] = useState('yoy')
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredDoctors, setFilteredDoctors] = useState([])

  const [tabValue, setTabValue] = useState('opportunity')


  useEffect(() => {
    if (mapARef.current && tabValue === 'opportunity' && doctorsArray.length > 0) {
      initMap(mapARef.current, doctorsArray)
    }
  }, [doctorsArray, tabValue])

  useEffect(() => {
    if (mapBRef.current && tabValue === 'trends' && doctorsArray.length > 0) {
      initMapTrends(mapBRef.current, doctorsArray)
    }
  }, [doctorsArray, tabValue])




  const handleTabChange = (event, newValue) => {
    setTabValue(newValue)
  }


  const handleCompareChange = (event) => {
    setCompareType(event.target.value)

    const salesTrend = event.target.value
    const res = myDoctors.fetchFilteredMyDoctorsWithSalesTrends(salesTrend)

    if (res.messageCode === 200 && res.messageType === 'success') {

    }
  }

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredDoctors(doctorsArray)
    } else {
      const filtered = doctorsArray.filter(doctor =>
        doctor.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doctor.location.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredDoctors(filtered)
    }
  }, [searchTerm, doctorsArray])

  const renderCompareRadio = () => (
    <Box sx={{
      display: 'flex', alignItems: 'center', gap: 4, my: 5, ...(tabValue === 'opportunity' && {
        pointerEvents: 'none',
        opacity: 0.5
      })
    }}>
      <Typography variant='div' sx={{ fontSize: 14, pt: 1 }}>Compare</Typography>
      <RadioGroup row defaultValue='female' aria-label='gender' name='customized-radios'>
        <Box className="cus-radiobtn" sx={{ display: 'flex', gap: 2 }}>
          <RadioGroup
            row
            value={compareType}
            onChange={handleCompareChange}
            aria-label='compare'
            name='compare-type'
          >
            <Box className="cus-radiobtn" sx={{ display: 'flex', gap: 2 }}>
              <FormControlLabel
                value='yoy'
                control={<Radio />}
                sx={{
                  '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                  '& svg': { height: 20, width: 20 }
                }}
                label='YoY'
              />
              <FormControlLabel
                value='mom'
                control={<Radio />}
                sx={{
                  '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                  '& svg': { height: 20, width: 20 }
                }}
                label='MoM'
              />
            </Box>
          </RadioGroup>
        </Box>
      </RadioGroup>
    </Box>
  )

  const renderDoctorCard = (doctor, isTrend = false) => (
    <Box
      key={doctor.npi}
      className='userInfo'
      sx={{ my: 3, display: 'flex', gap: 4, cursor: 'pointer' }}
    // onClick={() => onDoctorClick && onDoctorClick(doctor.npi)}
    >
      <Box sx={{ textAlign: 'center', mb: 2 }}>
        <img width={50} height={50} src='/images/pages/user.jpg' alt='Doctor' />
        <Typography sx={{ mt: 1, fontWeight: '700', fontSize: 14 }}>Fusion</Typography>
      </Box>
      <Box>
        <Typography sx={{ fontSize: 18.48, fontWeight: 500, cursor: 'pointer' }} onClick={() => doctorDashboard(doctor?.encrypted_npi, doctor?.npi)}>{doctor.full_name}</Typography>
        <Typography sx={{ fontSize: 14 }}>{doctor.primary_soc_name}</Typography>
        {isTrend ? (
          <Typography sx={{ fontSize: 14, fontWeight: '700', color: doctor.trend_type === 'up' ? '#28C76F' : '#EA5455' }}>
            ${doctor.change} ({doctor.percent}%)
          </Typography>
        ) : (
          <Typography sx={{ fontSize: 14, fontWeight: '700', color: '#fdb615' }}>
            ${doctor.remaining_value} / year
          </Typography>
        )}
      </Box>
    </Box>
  )


  return (
    <div className='myDoctorpage'>
      <Box className="general-header-title">
        <Typography className="content-header-title" variant='h2' sx={{ pb: 3 }}>
          My Doctors <small>View Doctors Here</small>
        </Typography>
      </Box>


      <Grid container spacing={8}>
        <Grid item xs={12} sm={5} lg={3} >
          {/* <Card sx={{ flex: 1, padding: 2, overflow: 'visible' }}>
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
                  placeholder="Type to Search"
                  variant="outlined"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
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

              <Box sx={{ width: '100%' }}>
                <TabContext value={value}>
                  <Box sx={{ mt: 5 }}>
                    <TabList onChange={handleChange} aria-label="lab API tabs example">
                      <Tab label="Opportunity" value="opportunity" />
                      <Tab label="Trends" value="trends" />
                    </TabList>
                  </Box>
                  <TabPanel value="opportunity">
                    <Box sx={{
                      display: 'flex', alignItems: 'center', gap: 4, my: 5, ...(value === 'opportunity' && {
                        pointerEvents: 'none',
                        opacity: 0.5
                      })
                    }}>
                      <Typography variant='div' sx={{ display: 'block', fontSize: 14, pt: 1 }}>Compare</Typography>
                      <RadioGroup row defaultValue='female' aria-label='gender' name='customized-radios'>
                        <Box className="cus-radiobtn" sx={{ display: 'flex', gap: 2 }}>
                          <RadioGroup
                            row
                            value={compareType}
                            onChange={handleCompareChange}
                            aria-label='compare'
                            name='compare-type'
                          >
                            <Box className="cus-radiobtn" sx={{ display: 'flex', gap: 2 }}>
                              <FormControlLabel
                                value='YoY'
                                control={<Radio />}
                                sx={{
                                  '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                  '& svg': { height: 20, width: 20 }
                                }}
                                label='YoY'
                              />
                              <FormControlLabel
                                value='MoM'
                                control={<Radio />}
                                sx={{
                                  '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                  '& svg': { height: 20, width: 20 }
                                }}
                                label='MoM'
                              />
                            </Box>
                          </RadioGroup>
                        </Box>
                      </RadioGroup>
                    </Box>

                    <Box className="doctorsList">
                      {filteredDoctors.length > 0 ? (
                        filteredDoctors.map((doctor) =>
                          <Box className="userInfo" sx={{ my: 5, display: 'flex', gap: 4 }}>
                            <Box sx={{ textAlign: 'center', mb: 2 }}><img width={50} height={50} src='/images/pages/user.jpg' />
                              <Typography variant='body' sx={{ mt: 1, pb: 1, display: 'block', fontWeight: '700', fontSize: 14 }}>Fusion</Typography>
                            </Box>
                            <Box className="userCotent">
                              <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 18.48, lineHeight: 1 }}>{doctor?.full_name}</Typography>
                              <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14, lineHeight: 1.2 }}>{doctor?.primary_soc_name}</Typography>
                              <Typography variant='div' sx={{ display: 'block', fontSize: 14, color: ' #fdb615', fontWeight: '700', lineHeight: 1 }}>${doctor.remaining_value}</Typography>
                            </Box>
                          </Box>
                        )
                      ) : ('')}



                    </Box>
                  </TabPanel>

                  <TabPanel value="trends">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, my: 5 }}>
                      <Typography variant='div' sx={{ display: 'block', fontSize: 14, pt: 1 }}>Compare</Typography>
                      <RadioGroup row defaultValue='female' aria-label='gender' name='customized-radios'>
                        <Box className="cus-radiobtn" sx={{ display: 'flex', gap: 2 }}>
                          <RadioGroup
                            row
                            value={compareType}
                            onChange={handleCompareChange}
                            aria-label='compare'
                            name='compare-type'
                          >
                            <Box className="cus-radiobtn" sx={{ display: 'flex', gap: 2 }}>
                              <FormControlLabel
                                value='YoY'
                                control={<Radio />}
                                sx={{
                                  '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                  '& svg': { height: 20, width: 20 }
                                }}
                                label='YoY'
                              />
                              <FormControlLabel
                                value='MoM'
                                control={<Radio />}
                                sx={{
                                  '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                  '& svg': { height: 20, width: 20 }
                                }}
                                label='MoM'
                              />
                            </Box>
                          </RadioGroup>
                        </Box>
                      </RadioGroup>
                    </Box>

                    <Box className="doctorsList">
                      <Box className="userInfo" sx={{ my: 5, display: 'flex', gap: 4 }}>
                        <Box sx={{ textAlign: 'center', mb: 2 }}><img width={50} height={50} src='/images/pages/user.jpg' />
                          <Typography variant='body' sx={{ mt: 1, pb: 1, display: 'block', fontWeight: '700', fontSize: 14 }}>Fusion</Typography>
                        </Box>
                        <Box className="userCotent">
                          <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 18.48, lineHeight: 1 }}>AARON BEAN</Typography>
                          <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14, lineHeight: 1.2 }}>Aaron S Bean Dpm</Typography>
                          <Typography variant='div' sx={{ display: 'block', fontSize: 14, color: '#28C76F', fontWeight: '700', lineHeight: 1 }}>$12,410.00 (552%)</Typography>
                        </Box>
                      </Box>

                      <Box className="userInfo" sx={{ my: 5, display: 'flex', gap: 4 }}>
                        <Box sx={{ textAlign: 'center', mb: 2 }}><img width={50} height={50} src='/images/pages/user.jpg' />
                          <Typography variant='body' sx={{ mt: 1, pb: 1, display: 'block', fontWeight: '700', fontSize: 14 }}>Fusion</Typography>
                        </Box>
                        <Box className="userCotent">
                          <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 18.48, lineHeight: 1 }}>AARON BEAN</Typography>
                          <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14, lineHeight: 1.2 }}>Aaron S Bean Dpm</Typography>
                          <Typography variant='div' sx={{ display: 'block', fontSize: 14, color: '#28C76F', fontWeight: '700', lineHeight: 1 }}>$12,410.00 (552%)</Typography>
                        </Box>
                      </Box>

                      <Box className="userInfo" sx={{ my: 5, display: 'flex', gap: 4 }}>
                        <Box sx={{ textAlign: 'center', mb: 2 }}><img width={50} height={50} src='/images/pages/user.jpg' />
                          <Typography variant='body' sx={{ mt: 1, pb: 1, display: 'block', fontWeight: '700', fontSize: 14 }}>Fusion</Typography>
                        </Box>
                        <Box className="userCotent">
                          <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 18.48, lineHeight: 1 }}>AARON BEAN</Typography>
                          <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14, lineHeight: 1.2 }}>Aaron S Bean Dpm</Typography>
                          <Typography variant='div' sx={{ display: 'block', fontSize: 14, color: '#28C76F', fontWeight: '700', lineHeight: 1 }}>$12,410.00 (552%)</Typography>
                        </Box>
                      </Box>

                      <Box className="userInfo" sx={{ my: 5, display: 'flex', gap: 4 }}>
                        <Box sx={{ textAlign: 'center', mb: 2 }}><img width={50} height={50} src='/images/pages/user.jpg' />
                          <Typography variant='body' sx={{ mt: 1, pb: 1, display: 'block', fontWeight: '700', fontSize: 14 }}>Fusion</Typography>
                        </Box>
                        <Box className="userCotent">
                          <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 18.48, lineHeight: 1 }}>AARON BEAN</Typography>
                          <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14, lineHeight: 1.2 }}>Aaron S Bean Dpm</Typography>
                          <Typography variant='div' sx={{ display: 'block', fontSize: 14, color: '#28C76F', fontWeight: '700', lineHeight: 1 }}>$12,410.00 (552%)</Typography>
                        </Box>
                      </Box>

                      <Box className="userInfo" sx={{ my: 5, display: 'flex', gap: 4 }}>
                        <Box sx={{ textAlign: 'center', mb: 2 }}><img width={50} height={50} src='/images/pages/user.jpg' />
                          <Typography variant='body' sx={{ mt: 1, pb: 1, display: 'block', fontWeight: '700', fontSize: 14 }}>Fusion</Typography>
                        </Box>
                        <Box className="userCotent">
                          <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 18.48, lineHeight: 1 }}>AARON BEAN</Typography>
                          <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14, lineHeight: 1.2 }}>Aaron S Bean Dpm</Typography>
                          <Typography variant='div' sx={{ display: 'block', fontSize: 14, color: '#28C76F', fontWeight: '700', lineHeight: 1 }}>$12,410.00 (552%)</Typography>
                        </Box>
                      </Box>
                      <Box className="userInfo" sx={{ my: 5, display: 'flex', gap: 4 }}>
                        <Box sx={{ textAlign: 'center', mb: 2 }}><img width={50} height={50} src='/images/pages/user.jpg' />
                          <Typography variant='body' sx={{ mt: 1, pb: 1, display: 'block', fontWeight: '700', fontSize: 14 }}>Fusion</Typography>
                        </Box>
                        <Box className="userCotent">
                          <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 18.48, lineHeight: 1 }}>AARON BEAN</Typography>
                          <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14, lineHeight: 1.2 }}>Aaron S Bean Dpm</Typography>
                          <Typography variant='div' sx={{ display: 'block', fontSize: 14, color: '#28C76F', fontWeight: '700', lineHeight: 1 }}>$12,410.00 (552%)</Typography>
                        </Box>
                      </Box>
                    </Box>
                  </TabPanel>
                </TabContext>
              </Box>
            </CardContent>
          </Card> */}
          <Card>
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
                  placeholder="Type to Search"
                  variant="outlined"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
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
              <Box sx={{ width: '100%' }}>
                <TabContext value={tabValue}>
                  <Box sx={{ mt: 5 }}>
                    <TabList onChange={handleTabChange} aria-label='tabs'>
                      <Tab label='Opportunity' value='opportunity' />
                      <Tab label='Trends' value='trends' />
                    </TabList>
                  </Box>
                  <TabPanel value='opportunity'>
                    {renderCompareRadio()}
                    <Box className='doctorsList'>
                      {filteredDoctors.length > 0 ? filteredDoctors.map(doc => renderDoctorCard(doc)) : (
                        <Typography align='center' sx={{ mt: 5 }}>No doctors available.</Typography>
                      )}
                    </Box>
                  </TabPanel>

                  <TabPanel value='trends'>
                    {renderCompareRadio()}
                    <Box className='doctorsList'>
                      {filteredDoctors.length > 0 ? filteredDoctors.map(doc => renderDoctorCard(doc, true)) : (
                        <Typography align='center' sx={{ mt: 5 }}>No doctors available.</Typography>
                      )}
                    </Box>
                  </TabPanel>
                </TabContext>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={7} lg={9}>
          {/* <Card>
            <CardContent> */}
          {isLoaded && tabValue === 'opportunity' && (
            <GoogleMap
              onLoad={(mapInstance) => {
                mapARef.current = mapInstance
                if (doctorsArray.length > 0) {
                  initMap(mapInstance, doctorsArray)
                }
              }}
              mapContainerStyle={{ height: '100vh', width: '100%' }}
              center={centerCoords}
              zoom={4}
            // options={{ mapTypeControl: false }}
            />
          )}

          {isLoaded && tabValue === 'trends' && (
            <GoogleMap
              onLoad={(mapInstance) => {
                mapBRef.current = mapInstance
                if (doctorsArray.length > 0) {
                  initMapTrends(mapInstance, doctorsArray)
                }
              }}
              mapContainerStyle={{ height: '100vh', width: '100%' }}
              center={centerCoords}
              zoom={4}
            // options={{ mapTypeControl: false }}
            />
          )}

          {/* </CardContent>
          </Card> */}

        </Grid>
      </Grid>

    </div>
  )
}

export default myDoctor