import React, { forwardRef,  useState } from 'react'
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
const PdfContent = forwardRef(({ orderPreview, fusionAddress }, ref) => {

    const border = {
        border: '2px solid #ddd',
        padding: '15px 10px',
minWidth:75
    };
    const th = {
        padding: '15px 10px',fontSize: '12px',
minWidth:75, textTransform: 'uppercase'
    };

 const headerbg = {
        background: '#000',
       color:'#fff'

    };

     const verticalAlign = {
      verticalAlign:'baseline'

    };

 const textOrg = {
       color:' #fcb63a'
    };
  
    const heading = {
        fontWeight: 600,
        fontSize: 22,
        textAlign: 'center'
    };

     const headingH4 = {
        fontWeight: 600,
        fontSize: 18,
        textAlign: 'center',
        marginBottom:10
    };

       const headingH5 = {
        fontWeight: 600,
        fontSize: 16,
        textAlign: 'center',
        marginBottom:10
    };


    const tableContent = {
        width: '95%', borderCollapse: 'collapse', margin: ' 30px auto 30px', border: '1px  solid #ddd',textAlign:'left' , fontSize:12
    };

    const tableHeader = {
        width: '85%',
        margin: ' 10px auto 30px', paddingBottom: 4

    }

    const p = {
        fontSize: '12px',
        fontWeight: 400,
        margin: 0
    };
    const table = {
        width: '100%',
        maxWidth: '1100px',
        padding: '20px',
        background: '#fff',
        margin: 'auto',
        borderRadius: '8px'
    };


   const Icons =  {color:'inherit',marginLeft:'30px'}

    const socialIcons = {
        width: '90%', borderCollapse: 'collapse', margin: ' 30px auto 0px',textAlign:'right'
    };
    const orderPreviewSoData = orderPreview?.so || '';

    return (
        <div ref={ref}>
            <table style={table} >
                <tbody>
                    <tr>
                        <td>                           
                            <table style={tableHeader} className="tableHeader">
                                <tbody> 
                                    <tr>
                                        <td >
                                            <h1 style={heading}>Fusion Orthopedics</h1>
                                           <h4 style={headingH4}>Itemized Sales Report</h4>
                                           <h5 style={headingH5}>05-01-2025 to 05-31-2025</h5>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                            <table style={tableContent} className="tableContent">
                                <thead style={headerbg}>
                                     <tr>
                                        <th style={th}>Facility</th>
                                        <th style={th}>Facility PО #</th>
                                         <th style={th}>Type </th>
                                        <th style={th}>SO #</th>
                                          <th style={th}>Item Number</th>
                                         <th style={th}>Description</th>
                                         <th style={th}>DATE</th>
                                         <th style={th}>Qty</th>
                                          <th style={th}>Unit Price</th>
                                        <th style={th}>TOTAL</th>
                                        <th style={th}>Sales Rep</th>
                                         <th style={th}>Physician</th>
                                    </tr>
                                    </thead>
                                <tbody>
                                      <tr>
                                            <td style={border}><p style={textOrg}>AFFINITY SURGERY CENTERFINITY</p></td>
                                             <td style={border}><p style={textOrg}>6231</p></td>
                                            <td style={border}><p style={textOrg}>Invoice</p></td>
                                            <td style={border}><p style={textOrg}>P-CD-FX-0011</p></td>
                                            <td style={border}><p style={textOrg}>CD-FX-0011</p></td>
                                            <td style={border}><p style={textOrg}>K-wire 11mm</p></td>
                                            <td style={border}><p style={textOrg}>2025-02-06  </p></td>
                                            <td style={border}><p style={textOrg}>02</p>                                            </td>
                                            <td style={border}><p style={textOrg}> $15.00</p></td>
                                            <td style={border}><p style={textOrg}> $30.00 </p></td>
                                             <td style={border}><p style={textOrg}>Gemma Lonzame</p> </td>
                                            <td style={border}><p style={textOrg}>GEORGE GLUCK</p> </td>
                                        </tr>
                                         <tr>
                                            <td style={border}><p style={textOrg}>AFFINITY SURGERY CENTERFINITY</p></td>
                                             <td style={border}><p style={textOrg}>6231</p></td>
                                            <td style={border}><p style={textOrg}>Invoice</p></td>
                                            <td style={border}><p style={textOrg}>P-CD-FX-0011</p></td>
                                            <td style={border}><p style={textOrg}>CD-FX-0011</p></td>
                                            <td style={border}><p style={textOrg}>K-wire 11mm</p></td>
                                            <td style={border}><p style={textOrg}>2025-02-06  </p></td>
                                            <td style={border}><p style={textOrg}>02</p>                                            </td>
                                            <td style={border}><p style={textOrg}> $15.00</p></td>
                                            <td style={border}><p style={textOrg}> $30.00 </p></td>
                                            <td style={border}><p style={textOrg}>Gemma Lonzame</p> </td>
                                            <td style={border}><p style={textOrg}>GEORGE GLUCK</p> </td>
                                        </tr>
                                         <tr>
                                            <td style={border}><p style={textOrg}>AFFINITY SURGERY CENTERFINITY</p></td>
                                             <td style={border}><p style={textOrg}>6231</p></td>
                                            <td style={border}><p style={textOrg}>Invoice</p></td>
                                            <td style={border}><p style={textOrg}>P-CD-FX-0011</p></td>
                                            <td style={border}><p style={textOrg}>CD-FX-0011</p></td>
                                            <td style={border}><p style={textOrg}>K-wire 11mm</p></td>
                                            <td style={border}><p style={textOrg}>2025-02-06  </p></td>
                                            <td style={{ ...border, ...verticalAlign }}><p style={textOrg}>02</p>                                            </td>
                                            <td style={border}><p style={textOrg}> $15.00</p></td>
                                            <td style={border}><p style={textOrg}> $30.00 </p></td>
                                            <td style={border}><p style={textOrg}>Gemma Lonzame</p> </td>
                                            <td style={border}><p style={textOrg}>GEORGE GLUCK</p> </td>
                                        </tr>
                                         <tr>
                                            <td style={border}><p style={textOrg}>AFFINITY SURGERY CENTERFINITY</p></td>
                                             <td style={border}><p style={textOrg}>6231</p></td>
                                            <td style={border}><p style={textOrg}>Invoice</p></td>
                                            <td style={border}><p style={textOrg}>P-CD-FX-0011</p></td>
                                            <td style={border}><p style={textOrg}>CD-FX-0011</p></td>
                                            <td style={border}><p style={textOrg}>K-wire 11mm</p></td>
                                            <td style={border}><p style={textOrg}>2025-02-06  </p></td>
                                            <td style={{ ...border, ...verticalAlign }}><p style={textOrg}>02</p>                                            </td>
                                            <td style={border}><p style={textOrg}> $15.00</p></td>
                                            <td style={border}><p style={textOrg}> $30.00 </p></td>
                                            <td style={border}><p style={textOrg}>Gemma Lonzame</p> </td>
                                            <td style={border}><p style={textOrg}>GEORGE GLUCK</p> </td>
                                        </tr>
                                        
                                </tbody>
                           
                            </table>
                        </td>
                    </tr>
                </tbody>
            </table>
            
        </div >
    )
})

export default PdfContent
