import React, { forwardRef } from 'react'
import { format } from 'date-fns';


const PdfContent = forwardRef(({ orderPreview, fusionAddress }, ref) => {

    const border = {
        border: '1px solid #000',
        padding: '10px 10px',
        minWidth: 140
    };


    const borderBottom = {
        borderBottom: '1px solid #000',
        padding: '10px 10px',
        fontSize: '14px',
        fontWeight: 400,
        margin: 0
    };
    const borderBottom0 = {
        padding: '10px 10px',
        fontSize: '14px',
        fontWeight: 400,
        margin: 0
    };


    const padding0 = {
        border: '1px solid #000',
    };

    const heading = {
        fontWeight: 600,
        fontSize: 22,
        textAlign: 'center'
    };



    const tableContent = {
        width: '90%', borderCollapse: 'collapse', margin: ' 30px auto 30px'
    };

    const address = {
        fontSize: 14,
        fontWeight: 400,
        width: '200px',
        marginLeft: 'auto'
    }
    const tableHeader = {
        width: '85%',
        margin: ' 30px auto 30px', paddingBottom: 4

    }

    const p = {
        fontSize: '14px',
        fontWeight: 400,
        margin: 0
    };

    const centerP = {
        fontSize: '14px',
        fontWeight: 400,
        margin: 0,
        textAlign: 'center'
    };

    const signature = {
        margin: 0,
        height: '70px'
    };

    const alignTop = {
        verticalAlign: 'top',
        border: '1px solid rgb(0, 0, 0)',
        padding: '10px'
    };
    const table = {
        width: '100%',
        maxWidth: '900px',
        padding: '20px',
        background: '#fff',
        margin: 'auto',
        borderRadius: '8px'
    };


    const orderPreviewSoData = orderPreview?.so ? JSON.parse(orderPreview.so) : null;
    const orderPreviewSoFieldsData =
        orderPreviewSoData && Array.isArray(orderPreviewSoData) && orderPreviewSoData.length > 0
            ? orderPreviewSoData[0].fields
            : null;


    return (
        <div ref={ref}>
            <table style={table} >
                <tbody>
                    <tr>
                        <td>
                            <table style={tableHeader} className="tableHeader">
                                <tbody>
                                    <tr>
                                        <td>
                                            <div className="logo"><img src="https://myaccount.fusionorthopedics.com/static/assets/images/Fusion_Color.png" /></div>
                                        </td>
                                        <td colspan="4">
                                            <h1 style={heading}>Sales Order Form</h1></td>
                                        <td>
                                            <p style={address} className='address'>{fusionAddress?.address_name} <br />
                                                {fusionAddress?.address}<br />
                                                {fusionAddress?.city}, {fusionAddress?.state} {fusionAddress?.zip_code}<br />
                                                Fax: {fusionAddress?.fax}</p>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                            <table style={tableContent} className="tableContent">
                                <tbody>
                                    <tr>
                                        <td style={alignTop} colspan="3" className='alignTop'><p style={p}><span>Patient Number and Initials : </span> 46654</p> </td>
                                        <td style={padding0} colspan="3">
                                            <p style={borderBottom}><span>PO Number : </span>{orderPreviewSoFieldsData && orderPreviewSoFieldsData?.po_num}</p>
                                            <p style={borderBottom}><span>Doctor : </span>{orderPreviewSoFieldsData && orderPreviewSoFieldsData?.cf_PhysicianName}</p>
                                            <p style={borderBottom0}><span>Surgery Date : </span>{orderPreviewSoFieldsData && orderPreviewSoFieldsData?.date}</p>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style={border} colspan="3"><p style={p}><span>Distributor : </span>{orderPreviewSoFieldsData && orderPreviewSoFieldsData?.locationGroupName}</p> </td>
                                        <td style={border} colspan="3"><p style={p}><span>Tray SN : </span>{orderPreviewSoFieldsData && orderPreviewSoFieldsData?.cf_TrayNumber}</p> </td>
                                    </tr>
                                    <tr>
                                        <td style={border} colspan="3"><p style={p}><span>Rep. Name : </span> {orderPreviewSoFieldsData && orderPreviewSoFieldsData?.salesman_fullName}</p> </td>
                                        <td style={border} colspan="3"><p style={p}><span>Facility Name : </span>{orderPreviewSoFieldsData && orderPreviewSoFieldsData?.customer_name}</p> </td>
                                    </tr>
                                    <tr>
                                        <td style={border} colspan="3" ><p style={p}><span>Rep. Phone : </span> {orderPreview?.repContact?.phone}</p> </td>
                                        <td style={border} colspan="3"><p style={p}><span>Facility Phone : </span>{orderPreviewSoFieldsData && orderPreviewSoFieldsData?.customer_contact}</p> </td>
                                    </tr>
                                    <tr>
                                        <td style={border} colspan="3"><p style={p}><span>Rep. Email  : </span>  {orderPreview?.repContact?.email}</p> </td>
                                        <td style={border} colspan="3"><p style={p}><span>Facility Email : </span>{orderPreviewSoFieldsData && orderPreviewSoFieldsData?.customer_email}</p> </td>

                                    </tr>
                                    <tr>
                                        <td style={alignTop} colspan="3" className='alignTop'><p style={p}><span>External Note  : </span>  {orderPreviewSoFieldsData && orderPreviewSoFieldsData?.cf_ExternalNote}</p> </td>
                                        <td style={border} colspan="3"><p style={p}><span>Facility Bill To Address : </span><br />
                                            {orderPreviewSoFieldsData && orderPreviewSoFieldsData?.billToName}<br />
                                            {orderPreviewSoFieldsData && orderPreviewSoFieldsData?.billToAddress}<br />
                                            {orderPreviewSoFieldsData && orderPreviewSoFieldsData?.billToCity}, {orderPreviewSoFieldsData && orderPreviewSoFieldsData?.billToState} {orderPreviewSoFieldsData && orderPreviewSoFieldsData?.billToZip} < br />
                                            {orderPreviewSoFieldsData && orderPreviewSoFieldsData?.billToCountry}
                                        </p> </td>
                                    </tr>
                                    <tr>
                                        <th style={border}><p style={p}><b>Part Number</b></p></th>
                                        <th style={border}><p style={p}><b>GTIN Number</b></p></th>
                                        <th style={border}><p style={p}><b>Product <br />Description</b></p></th>
                                        <th style={border}><p style={p}><b>Price</b></p></th>
                                        <th style={border}><p style={p}><b>QTY</b></p></th>
                                        <th style={border}><p style={p}><b>Extension</b></p></th>
                                    </tr>
                                    {orderPreview?.orders?.map((item, index) => (
                                        <tr key={index}>
                                            <td className='border textCenter'><p>{item?.part_number}</p></td>
                                            <td className='border textCenter'><p>{item?.upc}</p></td>
                                            <td className='border textCenter'><p>{item?.part_desc}</p></td>
                                            <td className='border textCenter'><p>${parseFloat(item?.price).toFixed(2)}</p></td>
                                            <td className='border textCenter'><p>{item?.qty}</p></td>
                                            <td className='border textCenter'><p>${parseFloat(item?.total_price).toFixed(2)}</p></td>
                                        </tr>
                                    ))}
                                    <tr>
                                        <td style={border} colspan="4"><p style={p}>Standard Day Air or Applicable Fees for 2nd day and Overnight may apply.</p></td>
                                        <td style={border} ><p style={p}>Shipping /Handling</p></td>
                                        <td style={border} ><p style={p}>${orderPreview?.fees}</p></td>
                                    </tr>
                                    <tr>
                                        <td style={border} colspan="4"></td>
                                        <td style={border} ><p style={p}>Total</p></td>
                                        <td style={border} ><p style={p}>${parseFloat(orderPreview?.subTotal).toFixed(2)}</p></td>
                                    </tr>
                                    <tr>
                                        <td style={border} colspan="3">
                                            <p style={p} className='signature'>Customer Signature : </p>
                                            <p style={signature}><img src={orderPreviewSoFieldsData && orderPreviewSoFieldsData?.signature} /></p>
                                            <p style={p}> Signed on {format(new Date(orderPreviewSoFieldsData && orderPreviewSoFieldsData?.signature_time), 'MM/dd/yyyy')}</p>
                                        </td>
                                        <td style={border} colspan="3"><p style={centerP}>SEND PO: ORDERS@FUSIONORTHOPEDICS.COM</p></td>
                                    </tr>
                                </tbody>
                            </table>
                        </td>
                    </tr>
                </tbody>
            </table>        </div>
    )
})

export default PdfContent
