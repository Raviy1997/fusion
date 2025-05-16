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
    };
    const th = {
        padding: '10px 10px',fontSize: '12px',
minWidth:75
    };

     const td = {
        padding: '10px 10px',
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
        width: '95%', borderCollapse: 'collapse', margin: ' 30px auto 30px',textAlign:'left' , fontSize:12,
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
        color:'#000',
        background: '#fff',
        margin: 'auto',
        borderRadius: '8px'
    };


   const Icons =  {color:'inherit',marginLeft:'20px'}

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
                                           <h4 style={headingH4}>Sales Commission Summary</h4>
                                           <h5 style={headingH5}>05-01-2025 to 05-31-2025</h5>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                            </td>
                            </tr>
                            <tr>
                        <td> 
                            <div className='tableContentSec'>
                            <table style={tableContent} className="tableContent">
                                <thead style={headerbg}>
                                     <tr >
                                        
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
                                <tbody style={border}>
                                      <tr>
                                            <td  style={td }><p style={textOrg}>P-15828 </p></td>
                                            <td  style={td }><p style={textOrg}>PAUL GOODMAN</p></td>
                                            <td style={td }><p style={textOrg}>Ravine Way Surgery Center</p></td>
                                            <td  style={td }><p style={textOrg}>42425-Fusion-24609 </p></td>
                                           <td  style={td }><p style={textOrg}>Joe Long </p>
                                            </td>
                                            <td  style={td }><p style={textOrg}>FT-35-48 </p></td>
                                            <td  style={td }><p style={textOrg}>2025-05-01 </p></td>
                                            <td  style={td }><p style={textOrg}>Fulfilled </p>
                                            </td>
                                           <td style={td }><p style={textOrg}>$$1,160.00</p>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td colSpan={4} style={td }></td>
                                             <td colSpan={3} style={td }><p>CD-FT-3025 - Driver Torx FT 2.5mm </p></td>
                                              <td style={td }><p>1 ea </p></td>
                                               <td style={td }><p>$150.00</p></td>
                                        </tr>
                                         <tr>
                                            <td colSpan={4}  style={td }></td>
                                             <td colSpan={3} style={td }> <p> FX-FT-3530 - Fully Threaded Compression Screw FT 3.5mm x 30mm</p></td>
                                              <td style={td }> <p>1 ea </p></td>
                                               <td style={td }><p>$250.00</p></td>
                                        </tr>
                                         <tr>
                                            <td colSpan={4} style={td }></td>
                                             <td colSpan={3} style={td }> <p>CD-FX-0409 - K-Wire Double Ended 0.9mm</p></td>
                                              <td style={td }> <p>1 ea </p></td>
                                               <td style={td }><p>$30.00</p></td>
                                        </tr>
                                         <tr>
                                            <td colSpan={4} style={td }></td>
                                             <td colSpan={3} style={td }><p>CD-FT-3035 - Driver Torx FT 3.5mm</p></td>
                                              <td style={td }> <p>1 ea </p></td>
                                               <td style={td }><p>$150.00</p></td>
                                        </tr>
                                         <tr>
                                            <td colSpan={4} style={td }></td>
                                             <td colSpan={3} style={td }> <p> CD-FT-1021 - Calibrated Drill FT Cannulated 2.1mm</p></td>
                                              <td style={td }> <p>1 ea </p></td>
                                               <td style={td }><p>$150.00</p></td>
                                        </tr>
                                         <tr>
                                            <td colSpan={4} style={td }></td>
                                             <td colSpan={3} style={td }> <p>  CD-FT-1017 - Calibrated Drill FT Cannulated 1.7mm</p></td>
                                              <td style={td }> <p>1 ea </p></td>
                                               <td style={td }><p>$250.00</p></td>
                                        </tr>
                                         <tr>
                                            <td colSpan={4} style={td }></td>
                                             <td colSpan={3} style={td }> <p>CD-FX-0011 - K-wire 1.1mm</p></td>
                                              <td style={td}> <p>1 ea </p></td>
                                               <td style={td }><p>$150.00</p></td>
                                        </tr>

                                </tbody>
                                 <tbody style={border}>
                                      <tr>
                                            <td  style={td }><p style={textOrg}>P-15828 </p></td>
                                            <td  style={td }><p style={textOrg}>PAUL GOODMAN</p></td>
                                            <td style={td }><p style={textOrg}>Ravine Way Surgery Center</p></td>
                                            <td  style={td }><p style={textOrg}>42425-Fusion-24609 </p></td>
                                           <td  style={td }><p style={textOrg}>Joe Long </p>
                                            </td>
                                            <td  style={td }><p style={textOrg}>FT-35-48 </p></td>
                                            <td  style={td }><p style={textOrg}>2025-05-01 </p></td>
                                            <td  style={td }><p style={textOrg}>Fulfilled </p>
                                            </td>
                                           <td style={td }><p style={textOrg}>$$1,160.00</p>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td colSpan={4} style={td }></td>
                                             <td colSpan={3} style={td }><p>CD-FT-3025 - Driver Torx FT 2.5mm </p></td>
                                              <td style={td }><p>1 ea </p></td>
                                               <td style={td }><p>$150.00</p></td>
                                        </tr>
                                         <tr>
                                            <td colSpan={4}  style={td }></td>
                                             <td colSpan={3} style={td }> <p> FX-FT-3530 - Fully Threaded Compression Screw FT 3.5mm x 30mm</p></td>
                                              <td style={td }> <p>1 ea </p></td>
                                               <td style={td }><p>$250.00</p></td>
                                        </tr>
                                         <tr>
                                            <td colSpan={4} style={td }></td>
                                             <td colSpan={3} style={td }> <p>CD-FX-0409 - K-Wire Double Ended 0.9mm</p></td>
                                              <td style={td }> <p>1 ea </p></td>
                                               <td style={td }><p>$30.00</p></td>
                                        </tr>
                                         <tr>
                                            <td colSpan={4} style={td }></td>
                                             <td colSpan={3} style={td }><p>CD-FT-3035 - Driver Torx FT 3.5mm</p></td>
                                              <td style={td }> <p>1 ea </p></td>
                                               <td style={td }><p>$150.00</p></td>
                                        </tr>
                                         <tr>
                                            <td colSpan={4} style={td }></td>
                                             <td colSpan={3} style={td }> <p> CD-FT-1021 - Calibrated Drill FT Cannulated 2.1mm</p></td>
                                              <td style={td }> <p>1 ea </p></td>
                                               <td style={td }><p>$150.00</p></td>
                                        </tr>
                                         <tr>
                                            <td colSpan={4} style={td }></td>
                                             <td colSpan={3} style={td }> <p>  CD-FT-1017 - Calibrated Drill FT Cannulated 1.7mm</p></td>
                                              <td style={td }> <p>1 ea </p></td>
                                               <td style={td }><p>$250.00</p></td>
                                        </tr>
                                         <tr>
                                            <td colSpan={4} style={td }></td>
                                             <td colSpan={3} style={td }> <p>CD-FX-0011 - K-wire 1.1mm</p></td>
                                              <td style={td}> <p>1 ea </p></td>
                                               <td style={td }><p>$150.00</p></td>
                                        </tr>

                                </tbody>
                                <tfoot style={border}>
                                    <tr> 
                                        <td colSpan={8}  style={td }><p style={textOrg}><b>Grand Total :</b> </p> </td>
                                        <td style={td }><p style={textOrg}><b> $616,485.10</b> </p> </td>
                                        </tr>
                                          <tr> 
                                        <td colSpan={9} style={td }><p style={textOrg}><b>Commission Total: </b></p> </td>
                                        </tr>

                                </tfoot>
                            </table>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
            
        </div >
    )
})

export default PdfContent
