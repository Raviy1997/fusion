import React, { forwardRef, useRef, useState } from 'react'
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


const AvailableForsalePdfContent = (({ responseData, isFirstPage }) => {

    const border = {
        border: '1px solid #ddd',
        padding: '10px 10px',
        minWidth: 100
    };

    const heading = {
        fontWeight: 600,
        fontSize: 22,
        textAlign: 'center',
        marginBottom: 10
    };

    const headingH4 = {
        fontWeight: 600,
        fontSize: 18,
        textAlign: 'center',
        marginBottom: 10
    };

    const headingH5 = {
        fontWeight: 600,
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 10
    };
    const tableContent = {
        width: '90%', borderCollapse: 'collapse', margin: ' 30px auto 30px', border: '1px solid #ddd', textAlign: 'left'
    };
    const tableHeader = {
        width: '85%',
        margin: ' 10px auto 30px', paddingBottom: 4

    }

    const p = {
        fontSize: '14px',
        fontWeight: 400,
        margin: 0
    };

    const table = {
        width: '100%',
        maxWidth: '900px',
        padding: '20px',
        background: '#fff',
        margin: 'auto',
        borderRadius: '8px'
    };


    const Icons = { color: 'inherit', marginLeft: '30px' }

    const socialIcons = {
        width: '90%', borderCollapse: 'collapse', margin: ' 30px auto 0px', textAlign: 'right'
    };

    const products = responseData?.products || []

    return (
        // <div>
        //     <table style={table} >
        //         <tbody>
        //             <tr>
        //                 <td>
        //                     <table style={tableHeader} className="tableHeader">
        //                         <tbody>
        //                             <tr>
        //                                 <td>
        //                                     <h1 style={heading}>Fusion Orthopedics</h1>
        //                                     <h4 style={headingH4}>Available For Sale</h4>
        //                                     <h5 style={headingH5}>Fusion Inventory</h5>
        //                                 </td>
        //                             </tr>
        //                         </tbody>
        //                     </table>
        //                     <table style={tableContent} className="tableContent">
        //                         <tbody>
        //                             <tr>
        //                                 <th style={border}>PART #</th>
        //                                 <th style={border}>DESCRIPTION</th>
        //                                 <th style={border}>QUANTITY</th>
        //                             </tr>
        //                             {products?.map((item, index) => (
        //                                 <tr key={index}>
        //                                     <td style={border}><p>{item?.part_number}</p></td>
        //                                     <td style={border}><p>{item?.description}</p></td>
        //                                     <td style={border}><p>{item?.qty}</p></td>
        //                                 </tr>
        //                             ))}
        //                         </tbody>
        //                     </table>
        //                 </td>
        //             </tr>
        //         </tbody>
        //     </table>

        // </div >
        <div>
            <table style={table}>
                <tbody>
                    <tr>
                        <td>
                            {isFirstPage && (
                                <table style={tableHeader} className="tableHeader">
                                    <tbody>
                                        <tr>
                                            <td>
                                                <h1 style={heading}>Fusion Orthopedics</h1>
                                                <h4 style={headingH4}>Available For Sale</h4>
                                                <h5 style={headingH5}>Fusion Inventory</h5>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            )}

                            <table style={tableContent} className="tableContent">
                                <tbody>
                                    {isFirstPage && (
                                        <tr>
                                            <th style={border}>PART #</th>
                                            <th style={border}>DESCRIPTION</th>
                                            <th style={border}>QUANTITY</th>
                                        </tr>
                                    )}
                                    {products.map((item, index) => (
                                        <tr key={index}>
                                            <td style={border}><p>{item?.part_number}</p></td>
                                            <td style={border}><p>{item?.description}</p></td>
                                            <td style={border}><p>{item?.qty}</p></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    )
})

export default AvailableForsalePdfContent
