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
        border: '1px solid #ddd',
        padding: '15px 10px',
minWidth:75
    };
    const th = {
        padding: '15px 10px',fontSize: '12px',
minWidth:75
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
        fontWeight: 500,
        fontSize: 22,
        textAlign: 'center'
    };

     const headingH4 = {
        fontWeight: 500,
        fontSize: 18,
        textAlign: 'center',
        marginBottom:10
    };

       const headingH5 = {
        fontWeight: 500,
        fontSize: 16,
        textAlign: 'center',
        marginBottom:10
    };


   const tableContent = {
        width: '100%', borderCollapse: 'collapse', margin: '0px auto 30px', border: '1px  solid #ddd',textAlign:'left' , fontSize:12
    };

     const tableContentSec = {
        width: '95%', margin: '0px auto 30px',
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
        maxWidth: '85%',
        margin: 'auto',
    };

    const mainSection = {
        width: '100%',borderCollapse: 'collapse',
    };

   const Icons =  {color:'inherit',marginLeft:'20px'}

    const socialIcons = {
        width: '95%', borderCollapse: 'collapse', margin: ' 30px auto 0px',textAlign:'right'
    };
    const orderPreviewSoData = orderPreview?.so || '';

    return (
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
                            <table style={tableHeader} className="tableHeader">
                                <tbody> 
                                    <tr>
                                        <td >
                                            <h1 style={heading}>Fusion Orthopedics</h1>
                                           <h4 style={headingH4}>Sales Commission Summary</h4>
                                           <h5 style={headingH5}>05-01-2025 to 05-31-2025</h5>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                            
                            <div style={tableContentSec} className='tableContentSec'>
                            <table style={tableContent} className="tableContent">
                                <thead style={headerbg}>
                                     <tr>
                                        <th style={th}>SO#</th>
                                        <th style={th}>DOCTOR</th>
                                         <th style={th}>CUSTOMER</th>
                                        <th style={th}>CUST. PO </th>
                                          <th style={th}>SALES</th>
                                         <th style={th}>TRAY NO.</th>
                                         <th style={th}>DATE COMPLETED</th>
                                         <th style={th}>QUANTITY</th>
                                        <th style={th}>TOTAL PRICE</th>
                                    </tr>
                                    </thead>
                                <tbody>
                                      <tr>
                                            <td style={border}><p style={textOrg}>P-15828 </p></td>
                                            <td style={border}><p style={textOrg}>PAUL GOODMAN</p></td>
                                            <td style={border}><p style={textOrg}>Ravine Way Surgery Center</p></td>
                                            <td style={border}><p style={textOrg}>42425-Fusion-24609 </p></td>
                                           <td style={{ ...border, ...verticalAlign }}><p style={textOrg}>Joe Long </p>
                                              <p>CD-FT-3025 - Driver Torx FT 2.5mm </p>
                                               <p> FX-FT-3530 - Fully Threaded Compression Screw FT 3.5mm x 30mm</p>
                                                <p>CD-FX-0409 - K-Wire Double Ended 0.9mm</p>
                                                <p>CD-FT-3035 - Driver Torx FT 3.5mm</p>
                                                <p> CD-FT-1021 - Calibrated Drill FT Cannulated 2.1mm</p>
                                                <p>  CD-FT-1017 - Calibrated Drill FT Cannulated 1.7mm</p>
                                                 <p>CD-FX-0011 - K-wire 1.1mm</p>

                                            </td>
                                            <td style={border}><p style={textOrg}>FT-35-48 </p></td>
                                            <td style={border}><p style={textOrg}>2025-05-01 </p></td>
                                            <td style={{ ...border, ...verticalAlign }}><p style={textOrg}>Fulfilled </p>
                                            <p>1 ea</p>
                                             <p>1 ea </p>
                                            <p>1 ea</p>
                                             <p>1 ea</p>
                                             <p>1 ea</p>
                                              <p>1 ea</p>
                                              <p>1 ea</p>
                                               <p>1 ea</p>
                                            
                                            </td>
                                           <td style={{ ...border, ...verticalAlign }}><p style={textOrg}>$$1,160.00</p>
                                            <p>$150.00</p> 
                                             <p>$250.00</p>
                                             <p>$30.00</p>
                                             <p>$150.00</p>
                                             <p>$150.00 </p>
                                             <p>$250.00</p>
                                            <p> $150.00</p>
                                             <p>$30.00</p>
                                            
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style={border}><p style={textOrg}>P-15828 </p></td>
                                            <td style={border}><p style={textOrg}>PAUL GOODMAN</p></td>
                                            <td style={border}><p style={textOrg}>Ravine Way Surgery Center</p></td>
                                            <td style={border}><p style={textOrg}>42425-Fusion-24609 </p></td>
                                            <td style={{ ...border, ...verticalAlign }}><p style={textOrg}>Joe Long </p>
                                              <p>CD-FT-3025 - Driver Torx FT 2.5mm </p>
                                               <p> FX-FT-3530 - Fully Threaded Compression Screw FT 3.5mm x 30mm</p>
                                                <p>CD-FX-0409 - K-Wire Double Ended 0.9mm</p>
                                                <p>CD-FT-3035 - Driver Torx FT 3.5mm</p>
                                                <p> CD-FT-1021 - Calibrated Drill FT Cannulated 2.1mm</p>
                                                <p>  CD-FT-1017 - Calibrated Drill FT Cannulated 1.7mm</p>
                                                 <p>CD-FX-0011 - K-wire 1.1mm</p>

                                            </td>
                                            <td style={border}><p style={textOrg}>FT-35-48 </p></td>
                                            <td style={border}><p style={textOrg}>2025-05-01 </p></td>
                                          <td style={{ ...border, ...verticalAlign }}><p style={textOrg}>Fulfilled </p>
                                            <p>1 ea</p>
                                             <p>1 ea </p>
                                            <p>1 ea</p>
                                             <p>1 ea</p>
                                             <p>1 ea</p>
                                              <p>1 ea</p>
                                              <p>1 ea</p>
                                               <p>1 ea</p>
                                            
                                            </td>
                                           <td style={{ ...border, ...verticalAlign }}><p style={textOrg}>$$1,160.00</p>
                                            <p>$150.00</p> 
                                             <p>$250.00</p>
                                             <p>$30.00</p>
                                             <p>$150.00</p>
                                             <p>$150.00 </p>
                                             <p>$250.00</p>
                                            <p> $150.00</p>
                                             <p>$30.00</p>
                                            
                                            </td>
                                        </tr>
                                </tbody>
                                <tfoot>
                                    <tr> 
                                        <td colSpan={8} style={border }><p style={textOrg}><b>Grand Total :</b> </p> </td>
                                        <td style={border }><p style={textOrg}><b> $616,485.10</b> </p> </td>
                                        </tr>
                                          <tr> 
                                        <td colSpan={9} style={border }><p style={textOrg}><b>Commission Total: </b></p> </td>
                                        </tr>

                                </tfoot>
                            </table>
                            </div>
                       
            </Card>
            
        </div >
    )
})

export default PdfContent
