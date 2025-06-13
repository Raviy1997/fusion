import React from 'react'
import {
    Box
} from '@mui/material'


const OrderSummaryPdfContent = ({ responseData, isFirstPage }) => {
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

    console.log(responseData, "responseData")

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

    const grandTotal = `$${responseData?.grand_total_subtotal}`;

    const reports = responseData?.reports || []

    const rows = reports?.map(report => {
        const quantities = report.products.map(product => product.qty);
        const prices = report.products.map(product => `$${product.unit_price}`);
        const salesItems = report.products.map(product => product.description);

        return {
            soNumber: report.so_num,
            doctor: report.doctor,
            customer: report.customer,
            customerPo: report.customerPo,
            salesPerson: report.salesman,
            salesItems,
            trayNumber: report.tray_number || "-",
            dateCompleted: report.applied_date,
            status: "",
            quantities,
            prices,
            totalPrice: `$${report.subtotal.toFixed(2)}`,
        };
    });

    return (
        <div >
            <table style={table} >
                <tbody>
                    <tr>
                        <td>
                            {isFirstPage && (
                                <table style={tableHeader} className="tableHeader">
                                    <tbody>
                                        <tr>
                                            <td >
                                                <h1 style={heading}>Fusion Orthopedics</h1>
                                                {/* {isFirstPage && (
                                                <h1 style={heading}>Fusion Orthopedics</h1>
                                            )} */}

                                                <h4 style={headingH4}>Sales Commission Summary</h4>
                                                <h5 style={headingH5}>{responseData?.responseData?.daterange}</h5>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            )}
                        </td>
                    </tr>
                    <tr>
                        <td>
                            <div className='tableContentSec'>
                                {rows?.length > 0 ? (

                                    <table style={tableContent} className="tableContent">
                                        {isFirstPage && (
                                            <thead style={headerbg}>
                                                <tr>
                                                    <th style={th}>SO#</th>
                                                    <th style={th}>DOCTOR</th>
                                                    <th style={th}>CUSTOMER</th>
                                                    {responseData?.responseData?.customerPo === 'Yes' && (
                                                        <th style={th}>CUSTOMER PO</th>
                                                    )}
                                                    <th style={th}>SALES</th>
                                                    <th style={th}>TRAY NUMBER</th>
                                                    {responseData?.date_applied_to === 'dateCompleted'
                                                        ? <th style={th}>DATE COMPLETED</th>
                                                        : responseData?.date_applied_to === 'dateCreated'
                                                            ? <th style={th}>Date Created</th>
                                                            : <th style={th}>Date of Surgery</th>
                                                    }

                                                    {/* <th style={th}>DATE COMPLETED</th> */}
                                                    <th style={th}>QUANTITY</th>
                                                    <th style={th}>TOTAL PRICE</th>
                                                </tr>
                                            </thead>
                                        )}

                                        <tbody>
                                            {rows?.map((row, idx) => (
                                                <tr key={idx}>
                                                    <td style={border}><p style={textOrg}>{row.soNumber}</p></td>
                                                    <td style={border}><p style={textOrg}>{row.doctor}</p></td>
                                                    <td style={border}><p style={textOrg}>{row.customer}</p></td>
                                                    {responseData?.customerPo === 'Yes' &&
                                                        <td style={border}><p style={textOrg}>{row.customerPo}</p></td>
                                                    }
                                                    <td style={{ ...border, ...verticalAlign }}>
                                                        <p style={textOrg}>{row.salesPerson}</p>
                                                        {row.salesItems.map((item, i) => (
                                                            <p key={i}>{item}</p>
                                                        ))}
                                                    </td>

                                                    <td style={border}><p style={textOrg}>{row.trayNumber}</p></td>
                                                    <td style={border}><p style={textOrg}>{row.dateCompleted}</p></td>

                                                    <td style={{ ...border, ...verticalAlign }}>
                                                        <p style={textOrg}>{row.status}</p>
                                                        {row.quantities.map((qty, i) => (
                                                            <p key={i}>{qty}</p>
                                                        ))}
                                                    </td>

                                                    <td style={{ ...border, ...verticalAlign }}>
                                                        <p style={textOrg}>{row.totalPrice}</p>
                                                        {row.prices.map((price, i) => (
                                                            <p key={i}>{price}</p>
                                                        ))}
                                                    </td>

                                                </tr>
                                            ))}
                                        </tbody>

                                        <tfoot>
                                            <tr>
                                                <td colSpan={responseData?.customerPo === 'Yes' ? 8 : 7} style={border}><p style={textOrg}><b>Grand Total:</b></p></td>
                                                <td style={border}><p style={textOrg}><b>{grandTotal}</b></p></td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                ) :
                                    (

                                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                                            <h4>
                                                No order available.
                                            </h4>
                                        </Box>

                                    )}
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>

        </div >
    )
}

export default OrderSummaryPdfContent
