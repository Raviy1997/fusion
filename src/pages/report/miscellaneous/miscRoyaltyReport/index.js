import React, { forwardRef, useEffect, useRef, useState } from 'react'
import { format } from 'date-fns';
import { styled } from '@mui/material/styles'
import { Icon } from '@iconify/react'
import {
    Box, Button, Card, CardContent,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    ListItemIcon,
    TextField,
    ListItemText,
    FormControl,
    FormLabel,
    FormControlLabel,
    IconButton, Menu, MenuItem, Typography
} from '@mui/material'


const royaltyReport = forwardRef(({ orderPreview, fusionAddress }, ref) => {

    const border = {
        border: '1px solid #ddd',
        padding: '10px 10px',minWidth:75,
        fontSize:12,fontWeight:400,color:'#fdb615',lineHeight:1.5
    };

    
    const th = {
        border: '1px solid #ddd',
        padding: '10px 10px',minWidth:75,
        fontSize:14,fontWeight:600,lineHeight:1.5 
    };
 
    const tableContentSec = {
        width: '95%', margin: '0px auto 30px',
    };


    const tableContent = {
        width: '100%', borderCollapse: 'collapse', margin: ' 30px auto 30px', border: '1px solid #ddd', textAlign: 'left'
    };

    const p = {
        fontSize: '12px',
        fontWeight: 400,
        margin: 0
    };
    const table = {
        width: '100%',
        maxWidth: '75%',
        margin: 'auto',
    };

 const center = {
       textAlign:'center'
    };

     const textBlue = {
      color:'#013047'
    };

     const bgBlue = {
       background:'#013047'
    };
     const bgOrange = {
       background:'#fdb615'
    };

     const bgLight = {
       background:'#F5F6F4'
    };

     const textWhite = {
      color:'#fff'
    };
    const Icons = { color: 'inherit', marginLeft: '30px' }

    const socialIcons = {
        width: '95%', borderCollapse: 'collapse', margin: '30px auto 0', textAlign: 'right'
    };

    return (
        <>
        <div className='cusPdfBlock' ref={ref}>
                <Card style={table}>
                        <table style={socialIcons}  className="socialIcons pdf">
                                <tbody> 
                                    <tr>
                                        <td>
                                               <a style={Icons} className='Icons' href="#"><Icon icon='mdi:printer-outline' width={20} height={20}></Icon> </a>
                                               <a style={Icons} className='Icons' href="#"><Icon icon='mdi:file-pdf-box' width={20} height={20}></Icon> </a>
                                               <a style={Icons} className='Icons' href="#"><Icon icon='mdi:file-excel' width={20} height={20}></Icon> </a>
                                               <a style={Icons} className='Icons' href="#"><Icon icon='mdi:email' width={20} height={20}></Icon> </a>
                                                 
                                        </td>
                                    </tr>
                            </tbody>
                        </table>    
                          <div style={tableContentSec} className='tableContentSec'>                       
                            <table style={tableContent} className="tableContent">
                                <tbody>
                                    <tr>
                                        <th colSpan={5} style={{ ...th, ...center, ...textBlue }}>BEN WEHRLI Royalty on Invoices Paid Between 05-01-2025 to 05-31-2025</th>
                                         <th colSpan={4} style={{ ...th, ...center, ...textBlue,...bgOrange }}>TOTAL ROYALTY OWED: $1,346.79</th>
                                    </tr>
                                     <tr>
                                        <th  style={{ ...th, ...textWhite, ...bgBlue }}>INV </th>
                                        <th  style={{ ...th, ...textWhite, ...bgBlue }}>INV DATE</th>
                                       <th  style={{ ...th, ...textWhite, ...bgBlue }}>FACILITY</th>
                                        <th  style={{ ...th, ...textWhite, ...bgBlue }}>DOCTOR</th>
                                        <th  style={{ ...th, ...textWhite, ...bgBlue }}>PAID DATE</th>
                                       <th  style={{ ...th, ...textWhite, ...bgBlue }}>PART # </th>
                                      <th  style={{ ...th, ...textWhite, ...bgBlue }}>QTY</th>
                                      <th  style={{ ...th, ...textWhite, ...bgBlue }}>SALES</th>
                                       <th  style={{ ...th, ...textWhite, ...bgBlue }}>ROYALTY</th>

                                    </tr>
                                        <tr>
                                            <td style={{ ...border, ...bgLight}}>P-15685</td>
                                            <td style={{ ...border, ...bgLight}}>04/22/2025</td>
                                            <td style={{ ...border, ...bgLight}}>Blue Mountain Hospital</td>
                                            <td style={{ ...border, ...bgLight}}>TERRY COOK</td>
                                            <td style={{ ...border, ...bgLight}}> 05/01/2025</td>
                                             <td style={border}>SB-MB-1000 - MiniLock Plate SB Left </td>
                                            <td style={border}>1 ea </td>
                                            <td style={border}>$3,700.00</td>
                                            <td style={border}>$55.50</td>
                                        </tr>
                                          <tr>
                                            <td style={{ ...border, ...bgLight}}>P-15685</td>
                                            <td style={{ ...border, ...bgLight}}>04/22/2025</td>
                                            <td style={{ ...border, ...bgLight}}>Blue Mountain Hospital</td>
                                            <td style={{ ...border, ...bgLight}}>TERRY COOK</td>
                                            <td style={{ ...border, ...bgLight}}> 05/01/2025</td>
                                             <td style={border}>SB-MB-1000 - MiniLock Plate SB Left </td>
                                            <td style={border}>1 ea </td>
                                            <td style={border}>$3,700.00</td>
                                            <td style={border}>$55.50</td>
                                        </tr>
                                        <tr>
                                            <td style={{ ...border, ...bgLight}}>P-15685</td>
                                            <td style={{ ...border, ...bgLight}}>04/22/2025</td>
                                            <td style={{ ...border, ...bgLight}}>Blue Mountain Hospital</td>
                                            <td style={{ ...border, ...bgLight}}>TERRY COOK</td>
                                            <td style={{ ...border, ...bgLight}}> 05/01/2025</td>
                                             <td style={border}>SB-MB-1000 - MiniLock Plate SB Left </td>
                                            <td style={border}>1 ea </td>
                                            <td style={border}>$3,700.00</td>
                                            <td style={border}>$55.50</td>
                                        </tr>
                                        <tr>
                                            <td style={{ ...border, ...bgLight}}>P-15685</td>
                                            <td style={{ ...border, ...bgLight}}>04/22/2025</td>
                                            <td style={{ ...border, ...bgLight}}>Blue Mountain Hospital</td>
                                            <td style={{ ...border, ...bgLight}}>TERRY COOK</td>
                                            <td style={{ ...border, ...bgLight}}> 05/01/2025</td>
                                             <td style={border}>SB-MB-1000 - MiniLock Plate SB Left </td>
                                            <td style={border}>1 ea </td>
                                            <td style={border}>$3,700.00</td>
                                            <td style={border}>$55.50</td>
                                        </tr>
                                        <tr>
                                            <td style={{ ...border, ...bgLight}}>P-15685</td>
                                            <td style={{ ...border, ...bgLight}}>04/22/2025</td>
                                            <td style={{ ...border, ...bgLight}}>Blue Mountain Hospital</td>
                                            <td style={{ ...border, ...bgLight}}>TERRY COOK</td>
                                            <td style={{ ...border, ...bgLight}}> 05/01/2025</td>
                                             <td style={border}>SB-MB-1000 - MiniLock Plate SB Left </td>
                                            <td style={border}>1 ea </td>
                                            <td style={border}>$3,700.00</td>
                                            <td style={border}>$55.50</td>
                                        </tr>
                                </tbody>
                            </table>
                            </div> 
                </Card>
            </div>

        </>

            )
})

export default royaltyReport