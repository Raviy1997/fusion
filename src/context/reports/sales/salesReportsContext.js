// ** React Imports
import { createContext, useState } from 'react'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import reportConfig from 'src/configs/reports'
import toast from 'react-hot-toast'

// ** Defaults
const defaultProvider = {
    loading: false,
    reportsInfo: [],
    salesPerson: [],
    filteredReportInfo: null,
    orderSummaryInfo: [],
    filteredItemizedSales: [],
    filteredInventoryAvailableForSale: [],
    filteredMiscRoyaltyReport: [],
    filteredTrainingInfo: [],
    salesPersonByDist: [],
    coursesByCatId: [],
    fetchSalesCommissionSummaryReportsInformation: () => Promise.resolve(),
    fetchSalesPerson: () => Promise.resolve(),
    fetchFilteredSalesCommissionSummaryReportInfo: () => Promise.resolve(),
    fetchSalesOrderSummaryReportsInformation: () => Promise.resolve(),
    fetchFilteredSalesOrderSummaryReportInfo: () => Promise.resolve(),
    fetchItemizedSales: () => Promise.resolve(),
    fetchFilteredItemizedSales: () => Promise.resolve(),
    fetchInventoryAvailableForSale: () => Promise.resolve(),
    fetchFilteredInventoryAvailableForSale: () => Promise.resolve(),
    fetchMiscRoyaltyReport: () => Promise.resolve(),
    fetchFilteredMiscRoyaltyReport: () => Promise.resolve(),
    fetchFilteredSalesOrderWithPricing: () => Promise.resolve(),
    fetchFilteredSalesOrderWithoutPricing: () => Promise.resolve(),
    sendEmailReport: () => Promise.resolve(),
    fetchTrainingReportsInformation: () => Promise.resolve(),
    fetchFilteredTrainingReportInfo: () => Promise.resolve(),
    fetchSalesPersonByDist: () => Promise.resolve(),
    fetchCoursesByCatId: () => Promise.resolve(),
    fetchFilteredItemizedSalesDocuments: () => Promise.resolve(),
    setLoading: () => { }
}


const SalesReportContext = createContext(defaultProvider)

const SalesReportProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [reportsInfo, setReportsInfo] = useState([])
    const [salesPerson, setSalesPerson] = useState([])
    const [salesPersonByDist, setSalesPersonByDist] = useState([])
    const [filteredReportInfo, setFilteredReportInfo] = useState(null)
    const [orderSummaryInfo, setOrderSummaryInfo] = useState([])
    const [filteredItemizedSales, setFilteredItemizedSales] = useState([])
    const [filteredInventoryAvailableForSale, setFilterredInventoryAvailableForSale] = useState([])
    const [filteredMiscRoyaltyReport, setFilteredMiscRoyaltyReport] = useState([])
    const [filteredTrainingInfo, setFilteredTrainingInfo] = useState([])
    const [coursesByCatId, setCoursesByCatId] = useState([])


    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchSalesCommissionSummaryReportsInformation = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: reportConfig.getSaleSummaryReport,
                method: 'GET',
                token
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setReportsInfo(response.data || [])
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching reports information:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch reports information')
        } finally {
            setLoading(false)
        }
    }

    const fetchSalesPerson = async (locationGroup = []) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('location_group', JSON.stringify(locationGroup))

            const response = await apiRequest({
                url: reportConfig.getSalePerson,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                token,
                data: formData
            })

            setSalesPerson(response.data)
            return response
        } catch (error) {
            console.error('Error fetching salesperson info:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch salesperson info')
        } finally {
            setLoading(false)
        }
    }

    // const fetchFilteredSalesCommissionSummaryReportInfo = async ({
    //     locationGroup = [],
    //     salesPerson = [],
    //     myFacility = [],
    //     physician = [],
    //     daterange = '',
    //     hideLineItems = 'No',
    //     isAllLocationGroups = true,
    //     isAllSalesPersons = true,
    //     isAllFacilities = true,
    //     isAllPhysicians = true,
    // }) => {
    //     setLoading(true)
    //     try {
    //         const formData = new URLSearchParams()

    //         if (isAllLocationGroups) {
    //             const locationGroupStr = locationGroup.join(';')
    //             formData.append('location-group', locationGroupStr)
    //         } else {
    //             formData.append('location-group', locationGroup)
    //         }

    //         if (isAllSalesPersons) {
    //             const facilityStr = myFacility.join(';')
    //             formData.append('my_facility', facilityStr)
    //         } else {
    //             formData.append('my_facility', myFacility)
    //         }

    //         if (isAllFacilities) {
    //             const salesPersonStr = salesPerson.join(';')
    //             formData.append('salesperson', salesPersonStr)
    //         } else {
    //             formData.append('salesperson', salesPerson)
    //         }

    //         if (isAllPhysicians) {
    //             formData.append('my_physician', physician)
    //         } else {
    //             const physicianStr = physician;
    //             formData.append('my_physician', physicianStr)
    //         }
    //         if (daterange) {
    //             formData.append('daterange', daterange)
    //         }

    //         formData.append('hide_line_items', hideLineItems)

    //         const response = await apiRequest({
    //             url: reportConfig.getSaleSummaryReport,
    //             method: 'POST',
    //             headers: {
    //                 'Content-Type': 'application/x-www-form-urlencoded'
    //             },
    //             token,
    //             data: formData
    //         })

    //         if (response?.messageCode === 200 && response?.messageType === 'success') {
    //             setFilteredReportInfo(response?.data || [])
    //             return response
    //         } else {
    //             toast.error(response?.message)
    //         }

    //     } catch (error) {
    //         console.error('Error fetching filtered report info:', error)
    //         toast.error(error?.response?.data?.message || 'Failed to fetch filtered report info')
    //     } finally {
    //         setLoading(false)
    //     }
    // }


    const fetchFilteredSalesCommissionSummaryReportInfo = async ({
        locationGroup = [],
        salesPerson = [],
        myFacility = [],
        physician = [],
        daterange = '',
        hideLineItems = 'No',
        isAllLocationGroups = true,
        isAllSalesPersons = true,
        isAllFacilities = true,
        isAllPhysicians = true,
    }) => {
        setLoading(true);
        try {
            const formData = new URLSearchParams();

            // helper to safely append array or single value
            const appendParam = (key, value) => {
                if (Array.isArray(value)) {
                    formData.append(key, value.join(';'));
                } else if (value !== undefined && value !== null && value !== '') {
                    formData.append(key, value);
                }
            };

            // Location Group
            if (isAllLocationGroups) {
                appendParam('location-group', locationGroup);
            } else {
                appendParam('location-group', locationGroup);
            }

            // Facility
            if (isAllSalesPersons) {
                appendParam('my_facility', myFacility);
            } else {
                appendParam('my_facility', myFacility);
            }

            // Sales Person
            if (isAllFacilities) {
                appendParam('salesperson', salesPerson);
            } else {
                appendParam('salesperson', salesPerson);
            }

            // Physician
            if (isAllPhysicians) {
                appendParam('my_physician', physician);
            } else {
                appendParam('my_physician', physician);
            }

            // Date range
            if (daterange) {
                formData.append('daterange', daterange);
            }

            formData.append('hide_line_items', hideLineItems);

            const response = await apiRequest({
                url: reportConfig.getSaleSummaryReport,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                token,
                data: formData,
            });

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredReportInfo(response?.data || []);
                return response;
            } else {
                toast.error(response?.message);
            }
        } catch (error) {
            console.error('Error fetching filtered report info:', error);
            toast.error(error?.response?.data?.message || 'Failed to fetch filtered report info');
        } finally {
            setLoading(false);
        }
    };


    const fetchSalesOrderSummaryReportsInformation = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: reportConfig.getOrderSummaryReport,
                method: 'GET',
                token
            })

            setOrderSummaryInfo(response.data || [])
            return response
        } catch (error) {
            console.error('Error fetching reports information:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch reports information')
        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredSalesOrderSummaryReportInfo = async ({
        locationGroup = [],
        salesPerson = [],
        myFacility = [],
        physician = [],
        daterange = '',
        reportByDate = '',
        includeCustomPo = 'No',
        isAllLocationGroups = true,
        isAllSalesPersons = true,
        isAllFacilities = true,
        isAllPhysicians = true,
    }) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()

            if (isAllLocationGroups) {
                const locationGroupStr = locationGroup.join(';')
                formData.append('location-group', locationGroupStr)
            } else {
                formData.append('location-group', locationGroup)
            }

            if (isAllFacilities) {
                const facilityStr = myFacility.join(';')
                formData.append('my_facility', facilityStr)
            } else {
                formData.append('my_facility', myFacility)
            }

            if (isAllSalesPersons) {
                const salesPersonStr = salesPerson.join(';')
                formData.append('salesperson', salesPersonStr)
            } else {
                formData.append('salesperson', salesPerson)
            }

            if (isAllPhysicians) {
                formData.append('my_physician', physician)
            } else {
                const physicianStr = physician;
                formData.append('my_physician', physicianStr)
            }

            if (daterange) {
                formData.append('daterange', daterange)
            }

            formData.append('date-applied-to', reportByDate)
            formData.append('custom-po', includeCustomPo)

            const response = await apiRequest({
                url: reportConfig.getOrderSummaryReport,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                token,
                data: formData
            })

            // setFilteredReportInfo(response.data || [])
            return response
        } catch (error) {
            console.error('Error fetching filtered report info:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch filtered report info')
        } finally {
            setLoading(false)
        }
    }



    const fetchItemizedSales = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: reportConfig.getItemizedSalesReport,
                method: 'GET',
                token
            })

            setFilteredItemizedSales(response.data || [])
            return response
        } catch (error) {
            console.error('Error fetching reports information:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch reports information')
        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredItemizedSales = async ({
        myState = [],
        myZips = [],
        myFacility = [],
        myProductItemNumbers = [],
        daterange = '',
        page = 1
    }) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()


            if (myState.length > 0) {
                const stateStr = myState.join(';')
                formData.append('states', stateStr)
            }

            if (myZips.length > 0) {
                const stateStr = myZips.join(';')
                formData.append('zipcodes', stateStr)
            }

            if (myFacility.length > 0) {
                const facilityStr = myFacility.join(';')
                formData.append('facilities', facilityStr)
            }

            if (myProductItemNumbers.length > 0) {
                const productItemNumbersStr = myProductItemNumbers.join(';')
                formData.append('item_numbers', productItemNumbersStr)
            }

            if (daterange) {
                formData.append('daterange', daterange)
            }

            if (page) {
                formData.append('page', page)
            }

            const response = await apiRequest({
                url: reportConfig.getPaginationItemizedSalesReport,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                token,
                data: formData
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredReportInfo(response.data || [])
                return response
            } else {
                toast.error(response?.message)
            }

        } catch (error) {
            console.error('Error fetching filtered report info:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch filtered report info')
        } finally {
            setLoading(false)
        }
    }

    const fetchInventoryAvailableForSale = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: reportConfig.getInventoryAvailableForSaleReport,
                method: 'GET',
                token
            })
            setFilterredInventoryAvailableForSale(response?.data || [])
            return response
        } catch (error) {
            console.error('Error fetching reports information:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch reports information')
        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredInventoryAvailableForSale = async ({
        locationGroupID = null,
        locationGroupName = '',
        hideZero = ''
    }) => {

        setLoading(true)
        try {
            const formData = new URLSearchParams()

            if (locationGroupID) {
                formData.append('location-group-id', locationGroupID)
            }

            if (locationGroupName) {
                formData.append('loctionGroupName', locationGroupName)
            }

            formData.append('hide-zero', hideZero)

            const response = await apiRequest({
                url: reportConfig.getInventoryAvailableForSaleReport,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                token,
                data: formData
            })

            setFilteredReportInfo(response.data || [])
            return response
        } catch (error) {
            console.error('Error fetching filtered report info:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch filtered report info')
        } finally {
            setLoading(false)
        }
    }


    const fetchMiscRoyaltyReport = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: reportConfig.getRoyaltyReport,
                method: 'GET',
                token
            })
            setFilteredMiscRoyaltyReport(response?.data || [])
            return response
        } catch (error) {
            console.error('Error fetching reports information:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch reports information')
        } finally {
            setLoading(false)
        }
    }


    const fetchFilteredMiscRoyaltyReport = async ({
        physician = '',
        invoiceDaterange = '',
        paidDaterange = ''
    }) => {

        setLoading(true)
        try {
            const formData = new URLSearchParams()

            if (physician) {
                formData.append('physician', physician)
            }

            if (invoiceDaterange) {
                formData.append('invoice-daterange', invoiceDaterange)
            }

            if (paidDaterange) {
                formData.append('paid-daterange', paidDaterange)
            }


            const response = await apiRequest({
                url: reportConfig.getRoyaltyReport,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                token,
                data: formData
            })

            return response
        } catch (error) {
            console.error('Error fetching filtered report info:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch filtered report info')
        } finally {
            setLoading(false)
        }
    }


    const fetchFilteredSalesOrderWithPricing = async ({
        so = '',
    }) => {

        setLoading(true)
        try {
            const formData = new URLSearchParams()

            if (so) {
                formData.append('so', so)
            }

            const response = await apiRequest({
                url: reportConfig.getSalesOrderWithPricing,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                token,
                data: formData
            })
            if (response?.messageCode === 200 && response?.messageType === "success") {
                return response
            }
            else {
                toast.error(response?.message || 'Failed to fetch the Sales Order Without Pricing')
                return response
            }
        } catch (error) {
            console.error('Error fetching filtered report info:', error)
            toast.error(error?.response?.message || 'Failed to fetch filtered report info')
        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredSalesOrderWithoutPricing = async ({
        so = '',

    }) => {

        setLoading(true)
        try {
            const formData = new URLSearchParams()

            if (so) {
                formData.append('so', so)
            }

            const response = await apiRequest({
                url: reportConfig.getSalesOrderWithoutPricing,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                token,
                data: formData
            })
            if (response?.messageCode === 200 && response?.messageType === "success") {
                return response
            }
            else {
                toast.error(response?.message || 'Failed to fetch the Sales Order Without Pricing')
                return response
            }
        } catch (error) {
            console.error('Error fetching filtered report info:', error)
            toast.error(error?.response?.message || 'Failed to fetch filtered report info')
        } finally {
            setLoading(false)
        }
    }

    const sendEmailReport = async ({ to, cc, subject, messageBody, pdfFile }) => {
        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('to', to);
            formData.append('cc', cc);
            formData.append('subject', subject);
            formData.append('message', messageBody);
            formData.append('attachment', pdfFile);

            const response = await apiRequest({
                url: reportConfig.sendEmailReport,
                method: 'POST',
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                token,
                data: formData,
            });

            if (response?.messageCode === 200 && response?.messageType === "success") {
                return response;
            } else {
                toast.error(response?.message || 'Failed to send Sales Order email report');
                return response;
            }
        } catch (error) {
            console.error('Error sending email report:', error);
            toast.error(error?.response?.message || 'Failed to send email report');
        } finally {
            setLoading(false);
        }
    };


    const fetchTrainingReportsInformation = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: reportConfig.getTrainingReport,
                method: 'GET',
                token
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredTrainingInfo(response?.data || [])
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching reports information:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch reports information')
        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredTrainingReportInfo = async ({
        courses = [],
        users = [],
    }) => {
        setLoading(true);
        try {
            const formData = new URLSearchParams();

            const appendParam = (key, value) => {
                if (Array.isArray(value)) {
                    formData.append(key, JSON.stringify(value));
                } else {
                    formData.append(key, value);
                }
            };

            appendParam('courses', courses);
            appendParam('users', users);

            const response = await apiRequest({
                url: reportConfig.getTrainingReport,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                token,
                data: formData,
            });

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                return response;
            } else {
                toast.error(response?.message);
            }
        } catch (error) {
            console.error('Error fetching filtered report info:', error);
            toast.error(error?.response?.data?.message || 'Failed to fetch filtered report info');
        } finally {
            setLoading(false);
        }
    };


    const fetchSalesPersonByDist = async (locationGroup = []) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('location_group', JSON.stringify(locationGroup))

            const response = await apiRequest({
                url: reportConfig.getSalePersonByDist,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                token,
                data: formData
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setSalesPersonByDist(response.data)
            } else { }
            return response
        } catch (error) {
            console.error('Error fetching salesperson info:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch salesperson info')
        } finally {
            setLoading(false)
        }
    }


    const fetchCoursesByCatId = async (courseCategories = []) => {
        setLoading(true)

        try {
            const categoryIdsStr = courseCategories.join(';');

            const formData = new URLSearchParams();
            formData.append('course_category_ids', categoryIdsStr);

            const response = await apiRequest({
                url: reportConfig.getCoursesByCatId,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                token,
                data: formData
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setCoursesByCatId(response.data)
            } else { }
            return response
        } catch (error) {
            console.error('Error fetching salesperson info:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch salesperson info')
        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredItemizedSalesDocuments = async ({
        myState = [],
        myZips = [],
        myFacility = [],
        myProductItemNumbers = [],
        daterange = '',
        docType = 'excel',
    }) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()


            if (myState.length > 0) {
                const stateStr = myState.join(';')
                formData.append('states', stateStr)
            }

            if (myZips.length > 0) {
                const stateStr = myZips.join(';')
                formData.append('zipcodes', stateStr)
            }

            if (myFacility.length > 0) {
                const facilityStr = myFacility.join(';')
                formData.append('facilities', facilityStr)
            }

            if (myProductItemNumbers.length > 0) {
                const productItemNumbersStr = myProductItemNumbers.join(';')
                formData.append('item_numbers', productItemNumbersStr)
            }

            if (daterange) {
                formData.append('daterange', daterange)
            }

            if (docType) {
                formData.append('doc_type', docType)
            }

            const response = await apiRequest({
                url: reportConfig.getItemizedSalesReport,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                token,
                data: formData
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
            } else {
                toast.error(response?.message)
            }
            return response

        } catch (error) {
            console.error('Error fetching filtered report info:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch filtered report info')
        } finally {
            setLoading(false)
        }
    }


    const values = {
        loading,
        reportsInfo,
        salesPerson,
        filteredReportInfo,
        orderSummaryInfo,
        filteredItemizedSales,
        filteredInventoryAvailableForSale,
        filteredMiscRoyaltyReport,
        filteredTrainingInfo,
        salesPersonByDist,
        coursesByCatId,
        fetchSalesCommissionSummaryReportsInformation,
        fetchSalesOrderSummaryReportsInformation,
        fetchSalesPerson,
        fetchFilteredSalesCommissionSummaryReportInfo,
        fetchFilteredSalesOrderSummaryReportInfo,
        fetchItemizedSales,
        fetchFilteredItemizedSales,
        fetchInventoryAvailableForSale,
        fetchFilteredInventoryAvailableForSale,
        fetchMiscRoyaltyReport,
        fetchFilteredMiscRoyaltyReport,
        fetchFilteredSalesOrderWithPricing,
        fetchFilteredSalesOrderWithoutPricing,
        sendEmailReport,
        fetchTrainingReportsInformation,
        fetchFilteredTrainingReportInfo,
        fetchSalesPersonByDist,
        fetchCoursesByCatId,
        fetchFilteredItemizedSalesDocuments,
        setLoading
    }

    return <SalesReportContext.Provider value={values}>{children}</SalesReportContext.Provider>
}

export { SalesReportContext, SalesReportProvider }
