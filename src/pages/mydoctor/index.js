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


const myDoctors = [
  { full_name: 'Dr. John Doe', location: 'Los Angeles, CA', latitude: 34.0522, longitude: -118.2437, remaining_value: 150000, npi: '1234567890' },
  { full_name: 'Dr. Emily Stone', location: 'Chicago, IL', latitude: 41.8781, longitude: -87.6298, remaining_value: 82000, npi: '1122334455' },
  { full_name: 'Dr. Raj Mehta', location: 'Houston, TX', latitude: 29.7604, longitude: -95.3698, remaining_value: 94000, npi: '9988776655' },
  { full_name: 'Dr. Linda Xu', location: 'San Diego, CA', latitude: 32.7157, longitude: -117.1611, remaining_value: 102000, npi: '2233445566' },
  { full_name: 'Dr. Michael Brown', location: 'Phoenix, AZ', latitude: 33.4484, longitude: -112.074, remaining_value: 78000, npi: '4433221100' },
  { full_name: 'Dr. Sarah Patel', location: 'Philadelphia, PA', latitude: 39.9526, longitude: -75.1652, remaining_value: 64000, npi: '5566778899' },
  { full_name: 'Dr. James Park', location: 'Seattle, WA', latitude: 47.6062, longitude: -122.3321, remaining_value: 97000, npi: '6677889900' },
  { full_name: 'Dr. Maria Gomez', location: 'Miami, FL', latitude: 25.7617, longitude: -80.1918, remaining_value: 112000, npi: '7788990011' },
  { full_name: 'Dr. Alan Nguyen', location: 'Denver, CO', latitude: 39.7392, longitude: -104.9903, remaining_value: 89000, npi: '8899001122' },
  { full_name: 'Dr. Karen Smith', location: 'Atlanta, GA', latitude: 33.749, longitude: -84.388, remaining_value: 7600000, npi: '9900112233' },

  {
    "npi": 1437437381,
    "full_name": "ADAM STERNAK",
    "primary_soc_name": "Chabot Family Associates",
    "location": "20130 LAKE CHABOT RD STE 202, CASTRO VALLEY, CA",
    "latitude": 37.69826,
    "longitude": -122.0872,
    "remaining_value": 122077.4,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },
  {
    "npi": 1972912657,
    "full_name": "ADAM TULLIS",
    "primary_soc_name": "Ihc Health Services",
    "location": "4401 HARRISON BLVD, OGDEN, UT",
    "latitude": 41.18313,
    "longitude": -111.9492,
    "remaining_value": 599566.2200000001,
    "change": 3832,
    "percent": 28,
    "trend_type": "up"
  },
  {
    "npi": 1518213578,
    "full_name": "AI QUOC HELLER",
    "primary_soc_name": "Yee Advanced Orthopedics and Sports",
    "location": "7195 ADVANCED WAY, LAS VEGAS, NV",
    "latitude": 36.0569,
    "longitude": -115.275,
    "remaining_value": 661353.12,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },
  {
    "npi": 1134528979,
    "full_name": "AL ADAMS",
    "primary_soc_name": "Integra Partners",
    "location": "100 WALL ST STE 2502, NEW YORK, NY",
    "latitude": 40.70525,
    "longitude": -74.00731,
    "remaining_value": 11392.25,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },
  {
    "npi": 1073967378,
    "full_name": "ALAINA JONES",
    "primary_soc_name": "Elite Pain & Health",
    "location": "13100 N WESTERN AVE STE 200, OKLAHOMA CITY, OK",
    "latitude": 35.60296,
    "longitude": -97.53147,
    "remaining_value": 1219652.67,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },
  {
    "npi": 1497732739,
    "full_name": "ALAN RECHTER",
    "primary_soc_name": "Oakbend Medical Center",
    "location": "1705 JACKSON ST, RICHMOND, TX",
    "latitude": 29.57828,
    "longitude": -95.77049,
    "remaining_value": 204471.62,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },
  {
    "npi": 1598801953,
    "full_name": "ALAN REINICKE",
    "primary_soc_name": "Mercy Health System Corporation",
    "location": "1000 MINERAL POINT AVE, JANESVILLE, WI",
    "latitude": 42.68664,
    "longitude": -89.03157,
    "remaining_value": 278803.39999999997,
    "change": 6239,
    "percent": -94,
    "trend_type": "down"
  },
  {
    "npi": 1659314821,
    "full_name": "ALAN SHIH",
    "primary_soc_name": "Head To Toe Healthcare, Plc",
    "location": "7406 N LA CHOLLA BLVD, TUCSON, AZ",
    "latitude": 32.34206,
    "longitude": -111.0126,
    "remaining_value": 2830,
    "change": 2310,
    "percent": 100,
    "trend_type": "down"
  },
  {
    "npi": 1376703157,
    "full_name": "ALAN YAN",
    "primary_soc_name": "Sanford USD Medical Center and Hospital",
    "location": "1305 W 18TH ST, SIOUX FALLS, SD",
    "latitude": 43.53676,
    "longitude": -96.74264,
    "remaining_value": 236389.65999999995,
    "change": 4280,
    "percent": 207,
    "trend_type": "up"
  },
  {
    "npi": 1578778213,
    "full_name": "ALBERT EULANO",
    "primary_soc_name": "Zynex Medical",
    "location": "9655 MAROON CIR, ENGLEWOOD, CO",
    "latitude": 39.54213,
    "longitude": -104.8613,
    "remaining_value": 9469.5,
    "change": 2055,
    "percent": 100,
    "trend_type": "down"
  },
  {
    "npi": 1740664473,
    "full_name": "ALDIJAN SABIC",
    "primary_soc_name": "M H Hansen Dpm Plc",
    "location": "1880 W FRYE RD STE 3, CHANDLER, AZ",
    "latitude": 33.29879,
    "longitude": -111.8742,
    "remaining_value": 2830,
    "change": 6615,
    "percent": 100,
    "trend_type": "down"
  },
  {
    "npi": 1275859480,
    "full_name": "ALEJANDRO MIRANDA",
    "primary_soc_name": "Orthopaedics of Steamboat Springs",
    "location": "705 MARKETPLACE PLZ STE 150, STEAMBOAT SPRINGS, CO",
    "latitude": 40.45852,
    "longitude": -106.8185,
    "remaining_value": 903119.5700000001,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },

]


const myDoctorsB = [
  {
    "npi": 1245568476,
    "full_name": "AARON BEAN",
    "primary_soc_name": "Aaron S Bean Dpm",
    "location": "41990 COOK ST STE F1003, PALM DESERT, CA",
    "latitude": 33.74283,
    "longitude": -116.3562,
    "remaining_value": 2500458.96,
    "change": 21692,
    "percent": 67,
    "trend_type": "up"
  },
  {
    "npi": 1144422726,
    "full_name": "AARON EUBANKS",
    "primary_soc_name": "Baylor Medical Center at Trophy Club",
    "location": "2850 E HIGHWAY 114, TROPHY CLUB, TX",
    "latitude": 32.98009,
    "longitude": -97.17288,
    "remaining_value": 19093.36,
    "change": 625,
    "percent": 17,
    "trend_type": "up"
  },
  {
    "npi": 1760619217,
    "full_name": "AARON ORLOSKY",
    "primary_soc_name": "Trinity Hospital Holding Company",
    "location": "380 SUMMIT AVE, STEUBENVILLE, OH",
    "latitude": 40.35603,
    "longitude": -80.62498,
    "remaining_value": 0,
    "change": 17940,
    "percent": 100,
    "trend_type": "up"
  },
  {
    "npi": 1407233760,
    "full_name": "AARON RAESTAS",
    "primary_soc_name": "Vp Foot and Ankle",
    "location": "730 S DEARBORN ST, CHICAGO, IL",
    "latitude": 41.87282,
    "longitude": -87.62927,
    "remaining_value": 27472.28,
    "change": 4678,
    "percent": 100,
    "trend_type": "up"
  },
  {
    "npi": 1609288984,
    "full_name": "AARON TEUFEL",
    "primary_soc_name": "Arkansas Foot Ankle Specialists",
    "location": "1794 E JOYCE BLVD STE 2, FAYETTEVILLE, AR",
    "latitude": 36.12019,
    "longitude": -94.13436,
    "remaining_value": 126095,
    "change": 0,
    "percent": 0,
    "trend_type": "down"
  },
  {
    "npi": 1053686725,
    "full_name": "ABIGAIL ELLIOTT",
    "primary_soc_name": "Knox Community Hospital",
    "location": "1330 COSHOCTON AVE, MOUNT VERNON, OH",
    "latitude": 40.40238,
    "longitude": -82.44753,
    "remaining_value": 147711.62999999998,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },
  {
    "npi": 1316507478,
    "full_name": "ABIR GHUMRAWI",
    "primary_soc_name": "My Healthy Feet Podiatry Services",
    "location": "665 S KINGS AVE, BRANDON, FL",
    "latitude": 27.92818,
    "longitude": -82.29379,
    "remaining_value": 0,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },
  {
    "npi": 1255530002,
    "full_name": "ADAM CRAWFORD",
    "primary_soc_name": "BAYLOR SCOTT AND WHITE ORTHOPEDIC AND SPINE HOSPITAL",
    "location": "707 HIGHLANDER BLVD, ARLINGTON, TX",
    "latitude": 32.68264,
    "longitude": -97.11624,
    "remaining_value": 141167.74000000002,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },
  {
    "npi": 1629286257,
    "full_name": "ADAM DIDYK",
    "primary_soc_name": "East End Foot & Ankle, Psc",
    "location": "13105 EASTPOINT PARK BLVD, LOUISVILLE, KY",
    "latitude": 38.27986,
    "longitude": -85.51475,
    "remaining_value": 10632.25,
    "change": 5600,
    "percent": 100,
    "trend_type": "up"
  },
  {
    "npi": 1033684816,
    "full_name": "ADAM PORT",
    "primary_soc_name": "Ankle Foot Centers of Ga",
    "location": "1975 HIGHWAY 54 W STE 205, PEACHTREE CTY, GA",
    "latitude": 33.42778,
    "longitude": -84.55706,
    "remaining_value": 309010.75,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },
  {
    "npi": 1336600196,
    "full_name": "ADAM RIFE",
    "primary_soc_name": "Eisenhower Medical Center",
    "location": "39000 BOB HOPE DR, RANCHO MIRAGE, CA",
    "latitude": 33.76418,
    "longitude": -116.4073,
    "remaining_value": 245449.81999999998,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },
  {
    "npi": 1437437381,
    "full_name": "ADAM STERNAK",
    "primary_soc_name": "Chabot Family Associates",
    "location": "20130 LAKE CHABOT RD STE 202, CASTRO VALLEY, CA",
    "latitude": 37.69826,
    "longitude": -122.0872,
    "remaining_value": 122077.4,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },
  {
    "npi": 1972912657,
    "full_name": "ADAM TULLIS",
    "primary_soc_name": "Ihc Health Services",
    "location": "4401 HARRISON BLVD, OGDEN, UT",
    "latitude": 41.18313,
    "longitude": -111.9492,
    "remaining_value": 599566.2200000001,
    "change": 3832,
    "percent": 28,
    "trend_type": "up"
  },
  {
    "npi": 1518213578,
    "full_name": "AI QUOC HELLER",
    "primary_soc_name": "Yee Advanced Orthopedics and Sports",
    "location": "7195 ADVANCED WAY, LAS VEGAS, NV",
    "latitude": 36.0569,
    "longitude": -115.275,
    "remaining_value": 661353.12,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },
  {
    "npi": 1134528979,
    "full_name": "AL ADAMS",
    "primary_soc_name": "Integra Partners",
    "location": "100 WALL ST STE 2502, NEW YORK, NY",
    "latitude": 40.70525,
    "longitude": -74.00731,
    "remaining_value": 11392.25,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },
  {
    "npi": 1073967378,
    "full_name": "ALAINA JONES",
    "primary_soc_name": "Elite Pain & Health",
    "location": "13100 N WESTERN AVE STE 200, OKLAHOMA CITY, OK",
    "latitude": 35.60296,
    "longitude": -97.53147,
    "remaining_value": 1219652.67,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },
  {
    "npi": 1497732739,
    "full_name": "ALAN RECHTER",
    "primary_soc_name": "Oakbend Medical Center",
    "location": "1705 JACKSON ST, RICHMOND, TX",
    "latitude": 29.57828,
    "longitude": -95.77049,
    "remaining_value": 204471.62,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },
  {
    "npi": 1598801953,
    "full_name": "ALAN REINICKE",
    "primary_soc_name": "Mercy Health System Corporation",
    "location": "1000 MINERAL POINT AVE, JANESVILLE, WI",
    "latitude": 42.68664,
    "longitude": -89.03157,
    "remaining_value": 278803.39999999997,
    "change": 6239,
    "percent": -94,
    "trend_type": "down"
  },
  {
    "npi": 1659314821,
    "full_name": "ALAN SHIH",
    "primary_soc_name": "Head To Toe Healthcare, Plc",
    "location": "7406 N LA CHOLLA BLVD, TUCSON, AZ",
    "latitude": 32.34206,
    "longitude": -111.0126,
    "remaining_value": 2830,
    "change": 2310,
    "percent": 100,
    "trend_type": "down"
  },
  {
    "npi": 1376703157,
    "full_name": "ALAN YAN",
    "primary_soc_name": "Sanford USD Medical Center and Hospital",
    "location": "1305 W 18TH ST, SIOUX FALLS, SD",
    "latitude": 43.53676,
    "longitude": -96.74264,
    "remaining_value": 236389.65999999995,
    "change": 4280,
    "percent": 207,
    "trend_type": "up"
  },
  {
    "npi": 1578778213,
    "full_name": "ALBERT EULANO",
    "primary_soc_name": "Zynex Medical",
    "location": "9655 MAROON CIR, ENGLEWOOD, CO",
    "latitude": 39.54213,
    "longitude": -104.8613,
    "remaining_value": 9469.5,
    "change": 2055,
    "percent": 100,
    "trend_type": "down"
  },
  {
    "npi": 1740664473,
    "full_name": "ALDIJAN SABIC",
    "primary_soc_name": "M H Hansen Dpm Plc",
    "location": "1880 W FRYE RD STE 3, CHANDLER, AZ",
    "latitude": 33.29879,
    "longitude": -111.8742,
    "remaining_value": 2830,
    "change": 6615,
    "percent": 100,
    "trend_type": "down"
  },
  {
    "npi": 1275859480,
    "full_name": "ALEJANDRO MIRANDA",
    "primary_soc_name": "Orthopaedics of Steamboat Springs",
    "location": "705 MARKETPLACE PLZ STE 150, STEAMBOAT SPRINGS, CO",
    "latitude": 40.45852,
    "longitude": -106.8185,
    "remaining_value": 903119.5700000001,
    "change": 0,
    "percent": 0,
    "trend_type": "up"
  },

];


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


  const initMap = (map, mydoctors) => {
    if (!window.google || !map || !Array.isArray(mydoctors)) return;

    const USDollar = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    });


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
      const { latitude: lat, longitude: lng, remaining_value, full_name, location, npi } = item;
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

      marker.addListener("click", () => {
        infoWindow.setContent(
          `<h4 class="cursor-pointer" onclick="doctor_dashboard(${npi});">${full_name}</h4>
           <p>${USDollar.format(remaining_value)}<br>${location}</p>`
        );
        infoWindow.open(map, marker);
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

    const USDollar = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    });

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
        percent
      } = item;

      const color = trend_type === 'up' ? '#28C76F' : '#EA5455';
      const labelColor = trend_type === 'up' ? { text: `$${formatCash(total_sales_change)}`, color: "dark" } : { text: `$${formatCash(total_sales_change)}`, color: "white" };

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
        label: {
          text: `$${formatCash(total_sales_change)}`,
          color: labelColor,
          fontWeight: 'bold'
        },
        title: full_name,
        map,
      });

      marker.salesTrends = total_sales_change;

      marker.addListener("click", () => {
        infoWindow.setContent(
          `<h4 class="cursor-pointer" onclick="doctor_dashboard(${npi});">${full_name}</h4>
           <p>${USDollar.format(total_sales_change)} (${percent}%)<br>${location}</p>`
        );
        infoWindow.open(map, marker);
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

  const [compareType, setCompareType] = useState('YoY')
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
  }


  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredDoctors(doctorsArray)
    } else {
      const filtered = doctorsArray.filter(doctor =>
        doctor.full_name.toLowerCase().includes(searchTerm.toLowerCase())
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
        <Typography sx={{ fontSize: 18.48, fontWeight: 500 }}>{doctor.full_name}</Typography>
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
          <Card>
            <CardContent>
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
                  options={{ mapTypeControl: false }}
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
                  options={{ mapTypeControl: false }}
                />
              )}

            </CardContent>
          </Card>

        </Grid>
      </Grid>

    </div>
  )
}

export default myDoctor