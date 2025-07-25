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
import { GoogleMap, useJsApiLoader, } from '@react-google-maps/api'
import { MarkerClusterer } from '@googlemaps/markerclusterer';
import Head from 'next/head'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import { useMyDoctors } from 'src/hooks/myTeam/myDoctors'
import { useSpinner } from 'src/context/SpinnerContext'


const containerStyle = {
  width: '100%',
  height: '100%',
}


const centerCoords = { lat: 39.8283, lng: -98.5795 };

const myDoctor = () => {
  const myDoctors = useMyDoctors()
  const { setLoading } = useSpinner()
  const mapARef = useRef(null)
  const mapBRef = useRef(null)

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_API_URL,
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
    console.log('generateClusterIcon', total, color);
    const radius = 26;
    const label = `$${formatCash(total)}`;
    const fontSize = 14;
    const svg = `
      <svg width="${radius * 2}" height="${radius * 2}" xmlns="http://www.w3.org/2000/svg">
        <circle cx="${radius}" cy="${radius}" r="${radius}" fill="${color}" />
        <text x="50%" y="50%" text-anchor="middle" fill="black" font-size="${fontSize}" dy=".3em">${label}</text>
      </svg>`;
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  };


  const getCenterCoordinate = (coords) => {
    let latSum = 0;
    let lngSum = 0;
    coords.forEach(c => {
      latSum += c.latitude;
      lngSum += c.longitude;
    });
    return {
      lat: latSum / coords.length,
      lng: lngSum / coords.length
    };
  };




  const doctorDashboard = async (encrypted_npi, npi) => {
    localStorage.setItem('myDoctorNpi', npi)
    window.open(`/my-doctor/${encrypted_npi}/`, "_blank");
  };


  let currentBounds = null;
  let currentZoom = null;
  let clusterer = null;
  let zoomingIn = false;


  const initMap = async (map) => {
    if (!window.google || !Array.isArray(doctorsArray)) return;

    const centerCoords = getCenterCoordinate(doctorsArray);
    map.setCenter(centerCoords);
    map.setZoom(5);
    map.setOptions({ scrollwheel: true });

    const infoWindow = new google.maps.InfoWindow();

    const icon = {
      path: google.maps.SymbolPath.CIRCLE,
      scale: 20,
      fillColor: '#fdb615',
      fillOpacity: 1,
      strokeWeight: 0,
      strokeColor: '#333',
    };

    const uniqueDoctors = [];
    const seen = new Set();
    for (const item of doctorsArray) {
      const key = item.npi || item.encrypted_npi;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueDoctors.push(item);
      }
    }

    const markers = uniqueDoctors
      .filter(item => typeof item.latitude === 'number' && typeof item.longitude === 'number')
      .map(item => {
        const {
          latitude: lat,
          longitude: lng,
          opportunity_value,
          full_name,
          location,
          npi,
          encrypted_npi,
        } = item;

        const marker = new google.maps.Marker({
          position: { lat, lng },
          icon,
          label: {
            text: `$${formatCash(opportunity_value)}`,
            color: 'black',
            fontSize: '14px',
            fontWeight: 'bold',
          },
          title: full_name,
        });

        marker.remainingOpportunity = opportunity_value;

        marker.addListener('click', () => {
          const content = `
          <div>
            <h4 style="cursor:pointer" onclick="doctorDashboard('${encrypted_npi}', '${npi}')">${full_name}</h4>
            <p>${USDollar.format(opportunity_value)}<br>${location}</p>
          </div>`;
          infoWindow.setContent(content);
          infoWindow.open(map, marker);
        });

        return marker;
      });

    const generateClusterSvg = (label, color, radius = 28) => {
      return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="${radius * 2}" height="${radius * 2}">
        <circle cx="${radius}" cy="${radius}" r="${radius}" fill="${color}" />
        <text x="50%" y="50%" text-anchor="middle" dy=".3em"
              fill="black" font-size="13" font-family="Arial" font-weight="bold">
          ${label}
        </text>
      </svg>
    `)}`;
    };

    let topSalesInView = 1;

    const updateTopSalesInView = () => {
      const bounds = map.getBounds();
      const visibleMarkers = markers.filter(marker => bounds?.contains(marker.getPosition()));
      const top = visibleMarkers.reduce((max, m) => Math.max(max, m.remainingOpportunity || 0), 0);
      topSalesInView = top || 1;
    };

    // const createClusterer = () => {
    //   if (clusterer) {
    //     clusterer.clearMarkers();
    //   }

    // const renderer = {
    //   render: ({ position, markers }) => {
    //     const total = markers.reduce((sum, m) => sum + (m.remainingOpportunity || 0), 0);
    //     const percent = (total / topSalesInView) * 100;
    //     const label = `$${formatCash(total)}`;

    //     let color = '#fff176';
    //     if (percent > 75) color = '#e53e3e';
    //     else if (percent > 50) color = '#feb6b6';
    //     else if (percent > 25) color = '#ffa726';

    //     return new google.maps.Marker({
    //       position,
    //       icon: {
    //         url: generateClusterSvg(label, color),
    //         scaledSize: new google.maps.Size(56, 56),
    //         anchor: new google.maps.Point(28, 28),
    //       },
    //     });
    //   },
    // };

    //   clusterer = new MarkerClusterer({
    //     map,
    //     markers,
    //     renderer,
    //     algorithmOptions: {
    //       maxZoom: 14,
    //       radius: 60,
    //     },
    //   });

    //   // clusterer.addListener('clusterclick', (event) => {
    //   //   const { markers, position } = event;

    //   //   const total = markers.reduce((sum, m) => sum + (m.remainingOpportunity || 0), 0);

    //   //   if (markers.length > 0) {
    //   //     const bounds = new google.maps.LatLngBounds();
    //   //     markers.forEach(marker => bounds.extend(marker.getPosition()));
    //   //     map.fitBounds(bounds);

    //   //     const listener = google.maps.event.addListener(map, 'idle', () => {
    //   //       if (map.getZoom() > 16) {
    //   //         map.setZoom(16);
    //   //       }
    //   //       google.maps.event.removeListener(listener);
    //   //     });
    //   //   }

    //   //   if (position) {
    //   //     infoWindow.setContent(`<b>Total Value:</b> $${formatCash(total)}`);
    //   //     infoWindow.setPosition(position);
    //   //     infoWindow.open(map);
    //   //   }
    //   // });

    //   // clusterer.addListener('clusterclick', (event) => {
    //   //   const { markers, position } = event;

    //   //   const total = markers.reduce((sum, m) => sum + (m.remainingOpportunity || 0), 0);

    //   //   if (markers.length > 0) {
    //   //     const bounds = new google.maps.LatLngBounds();
    //   //     markers.forEach(marker => bounds.extend(marker.getPosition()));

    //   //     // Fit bounds to cluster markers
    //   //     map.fitBounds(bounds);

    //   //     // After map finishes zooming
    //   //     const listener = google.maps.event.addListenerOnce(map, 'idle', () => {
    //   //       // Limit max zoom
    //   //       if (map.getZoom() > 16) {
    //   //         map.setZoom(16);
    //   //       }

    //   //       // Update sales + recreate clusterer at this zoom level
    //   //       updateTopSalesInView();
    //   //       createClusterer(); // recreate clusters at new zoom level

    //   //       // Optional: open infoWindow
    //   //       if (position) {
    //   //         infoWindow.setContent(`<b>Total Value:</b> $${formatCash(total)}`);
    //   //         infoWindow.setPosition(position);
    //   //         infoWindow.open(map);
    //   //       }

    //   //       google.maps.event.removeListener(listener); // clean up
    //   //     });
    //   //   }
    //   // });
    //   clusterer.addListener('clusterclick', (event) => {
    //     const { markers, position } = event;
    //     const total = markers.reduce((sum, m) => sum + (m.remainingOpportunity || 0), 0);

    //     if (markers.length > 0) {
    //       const bounds = new google.maps.LatLngBounds();
    //       markers.forEach(marker => bounds.extend(marker.getPosition()));

    //       zoomingIn = true; // start of zoom in
    //       map.fitBounds(bounds);

    //       const listener = google.maps.event.addListenerOnce(map, 'idle', () => {
    //         // Cap zoom
    //         if (map.getZoom() > 16) {
    //           map.setZoom(16);
    //         }

    //         // Wait for that zoom to settle before recreating
    //         google.maps.event.addListenerOnce(map, 'idle', () => {
    //           zoomingIn = false; // zoom finished

    //           updateTopSalesInView();
    //           createClusterer(); // recreate clusters once after zoom completes

    //           if (position) {
    //             infoWindow.setContent(`<b>Total Value:</b> $${formatCash(total)}`);
    //             infoWindow.setPosition(position);
    //             infoWindow.open(map);
    //           }
    //         });

    //         google.maps.event.removeListener(listener);
    //       });
    //     }
    //   });


    // };

    // const optimizeIdle = () => {
    //   const bounds = map.getBounds()?.toJSON();
    //   const zoom = map.getZoom();

    //   const isSameBounds =
    //     currentBounds &&
    //     bounds &&
    //     currentBounds.north === bounds.north &&
    //     currentBounds.south === bounds.south &&
    //     currentBounds.east === bounds.east &&
    //     currentBounds.west === bounds.west;

    //   if (zoom === currentZoom && isSameBounds) return;

    //   currentBounds = bounds;
    //   currentZoom = zoom;

    //   updateTopSalesInView();
    //   if (clusterer) {
    //     createClusterer(); // Smooth repaint
    //   } else {
    //     createClusterer(); // First-time init
    //   }
    // };




    const createClusterer = () => {
      if (!clusterer) {

        const renderer = {
          render: ({ position, markers }) => {
            const total = markers.reduce((sum, m) => sum + (m.remainingOpportunity || 0), 0);
            const percent = (total / topSalesInView) * 100;
            const label = `$${formatCash(total)}`;

            let color = '#fff176';
            if (percent > 75) color = '#e53e3e';
            else if (percent > 50) color = '#feb6b6';
            else if (percent > 25) color = '#ffa726';

            return new google.maps.Marker({
              position,
              icon: {
                url: generateClusterSvg(label, color),
                scaledSize: new google.maps.Size(56, 56),
                anchor: new google.maps.Point(28, 28),
              },
            });
          },
        };
        clusterer = new MarkerClusterer({
          map,
          markers,
          renderer,
          algorithmOptions: {
            maxZoom: 14,
            radius: 60,
          },
        });

        clusterer.addListener('clusterclick', (event) => {
          const { markers, position } = event;
          const total = markers.reduce((sum, m) => sum + (m.remainingOpportunity || 0), 0);

          if (markers.length > 0) {
            const bounds = new google.maps.LatLngBounds();
            markers.forEach(marker => bounds.extend(marker.getPosition()));

            zoomingIn = true;
            map.fitBounds(bounds);

            const listener = google.maps.event.addListenerOnce(map, 'idle', () => {
              if (map.getZoom() > 16) {
                map.setZoom(16);
              }

              google.maps.event.addListenerOnce(map, 'idle', () => {
                zoomingIn = false;
                updateTopSalesInView();
                clusterer.clearMarkers();
                clusterer.addMarkers(markers);

                if (position) {
                  infoWindow.setContent(`<b>Total Value:</b> $${formatCash(total)}`);
                  infoWindow.setPosition(position);
                  infoWindow.open(map);
                }
              });

              google.maps.event.removeListener(listener);
            });
          }
        });
      } else {
        clusterer.clearMarkers();
        clusterer.addMarkers(markers);
      }
    };



    const optimizeIdle = () => {

      if (zoomingIn) return;

      const bounds = map.getBounds()?.toJSON();
      const zoom = map.getZoom();

      const isSameBounds =
        currentBounds &&
        bounds &&
        currentBounds.north === bounds.north &&
        currentBounds.south === bounds.south &&
        currentBounds.east === bounds.east &&
        currentBounds.west === bounds.west;

      if (zoom === currentZoom && isSameBounds) return;

      currentBounds = bounds;
      currentZoom = zoom;

      updateTopSalesInView();
      createClusterer();
    };


    updateTopSalesInView();
    createClusterer();

    google.maps.event.addListener(map, 'idle', optimizeIdle);

    const legend = document.getElementById('legend');
    if (legend && !document.getElementById('map-legend-content')) {
      legend.innerHTML = `
      <div id="map-legend-content" >
        <strong>Sales Growth Opportunity</strong>
        <div><span style="background:#e53e3e;width:12px;height:12px;display:inline-block;margin-right:4px"></span> Top 25% (75–100%)</div>
        <div><span style="background:#feb6b6;width:12px;height:12px;display:inline-block;margin-right:4px"></span> High (50–75%)</div>
        <div><span style="background:#ffa726;width:12px;height:12px;display:inline-block;margin-right:4px"></span> Medium (25–50%)</div>
        <div><span style="background:#fff176;width:12px;height:12px;display:inline-block;margin-right:4px"></span> Low (0–25%)</div>
      </div>
    `;
      map.controls[window.google.maps.ControlPosition.RIGHT_BOTTOM].push(legend);
    }
  };


  // const initMap = async (map) => {
  //   if (!window.google || !Array.isArray(doctorsArray)) return;

  //   const centerCoords = getCenterCoordinate(doctorsArray);
  //   map.setCenter(centerCoords);
  //   map.setZoom(5);
  //   map.setOptions({ scrollwheel: true });

  //   const infoWindow = new google.maps.InfoWindow();

  //   const icon = {
  //     path: google.maps.SymbolPath.CIRCLE,
  //     scale: 20,
  //     fillColor: '#fdb615',
  //     fillOpacity: 1,
  //     strokeWeight: 0,
  //     strokeColor: '#333',
  //   };

  //   const uniqueDoctors = [];
  //   const seen = new Set();
  //   for (const item of doctorsArray) {
  //     const key = item.npi || item.encrypted_npi;
  //     if (!seen.has(key)) {
  //       seen.add(key);
  //       uniqueDoctors.push(item);
  //     }
  //   }

  //   const markers = uniqueDoctors
  //     .filter(item => typeof item.latitude === 'number' && typeof item.longitude === 'number')
  //     .map(item => {
  //       const {
  //         latitude: lat,
  //         longitude: lng,
  //         opportunity_value,
  //         full_name,
  //         location,
  //         npi,
  //         encrypted_npi,
  //       } = item;

  //       const marker = new google.maps.Marker({
  //         position: { lat, lng },
  //         icon,
  //         label: {
  //           text: `$${formatCash(opportunity_value)}`,
  //           color: 'black',
  //           fontSize: '14px',
  //           fontWeight: 'bold',
  //         },
  //         title: full_name,
  //       });

  //       marker.remainingOpportunity = opportunity_value;

  //       marker.addListener('click', () => {
  //         const content = `
  //         <div>
  //           <h4 style="cursor:pointer" onclick="doctorDashboard('${encrypted_npi}', '${npi}')">${full_name}</h4>
  //           <p>${USDollar.format(opportunity_value)}<br>${location}</p>
  //         </div>`;
  //         infoWindow.setContent(content);
  //         infoWindow.open(map, marker);
  //       });

  //       return marker;
  //     });

  //   const legend = document.getElementById('legend');
  //   if (legend && !document.getElementById('map-legend-content')) {
  //     legend.innerHTML = `
  //     <div id="map-legend-content" >
  //       <strong>Sales Growth Opportunity</strong>
  //       <div><span style="background:#e53e3e;width:12px;height:12px;display:inline-block;margin-right:4px"></span> Top 25% (75–100%)</div>
  //       <div><span style="background:#feb6b6;width:12px;height:12px;display:inline-block;margin-right:4px"></span> High (50–75%)</div>
  //       <div><span style="background:#ffa726;width:12px;height:12px;display:inline-block;margin-right:4px"></span> Medium (25–50%)</div>
  //       <div><span style="background:#fff176;width:12px;height:12px;display:inline-block;margin-right:4px"></span> Low (0–25%)</div>
  //     </div>
  //   `;
  //     map.controls[window.google.maps.ControlPosition.RIGHT_BOTTOM].push(legend);
  //   }

  //   let topSalesInView = 1;

  //   const generateClusterSvg = (label, color, radius = 28) => {
  //     return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
  //     <svg xmlns="http://www.w3.org/2000/svg" width="${radius * 2}" height="${radius * 2}">
  //       <circle cx="${radius}" cy="${radius}" r="${radius}" fill="${color}" />
  //       <text x="50%" y="50%" text-anchor="middle" dy=".3em"
  //             fill="black" font-size="13" font-family="Arial" font-weight="bold">
  //         ${label}
  //       </text>
  //     </svg>
  //   `)}`;
  //   };

  //   const createClusterer = () => {
  //     if (map._markerClusterer) {
  //       map._markerClusterer.clearMarkers();
  //     }

  //     const renderer = {
  //       render: ({ position, markers }) => {
  //         const total = markers.reduce((sum, m) => sum + (m.remainingOpportunity || 0), 0);
  //         const percent = (total / topSalesInView) * 100;
  //         const label = `$${formatCash(total)}`;

  //         let color = '#fff176';
  //         if (percent > 75) color = '#e53e3e';
  //         else if (percent > 50) color = '#feb6b6';
  //         else if (percent > 25) color = '#ffa726';

  //         return new google.maps.Marker({
  //           position,
  //           icon: {
  //             url: generateClusterSvg(label, color),
  //             scaledSize: new google.maps.Size(56, 56),
  //             anchor: new google.maps.Point(28, 28),
  //           },
  //         });
  //       },
  //     };

  //     const clusterer = new MarkerClusterer({
  //       map,
  //       markers,
  //       renderer,
  //       algorithmOptions: {
  //         maxZoom: 14,
  //         radius: 60,
  //       }
  //     });

  //     clusterer.addListener('clusterclick', (event) => {
  //       const { markers, position, map } = event;

  //       const total = markers.reduce((sum, m) => sum + (m.remainingOpportunity || 0), 0);
  //       console.log(markers, 'cluster markers');

  //       if (markers.length > 0) {
  //         const bounds = new google.maps.LatLngBounds();
  //         markers.forEach(marker => bounds.extend(marker.getPosition()));
  //         map.fitBounds(bounds);

  //         const listener = google.maps.event.addListener(map, 'idle', () => {
  //           if (map.getZoom() > 16) {
  //             map.setZoom(16);
  //           }
  //           google.maps.event.removeListener(listener);
  //         });
  //       }

  //       if (position) {
  //         infoWindow.setContent(`<b>Total Value:</b> $${formatCash(total)}`);
  //         infoWindow.setPosition(position);
  //         infoWindow.open(map);
  //       }
  //     });

  //   };

  //   map._markers = markers;
  //   console.log(map._markers, "markers")

  //   const calculateTopSales = () => {
  //     const bounds = map.getBounds();
  //     const visibleMarkers = markers.filter(marker => bounds?.contains(marker.getPosition()));
  //     const top = visibleMarkers.reduce((max, m) => Math.max(max, m.remainingOpportunity || 0), 0);
  //     topSalesInView = top || 1;
  //   };

  //   // Calculate on initial load
  //   google.maps.event.addListenerOnce(map, 'idle', () => {
  //     calculateTopSales();
  //     createClusterer();
  //   });

  //   // Recalculate and repaint on movement
  //   google.maps.event.addListener(map, 'idle', () => {
  //     calculateTopSales();
  //     createClusterer();
  //   });
  // };



  // const initMap = async (map) => {
  //   if (!window.google || !Array.isArray(doctorsArray)) return;

  //   const centerCoords = getCenterCoordinate(doctorsArray);
  //   map.setCenter(centerCoords);
  //   map.setZoom(5);
  //   map.setOptions({ scrollwheel: true });

  //   // Clean up old clusters and markers
  //   if (map._markerClusterer) {
  //     map._markerClusterer.clearMarkers();
  //     map._markerClusterer = null;
  //   }
  //   if (map._markers) {
  //     map._markers.forEach(marker => marker.setMap(null));
  //     map._markers = [];
  //   }

  //   const infoWindow = new google.maps.InfoWindow();

  //   const icon = {
  //     path: google.maps.SymbolPath.CIRCLE,
  //     scale: 20,
  //     fillColor: '#fdb615',
  //     fillOpacity: 1,
  //     strokeWeight: 0,
  //     strokeColor: '#333',
  //   };

  //   // Remove duplicates
  //   const uniqueDoctors = [];
  //   const seen = new Set();
  //   for (const item of doctorsArray) {
  //     const key = item.npi || item.encrypted_npi;
  //     if (!seen.has(key)) {
  //       seen.add(key);
  //       uniqueDoctors.push(item);
  //     }
  //   }

  //   if (uniqueDoctors.length > 0) {
  //     const centerCoords = getCenterCoordinate(uniqueDoctors);
  //     map.setCenter(centerCoords);
  //   }

  //   const markers = uniqueDoctors
  //     .filter(item => typeof item.latitude === 'number' && typeof item.longitude === 'number')
  //     .map((item) => {
  //       const {
  //         latitude: lat,
  //         longitude: lng,
  //         opportunity_value,
  //         full_name,
  //         location,
  //         npi,
  //         encrypted_npi,
  //       } = item;

  //       const marker = new google.maps.Marker({
  //         position: { lat, lng },
  //         icon,
  //         label: {
  //           text: `$${formatCash(opportunity_value)}`,
  //           color: 'black',
  //           fontSize: '14px',
  //           fontWeight: 'bold',
  //         },
  //         title: full_name,
  //       });

  //       marker.remainingOpportunity = opportunity_value;

  //       marker.addListener('click', () => {
  //         const content = `
  //         <div>
  //           <h4 style="cursor:pointer" onclick="doctorDashboard('${encrypted_npi}', '${npi}')">${full_name}</h4>
  //           <p>${USDollar.format(opportunity_value)}<br>${location}</p>
  //         </div>`;
  //         infoWindow.setContent(content);
  //         infoWindow.open(map, marker);
  //       });

  //       return marker;
  //     });

  //   // Renderer with dynamic color based on top visible cluster
  //   const renderer = {
  //     render: ({ position, markers }) => {
  //       const radius = 28;
  //       const total = markers.reduce((sum, m) => sum + (m.remainingOpportunity || 0), 0);
  //       const text = `$${formatCash(total)}`;

  //       const percent = (total / topSalesInView) * 100;

  //       let color;
  //       if (percent <= 25) color = '#fff176';       // Yellow
  //       else if (percent <= 50) color = '#ffa726';  // Orange
  //       else if (percent <= 75) color = '#feb6b6';  // Coral Red
  //       else color = '#e53e3e';                     // Deep Red

  //       const svg = `
  //       <svg xmlns="http://www.w3.org/2000/svg" width="${radius * 2}" height="${radius * 2}">
  //         <circle cx="${radius}" cy="${radius}" r="${radius}" fill="${color}" />
  //         <text x="50%" y="50%" text-anchor="middle" dy=".3em"
  //               fill="black" font-size="13" font-family="Arial" font-weight="bold">
  //           ${text}
  //         </text>
  //       </svg>`;

  //       const encoded = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;

  //       return new google.maps.Marker({
  //         position,
  //         icon: {
  //           url: encoded,
  //           scaledSize: new google.maps.Size(radius * 2, radius * 2),
  //           anchor: new google.maps.Point(radius, radius),
  //         },
  //       });
  //     },
  //   };

  //   const clusterer = new MarkerClusterer({
  //     map,
  //     markers,
  //     renderer,
  //     onClusterClick: (event) => {
  //       const total = event.markers.reduce((sum, m) => sum + (m.remainingOpportunity || 0), 0);
  //       infoWindow.setContent(`<b>Total Value:</b> $${formatCash(total)}`);
  //       infoWindow.setPosition(event.cluster.position);
  //       infoWindow.open(event.map);
  //     },
  //     algorithmOptions: {
  //       maxZoom: 14,
  //       radius: 60,
  //     },
  //   });

  //   map._markers = markers;
  //   map._markerClusterer = clusterer;

  //   // Legend setup
  //   const legend = document.getElementById("legend");
  //   if (legend) {
  //     map.controls[google.maps.ControlPosition.RIGHT_BOTTOM].push(legend);
  //   }

  //   // Track top visible value and refresh clusters
  //   google.maps.event.addListener(map, 'idle', () => {
  //     const bounds = map.getBounds();
  //     const visibleMarkers = markers.filter(marker => bounds?.contains(marker.getPosition()));
  //     const maxInView = visibleMarkers.reduce((max, m) =>
  //       m.remainingOpportunity > max ? m.remainingOpportunity : max, 0
  //     );
  //     topSalesInView = maxInView || 1;
  //     clusterer.repaint(); // refresh with new top context
  //   });
  // };


  // const initMap = async (map) => {
  //   if (!window.google || !Array.isArray(doctorsArray)) return;

  //   const centerCoords = getCenterCoordinate(doctorsArray);
  //   map.setCenter(centerCoords);
  //   map.setZoom(5);
  //   map.setOptions({ scrollwheel: true });


  //   if (map._markerClusterer) {
  //     map._markerClusterer.clearMarkers();
  //     map._markerClusterer = null;
  //   }
  //   if (map._markers) {
  //     map._markers.forEach(marker => marker.setMap(null));
  //     map._markers = [];
  //   }

  //   const infoWindow = new google.maps.InfoWindow();

  //   const icon = {
  //     path: google.maps.SymbolPath.CIRCLE,
  //     scale: 20,
  //     fillColor: '#fdb615',
  //     fillOpacity: 1,
  //     strokeWeight: 0,
  //     strokeColor: '#333',
  //   };

  //   const uniqueDoctors = [];
  //   const seen = new Set();
  //   for (const item of doctorsArray) {
  //     const key = item.npi || item.encrypted_npi;
  //     if (!seen.has(key)) {
  //       seen.add(key);
  //       uniqueDoctors.push(item);
  //     }
  //   }

  //   if (uniqueDoctors.length > 0) {
  //     const centerCoords = getCenterCoordinate(uniqueDoctors);
  //     map.setCenter(centerCoords);
  //   }



  //   const markers = uniqueDoctors
  //     .filter(item => typeof item.latitude === 'number' && typeof item.longitude === 'number')
  //     .map((item) => {
  //       const {
  //         latitude: lat,
  //         longitude: lng,
  //         opportunity_value,
  //         full_name,
  //         location,
  //         npi,
  //         encrypted_npi,
  //       } = item;

  //       const marker = new google.maps.Marker({
  //         position: { lat, lng },
  //         icon,
  //         label: {
  //           text: `$${formatCash(opportunity_value)}`,
  //           color: 'black',
  //           fontSize: '14px',
  //           fontWeight: 'bold',
  //         },
  //         title: full_name,
  //       });

  //       marker.remainingOpportunity = opportunity_value;

  //       marker.addListener('click', () => {
  //         const content = `
  //         <div>
  //           <h4 style="cursor:pointer" onclick="doctorDashboard('${encrypted_npi}', '${npi}')">${full_name}</h4>
  //           <p>${USDollar.format(opportunity_value)}<br>${location}</p>
  //         </div>`;
  //         infoWindow.setContent(content);
  //         infoWindow.open(map, marker);
  //       });

  //       return marker;
  //     });

  //   const renderer = {
  //     render: ({ position, markers }) => {
  //       const radius = 28;
  //       const total = markers.reduce((sum, m) => sum + (m.remainingOpportunity || 0), 0);
  //       const text = `$${formatCash(total)}`;

  //       const svg = `
  //       <svg xmlns="http://www.w3.org/2000/svg" width="${radius * 2}" height="${radius * 2}">
  //         <circle cx="${radius}" cy="${radius}" r="${radius}" fill="#fdb615" />
  //         <text x="50%" y="50%" text-anchor="middle" dy=".3em"
  //               fill="black" font-size="13" font-family="Arial" font-weight="bold">
  //           ${text}
  //         </text>
  //       </svg>
  //     `;

  //       const encoded = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;

  //       return new google.maps.Marker({
  //         position,
  //         icon: {
  //           url: encoded,
  //           scaledSize: new google.maps.Size(radius * 2, radius * 2),
  //           anchor: new google.maps.Point(radius, radius),
  //         },
  //       });
  //     },
  //   };

  //   const clusterer = new MarkerClusterer({
  //     map,
  //     markers,
  //     renderer,
  //     onClusterClick: (event) => {
  //       const total = event.markers.reduce((sum, m) => sum + (m.remainingOpportunity || 0), 0);
  //       infoWindow.setContent(`<b>Total Value:</b> $${formatCash(total)}`);
  //       infoWindow.setPosition(event.cluster.position);
  //       infoWindow.open(event.map);
  //     },
  //     algorithmOptions: {
  //       maxZoom: 14,
  //       radius: 60,
  //     },
  //   });

  //   map._markers = markers;
  //   map._markerClusterer = clusterer;
  //   map.setOptions({ scrollwheel: true });
  // };



  const initMapTrends = (map, mydoctors) => {
    if (!window.google || !Array.isArray(mydoctors)) return;

    const centerCoords = getCenterCoordinate(doctorsArray);
    map.setCenter(centerCoords);
    map.setZoom(5);
    map.setOptions({ scrollwheel: true });

    if (map._markerClusterer) {
      map._markerClusterer.clearMarkers();
      map._markerClusterer = null;
    }
    if (map._markers) {
      map._markers.forEach(marker => marker.setMap(null));
      map._markers = [];
    }

    const infoWindow = new window.google.maps.InfoWindow();

    const uniqueDoctors = [];
    const seen = new Set();
    for (const item of mydoctors) {
      const key = item.npi || item.encrypted_npi;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueDoctors.push(item);
      }
    }

    if (uniqueDoctors.length > 0) {
      const centerCoords = getCenterCoordinate(uniqueDoctors);
      map.setCenter(centerCoords);
    }

    const markers = uniqueDoctors
      .filter(item => typeof item.latitude === 'number' && typeof item.longitude === 'number')
      .map(item => {
        const lat = item.latitude;
        const lng = item.longitude;
        const total_sales_change = item.change;
        const full_name = item.full_name;
        const location = item.location;
        const npi = item.npi;
        const encrypted_npi = item.encrypted_npi;
        const trend_type = item.trend_type;

        const color = trend_type === 'up' ? '#28C76F' : '#EA5455';
        const labelColor = trend_type === 'up' ? 'black' : 'white';
        const label = { text: `$${formatCash(total_sales_change)}`, color: labelColor, fontSize: '14px', fontWeight: 'bold' };

        const icon = {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 20,
          fillColor: color,
          fillOpacity: 1,
          strokeWeight: 0,
          strokeColor: "#333",
        };

        const marker = new window.google.maps.Marker({
          position: { lat, lng },
          icon,
          label,
          title: full_name,
        });

        marker.salesTrends = total_sales_change;

        marker.addListener("click", () => {
          infoWindow.setContent(
            `<div>
              <h4 style="cursor:pointer" onclick="doctorDashboard('${encrypted_npi}', '${npi}')">${full_name}</h4>
              <p>${USDollar.format(total_sales_change)} (${item.percent}%)<br>${location}</p>
            </div>`
          );
          infoWindow.open(map, marker);
        });

        return marker;
      });

    // const renderer = {
    //   render: ({ position, markers }) => {
    //     const radius = 28;
    //     const total = markers.reduce((sum, m) => sum + (m.salesTrends || 0), 0);
    //     const text = `$${formatCash(total)}`;

    //     const svg = `
    //       <svg xmlns="http://www.w3.org/2000/svg" width="${radius * 2}" height="${radius * 2}">
    //         <circle cx="${radius}" cy="${radius}" r="${radius}" fill="#28C76F" />
    //         <text x="50%" y="50%" text-anchor="middle" dy=".3em"
    //               fill="black" font-size="13" font-family="Arial" font-weight="bold">
    //           ${text}
    //         </text>
    //       </svg>
    //     `;

    //     const encoded = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;

    //     return new window.google.maps.Marker({
    //       position,
    //       icon: {
    //         url: encoded,
    //         scaledSize: new window.google.maps.Size(radius * 2, radius * 2),
    //         anchor: new window.google.maps.Point(radius, radius),
    //       },
    //     });
    //   },
    // };

    const renderer = {
      render: ({ position, markers }) => {
        const radius = 28;
        const total = markers.reduce((sum, m) => sum + (m.salesTrends || 0), 0);

        if (total === 0) {
          return new window.google.maps.Marker({
            position,
            visible: false,
          });
        }

        const text = `$${formatCash(total)}`;
        const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${radius * 2}" height="${radius * 2}">
        <circle cx="${radius}" cy="${radius}" r="${radius}" fill="#28C76F" />
        <text x="50%" y="50%" text-anchor="middle" dy=".3em"
              fill="black" font-size="13" font-family="Arial" font-weight="bold">
          ${text}
        </text>
      </svg>
    `;
        const encoded = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;

        return new window.google.maps.Marker({
          position,
          icon: {
            url: encoded,
            scaledSize: new window.google.maps.Size(radius * 2, radius * 2),
            anchor: new window.google.maps.Point(radius, radius),
          },
        });
      },
    };



    const clusterer = new MarkerClusterer({
      map,
      markers,
      renderer,
      onClusterClick: (event) => {
        const markers = event?.markers;

        if (!Array.isArray(markers) || markers.length === 0) {
          infoWindow.setContent(`<b>No data available for this cluster.</b>`);
          infoWindow.setPosition(event?.cluster?.position || null);
          infoWindow.open(event?.map);
          return;
        }

        const total = markers.reduce((sum, m) => sum + (m.salesTrends || 0), 0);
        infoWindow.setContent(`<b>Total Change:</b> $${formatCash(total)}`);
        infoWindow.setPosition(event.cluster.position);
        infoWindow.open(event.map);
      },

      algorithmOptions: {
        maxZoom: 14,
        radius: 60,
      },
    });

    map._markers = markers;
    map._markerClusterer = clusterer;
    map.setOptions({ scrollwheel: true });
  }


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

  const trendsCache = useRef({})
  const handleTabChange = async (event, newValue) => {
    setTabValue(newValue)
    if (newValue === 'trends') {
      if (trendsCache.current[compareType]) {
        myDoctors.setMyDoctors(trendsCache.current[compareType])
      } else {
        const response = await myDoctors.fetchFilteredMyDoctorsWithSalesTrends(compareType)
        if (response?.data) {
          trendsCache.current[compareType] = response.data
          myDoctors.setMyDoctors(response.data)
        }
      }
    }
    if (newValue === 'opportunity') {
      setCompareType('yoy')
      if (myDoctors.myDoctors) {
        myDoctors.setMyDoctors(myDoctors.myDoctors)
      }
    }
  }

  const handleCompareChange = async (event) => {
    const newCompareType = event.target.value
    setCompareType(newCompareType)
    if (tabValue === 'trends') {
      if (trendsCache.current[newCompareType]) {
        myDoctors.setMyDoctors(trendsCache.current[newCompareType])
      } else {
        const response = await myDoctors.fetchFilteredMyDoctorsWithSalesTrends(newCompareType)
        if (response?.data) {
          trendsCache.current[newCompareType] = response.data
          myDoctors.setMyDoctors(response.data)
        }
      }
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
      sx={{ my: 3, display: 'flex', gap: 4, cursor: 'pointer', alignItems: 'center' }}
    >
      <Box sx={{ textAlign: 'center', mb: 2 }}>
        <img width={28} height={28} src='/images/pages/user-doctor-black.svg' alt='Doctor' />
        <Typography sx={{ mt: 1, fontWeight: '700', fontSize: 14, lineHeight: 1 }}>Fusion</Typography>
      </Box>
      <Box>
        <Typography sx={{
          fontSize: 16, fontWeight: 600, cursor: 'pointer', lineHeight: 1, ':hover': {
            color: '#fdb615'
          },
        }} >{doctor.full_name}</Typography>
        <Typography sx={{ fontSize: 14, lineHeight: 1 }}>{doctor.primary_soc_name}</Typography>
        {isTrend ? (
          <Typography sx={{ fontSize: 14, fontWeight: '700', lineHeight: 1, color: doctor.trend_type === 'up' ? '#28C76F' : '#EA5455' }}>
            ${doctor.change} ({doctor.percent}%)
          </Typography>
        ) : (
          <Typography sx={{ fontSize: 14, fontWeight: '700', color: '#FF0000', lineHeight: 1 }}>
            ${doctor.opportunity_value} / year
          </Typography>
        )}
      </Box>
      <Box sx={{ marginLeft: 'auto' }}>
        <IconButton >
          <Icon icon="mdi:eye-outline" color={'#000'} fontSize={20} onClick={() => doctorDashboard(doctor?.encrypted_npi, doctor?.npi)} />
        </IconButton>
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
          {isLoaded && (
            <Box sx={{ width: '100%', height: '100vh', position: 'relative' }}>
              <Box
                sx={{
                  visibility: tabValue === 'opportunity' ? 'visible' : 'hidden',
                  pointerEvents: tabValue === 'opportunity' ? 'auto' : 'none',
                  width: '100%',
                  height: '100%',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  zIndex: tabValue === 'opportunity' ? 2 : 1,
                  transition: 'visibility 0.2s',
                }}
              >
                <GoogleMap
                  onLoad={mapInstance => {
                    mapARef.current = mapInstance
                    if (doctorsArray.length > 0) {
                      initMap(mapInstance, doctorsArray)
                    }
                  }}
                  mapContainerStyle={{ height: '100vh', width: '100%' }}
                  center={centerCoords}
                  zoom={4}
                />
                <div id="legend" style={{
                  background: 'white',
                  padding: '10px',
                  fontSize: '12px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  lineHeight: '1.5',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
                  margin: '10px'
                }}>
                  <strong>Sales Growth Opportunity</strong>
                  <div><span style={{ background: '#e53e3e', width: 12, height: 12, display: 'inline-block', marginRight: 4 }}></span> Top 25% (75–100%)</div>
                  <div><span style={{ background: '#feb6b6', width: 12, height: 12, display: 'inline-block', marginRight: 4 }}></span> High (50–75%)</div>
                  <div><span style={{ background: '#ffa726', width: 12, height: 12, display: 'inline-block', marginRight: 4 }}></span> Medium (25–50%)</div>
                  <div><span style={{ background: '#fff176', width: 12, height: 12, display: 'inline-block', marginRight: 4 }}></span> Low (0–25%)</div>
                </div>

              </Box>
              <Box
                sx={{
                  visibility: tabValue === 'trends' ? 'visible' : 'hidden',
                  pointerEvents: tabValue === 'trends' ? 'auto' : 'none',
                  width: '100%',
                  height: '100%',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  zIndex: tabValue === 'trends' ? 2 : 1,
                  transition: 'visibility 0.2s',
                }}
              >
                <GoogleMap
                  onLoad={mapInstance => {
                    mapBRef.current = mapInstance
                    if (doctorsArray.length > 0) {
                      initMapTrends(mapInstance, doctorsArray)
                    }
                  }}
                  mapContainerStyle={{ height: '100vh', width: '100%' }}
                  center={centerCoords}
                  zoom={4}
                />
              </Box>
            </Box>
          )}
        </Grid>
      </Grid>
    </div>
  )
}

export default myDoctor