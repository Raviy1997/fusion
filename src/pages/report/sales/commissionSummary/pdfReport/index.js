import React, { forwardRef, useState } from 'react'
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

const CommissionSummaryPdfContent = ((responseData) => {

    const border = {
        border: '1px solid #ddd',
    };
    const th = {
        padding: '10px 10px', fontSize: '12px',
        minWidth: 75
    };

    const td = {
        padding: '10px 10px',
        minWidth: 75
    };
    const headerbg = {
        background: '#000',
        color: '#fff'

    };

    const verticalAlign = {
        verticalAlign: 'baseline'

    };

    const textOrg = {
        color: ' #fcb63a'
    };

    const heading = {
        fontWeight: 500,
        fontSize: 24.36,
        textAlign: 'center'
    };

    const headingH4 = {
        fontWeight: 500,
        fontSize: 18,
        textAlign: 'center',
        marginBottom: 10
    };

    const headingH5 = {
        fontWeight: 500,
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 10
    };


    const tableContent = {
        width: '95%', borderCollapse: 'collapse', margin: ' 30px auto 30px', textAlign: 'left', fontSize: 12,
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
        padding: '40px 0px 20px',
        color: '#000',
        background: '#fff',
        margin: 'auto',
        borderRadius: '8px'
    };


    const Icons = { color: 'inherit', marginLeft: '20px' }

    const socialIcons = {
        width: '90%', borderCollapse: 'collapse', margin: ' 30px auto 0px', textAlign: 'right'
    };

    const grandTotal = `$${responseData?.responseData?.grand_total_subtotal}`;




    return (
        <div >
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
                                            {responseData?.responseData?.total_dist_status === 'Yes' && responseData?.responseData?.my_role !== 'Sales Rep' && (
                                                <th style={th}>DIST % 1</th>
                                            )}
                                            {responseData?.responseData?.total_rep_status === 'Yes' && (
                                                <th style={th}>REP % 1</th>
                                            )}
                                        </tr>
                                    </thead>
                                    <>
                                        {responseData?.responseData?.reports?.map((report, index) => (
                                            <tbody key={index} style={border}>
                                                <tr>
                                                    <td style={td}><p style={textOrg}>{report.so_num}</p></td>
                                                    <td style={td}><p style={textOrg}>{report.doctor}</p></td>
                                                    <td style={td}><p style={textOrg}>{report.customer}</p></td>
                                                    <td style={td}><p style={textOrg}>{report.customerPo}</p></td>
                                                    <td style={td}><p style={textOrg}>{report.salesman}</p></td>
                                                    <td style={td}><p style={textOrg}>{report.tray_number}</p></td>
                                                    <td style={td}><p style={textOrg}>{report.dateCompleted}</p></td>
                                                    <td style={td}><p style={textOrg}>Fulfilled</p></td>
                                                    <td style={td}><p style={textOrg}>${report.subtotal}</p></td>
                                                </tr>

                                                {report.products.map((product, pIndex) => (
                                                    <tr key={pIndex}>
                                                        <td colSpan={4} style={td}></td>
                                                        <td colSpan={3} style={td}><p>{product.description}</p></td>
                                                        <td style={td}><p>{product.qty} ea</p></td>
                                                        <td style={td}><p>${product.unit_price}</p></td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        ))}

                                        <tfoot style={border}>
                                            <tr>
                                                <td colSpan={8} style={td}>
                                                    <p style={textOrg}><b>Grand Total :</b></p>
                                                </td>
                                                <td style={td}>
                                                    <p style={textOrg}><b>${grandTotal}</b></p>
                                                </td>
                                                {responseData?.responseData?.total_dist_status === 'Yes' && responseData?.responseData?.my_role !== 'Sales Rep' && (
                                                    <td style={td}>
                                                        <p style={textOrg}><b>${responseData?.responseData?.grand_total_dist}</b></p>
                                                    </td>)}
                                                {responseData?.responseData?.total_rep_status === 'Yes' && (
                                                    <td style={td}>
                                                        <p style={textOrg}><b>${responseData?.responseData?.grand_total_rep}</b></p>
                                                    </td>)}

                                            </tr>
                                            <tr>
                                                <td colSpan={9} style={td}>
                                                    <p style={textOrg}><b>Commission Total:</b></p>
                                                    {responseData?.responseData?.total_dist_status === 'Yes' && responseData?.responseData?.my_role !== 'Sales Rep' && (
                                                        <td style={td}>
                                                            <p style={textOrg}><b>${responseData?.responseData?.grand_total_dist}</b></p>
                                                        </td>)}
                                                    {responseData?.responseData?.total_rep_status === 'Yes' && (
                                                        <td style={td}>
                                                            <p style={textOrg}><b>${responseData?.responseData?.grand_total_rep}</b></p>
                                                        </td>)}
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </>
                                </table>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>

        </div >
    )
})

CommissionSummaryPdfContent.getLayout = page => page;

CommissionSummaryPdfContent.authGuard = false;
CommissionSummaryPdfContent.guestGuard = false;

export default CommissionSummaryPdfContent
