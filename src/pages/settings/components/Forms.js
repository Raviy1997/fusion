// ** React Imports
import { useEffect, useMemo, useState } from 'react'

// ** MUI Imports
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import { styled } from '@mui/material/styles'
import MuiTabList from '@mui/lab/TabList'
import {
    Box,
    Button,
    Card,
    CardContent,
    Grid,
    TextField,
    Typography,
    Checkbox,
    FormGroup,
    FormControlLabel,
    RadioGroup,
    FormControl,
    FormLabel,
    Tab,
    CardHeader,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem,
    TablePagination,
    Select,
    InputLabel,
    InputAdornment
} from '@mui/material'

import * as source from 'src/views/forms/form-elements/autocomplete/AutocompleteSourceCode'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { top100Films } from 'src/@fake-db/autocomplete'
import CustomTextField from 'src/@core/components/mui/text-field'
// ** Iconify Import
import { Icon } from '@iconify/react'
import { DataGrid, GridFooterContainer, GridPagination } from '@mui/x-data-grid'
import { rows } from 'src/@fake-db/table/static-data'
import CustomChip from 'src/@core/components/mui/chip'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import MuiRadio from '@mui/material/Radio'
import { forms } from 'src/hooks/settings/forms'
import { useSpinner } from 'src/context/SpinnerContext'

import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import Link from 'next/link'
import { CustomFooter } from 'src/@core/layouts/utils'
import { MaterialReactTable } from 'material-react-table'



const CustomCloseButton = styled(IconButton)(({ theme }) => ({
    top: 0,
    right: 0,
    color: 'grey.500',
    position: 'absolute',
    boxShadow: theme.shadows[2],
    transform: 'translate(10px, -10px)',
    borderRadius: theme.shape.borderRadius,
    backgroundColor: '#FFF',
    transition: 'transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out',
    '&:hover': {
        transform: 'translate(7px, -5px)',
        backgroundColor: '#FFF'
    }
}))


const ITEM_HEIGHT = 48
const ITEM_PADDING_TOP = 8

const MenuProps = {
    PaperProps: {
        style: {
            width: 250,
            maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP
        }
    }
}

const names = [
    'Oliver Hansen',
    'Van Henry',
    'April Tucker',
    'Ralph Hubbard',
    'Omar Alexander',
    'Carlos Abbott',
    'Miriam Wagner',
    'Bradley Wilkerson',
    'Virginia Andrews',
    'Kelly Snyder'
]

const Radio = props => {
    return (
        <MuiRadio
            {...props}
            disableRipple={true}
            sx={{ '& svg': { height: 18, width: 18 } }}
            checkedIcon={
                <svg width='24' height='24' viewBox='0 0 24 24'>
                    <path fill='currentColor' d='M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z' />
                </svg>
            }
            icon={
                <svg width='24' height='24' viewBox='0 0 24 24'>
                    <path
                        fill='currentColor'
                        d='M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z'
                    />
                </svg>
            }
        />
    )
}




const schema = yup.object().shape({
    name: yup.string().required('Name is required'),
    toRoles: yup
        .array()
        .of(
            yup.object().shape({
                roleID: yup.mixed().required(),
                roleName: yup.string().required()
            })
        )
        .test('valid-roles', 'Please select at least one role', function (value) {
            if (!Array.isArray(value) || value.length === 0) return false;

            if (value.length === 1 && String(value[0].roleID) === "0") return true;

            const filtered = value.filter(opt => String(opt.roleID) !== "0");
            return filtered.length > 0;
        }),

    // includeIndividuals: yup
    //     .array()
    //     .of(
    //         yup.object().shape({
    //             salesPeopleID: yup.mixed().required(),
    //             salesPeopleName: yup.string().required()
    //         })
    //     )
    //     .min(1, 'Please select at least one individual')
})


const documentSchema = yup.object().shape({
    name: yup.string().required('Name is required'),
    radioValue: yup.string().required('Selection is required'),

    url: yup.string().when('radioValue', {
        is: 'url',
        then: (schema) => schema.required('URL is required').url('Must be a valid URL'),
        otherwise: (schema) => schema.notRequired()
    }),

    embedCode: yup.string().when('radioValue', {
        is: 'embedCode',
        then: (schema) => schema.required('Embed Code is required'),
        otherwise: (schema) => schema.notRequired()
    }),

    icon: yup.array().of(yup.string()),
    category: yup.array().of(yup.string()),
    roles: yup.array().of(yup.string()),
    // includeIndividuals: yup
    //     .array()
    //     .of(
    //         yup.object().shape({
    //             salesPeopleID: yup.mixed().required(),
    //             salesPeopleName: yup.string().required()
    //         })
    //     )
    //     .min(1, 'Please select at least one individual')
});


const Forms = () => {
    // const columns = [
    //     {
    //         flex: 0.3,
    //         minWidth: 250,
    //         field: 'name',
    //         headerName: 'Name',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ fontWeight: 600 }}>
    //                 {params.row.formName}
    //             </Typography>
    //         )
    //     },
    //     {
    //         flex: 0.15,
    //         field: 'actions',
    //         minWidth: 150,
    //         headerName: 'Actions',
    //         sortable: false,
    //         renderCell: params => (
    //             <Box sx={{ display: 'flex', gap: 2 }}>
    //                 <IconButton
    //                     onClick={() => handleClickOpenEditFormCategory(params.row)}
    //                     sx={{
    //                         color: 'orange',
    //                         '&:hover': { backgroundColor: 'rgba(255, 165, 0, 0.2)' },
    //                     }}
    //                 >
    //                     <Icon icon='mdi:square-edit-outline' width={20} height={20} />
    //                 </IconButton>
    //                 <IconButton
    //                     // onClick={() => handleDelete(params.row)}
    //                     onClick={() => handleClickOpenDeleteFormCategory(params.row)}
    //                     sx={{
    //                         color: 'red',
    //                         '&:hover': { backgroundColor: 'rgba(255, 0, 0, 0.1)' },
    //                     }}
    //                 >
    //                     <Icon icon='mdi:delete-outline' width={20} height={20} />
    //                 </IconButton>
    //             </Box>
    //         )
    //     }
    // ]


    const columns = useMemo(
        () => [
            {
                accessorFn: (row) => row.formName,
                id: "formName",
                header: "Name",
                size: 200,
                Cell: ({ row }) => (
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {row.original.formName}
                        {console.log(row, "row.formName")}
                    </Typography>
                ),
                enableSorting: true,
            },
            {
                id: "actions",
                header: "Actions",
                size: 150,
                enableSorting: false,
                Cell: ({ row }) => (
                    <Box sx={{ display: "flex", gap: 2 }}>
                        <IconButton
                            onClick={() => handleClickOpenEditFormCategory(row.original)}
                            sx={{
                                color: "orange",
                                "&:hover": { backgroundColor: "rgba(255, 165, 0, 0.2)" },
                            }}
                        >
                            <Icon icon="mdi:square-edit-outline" width={20} height={20} />
                        </IconButton>
                        <IconButton
                            onClick={() => handleClickOpenDeleteFormCategory(row.original)}
                            sx={{
                                color: "red",
                                "&:hover": { backgroundColor: "rgba(255, 0, 0, 0.1)" },
                            }}
                        >
                            <Icon icon="mdi:delete-outline" width={20} height={20} />
                        </IconButton>
                    </Box>
                ),
            },
        ],
        []
    );

    const formsColumns = useMemo(
        () => [
            {
                accessorFn: (row) => row.type_form_name,
                id: 'name',
                header: 'Name',
                size: 150,
                Cell: ({ row }) => (
                    <Typography noWrap variant="body2" sx={{ fontWeight: 600 }}>
                        {row.original.type_form_name}
                    </Typography>
                ),
                enableSorting: true,
            },
            {
                accessorFn: (row) => row.form_category_name,
                id: 'category',
                header: 'Category',
                size: 180,
                Cell: ({ row }) => (
                    <Typography noWrap variant="body2">
                        {row.original.form_category_name}
                    </Typography>
                ),
                enableSorting: true,
            },
            {
                accessorFn: (row) => (row.isActive === 1 ? 'True' : 'False'),
                id: 'isActive',
                header: 'isActive',
                size: 180,
                Cell: ({ row }) => (
                    <Typography noWrap variant="body2">
                        {row.original.isActive === 1 ? 'True' : 'False'}
                    </Typography>
                ),
                enableSorting: true,
            },
            {
                id: 'actions',
                header: 'Actions',
                size: 150,
                enableSorting: false,
                Cell: ({ row }) => (
                    <Box>
                        <IconButton
                            onClick={() => handleEditDocument(row.original)}
                            sx={{
                                color: 'orange',
                                '&:hover': {
                                    backgroundColor: 'rgba(255, 165, 0, 0.2)',
                                },
                            }}
                        >
                            <Icon icon="mdi:square-edit-outline" width={20} height={20} />
                        </IconButton>
                        <IconButton
                            onClick={() => handleClickOpenDeleteSubmissionForm(row.original)}
                            sx={{
                                color: 'red',
                                '&:hover': {
                                    backgroundColor: 'rgba(255, 0, 0, 0.1)',
                                },
                            }}
                        >
                            <Icon icon="mdi:delete-outline" width={20} height={20} />
                        </IconButton>
                    </Box>
                ),
            },
        ],
        []
    );


    const formsData = forms()

    const visibilityRoleData = formsData?.rolesAndIndividuals?.data?.visibilityRole || []
    const includeIndividuals = formsData?.rolesAndIndividuals?.data?.individualList || []

    const formsCategoryArray = formsData?.formsCategory?.data?.activeFolders || []
    const formsArray = formsData?.forms?.data?.typeformList || []
    // const documentsRoleData = resources?.documentRolesAndIndividuals?.data?.visibilityRole || []
    // const documentsIncludeIndividualsData = resources?.documentRolesAndIndividuals?.data?.individualList || []

    const defaultOption = {
        roleID: "0",
        roleName: "All Roles, select one from the list",
        isDefault: true,
    };

    const updatedVisibilityRole = [defaultOption, ...visibilityRoleData];
    // const updatedDocumentVisibilityRole = [defaultOption, ...documentsRoleData];

    const staticIcons = ['PDF', 'XLSX', 'MP4'];

    const {
        control,
        handleSubmit,
        register,
        setValue,
        formState: { errors },
        reset
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            name: '',
            toRoles: [defaultOption],
            includeIndividuals: []
        }
    })

    const {
        control: documentControl,
        handleSubmit: handleSubmitDocument,
        register: registerDocument,
        setValue: setValueDocument,
        watch: watchDocument,
        formState: { errors: documentErrors },
        reset: resetDocument
    } = useForm({
        resolver: yupResolver(documentSchema),
        defaultValues: {
            name: '',
            radioValue: 'url',
            url: '',
            embedCode: '',
            // icon: [],
            category: [],
            toRoles: [defaultOption],
            includeIndividuals: []
        }
    });

    const selectedRadioValue = watchDocument('radioValue');





    const { setLoading } = useSpinner()

    useEffect(() => {
        formsData.fetchRolesAndIndividuals()
        formsData.fetchFormsCategory()
        formsData.fetchForms()
    }, [])


    useEffect(() => {
        setLoading(formsData.loading);
    }, [formsData.loading, setLoading]);

    const [data] = useState(rows)
    const [searchText, setSearchText] = useState('')
    const [formSearchText, setFormSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [formFilteredData, setFormFilteredData] = useState([])
    const [paginationFormModel, setPaginationFormModel] = useState({ page: 0, pageSize: 5 })
    const [paginationDocumentModel, setPaginationDocumentModel] = useState({ page: 0, pageSize: 5 })
    const [open, setOpen] = useState(false)
    const [openAddRole, setOpenAddRole] = useState(false)
    const [openAddDocument, setOpenAddDocument] = useState(false)
    const [openEditDocument, setOpenEditDocument] = useState(false)
    const [radioValue, setRadioValue] = useState('url');
    const [editingFormCategory, setEditingFormCategory] = useState(null)
    const [editingForm, setEditingForm] = useState(null)

    const [openDeleteFormCategory, setOpenDeleteFormCategory] = useState(false)
    const [openDeleteSubmissionForm, setOpenDeleteSubmissionForm] = useState(false)

    const [pagination, setPagination] = useState({
        pageIndex: 0,
        pageSize: 5,
    });
    // const handleClickOpenDeleteFormCategory = () => setOpenDeleteFormCategory(true)

    const handleClickOpenDeleteFormCategory = (row) => {
        setEditingFormCategory(row);
        setOpenDeleteFormCategory(true);
    };

    const handleClickCloseDeleteFormCategory = () => {
        setEditingFormCategory(null)
        setOpenDeleteFormCategory(false)
    }


    const handleClickOpenDeleteSubmissionForm = (row) => {
        setEditingFormCategory(row)
        setOpenDeleteSubmissionForm(true)
    }
    const handleClickCloseDeleteSubmissionForm = () => {
        setEditingFormCategory(null)
        setOpenDeleteSubmissionForm(false)
    }


    const onSubmit = async (data) => {

        let selectedRoles = data.toRoles;
        const isOnlyDefaultSelected =
            selectedRoles.length === 1 &&
            selectedRoles[0]?.roleID === "0";

        if (isOnlyDefaultSelected) {
            selectedRoles = visibilityRoleData;
        }

        const formattedData = {
            name: data.name,
            toRoles: selectedRoles,
            includeIndividuals: data.includeIndividuals
        }

        formsData.createFormCategory(formattedData)
        reset()
        handleCloseAddRole()

    }

    const onSubmitForm = async (data) => {
        let selectedRoles = data.toRoles;

        const isOnlyDefaultSelected =
            selectedRoles.length === 1 &&
            selectedRoles[0]?.roleID === "0";

        if (isOnlyDefaultSelected) {
            selectedRoles = visibilityRoleData;
        }


        const payloadData = {
            name: data.name,
            radioValue: data.radioValue,
            url: data.url,
            embedCode: data.embedCode,
            // icon: data.icon?.[0] || '',
            category: data.category?.[0] || '',
            toRoles: selectedRoles,
            includeIndividuals: data.includeIndividuals
        }

        const res = await formsData.createForm(payloadData)
        if (res.messageCode === 200) {
            handleCloseDocument()
        }
    }


    const onSubmitEditForm = async (data) => {
        let selectedRoles = data.toRoles;

        const isOnlyDefaultSelected =
            selectedRoles.length === 1 &&
            selectedRoles[0]?.roleID === "0";

        if (isOnlyDefaultSelected) {
            selectedRoles = visibilityRoleData;
        }
        const payloadData = {
            formID: editingForm?.typeformID,
            name: data.name,
            radioValue: data.radioValue,
            url: data.url,
            embedCode: data.embedCode,
            // icon: data.icon?.[0] || '',
            category: data.category[0] || '',
            toRoles: selectedRoles,
            includeIndividuals: data.includeIndividuals
        }
        const res = await formsData.updateForm(payloadData)
        if (res.messageCode === 200) {
            handleCloseEditDocument()
        }
    }


    const transformedForms = formsCategoryArray.map((formCategory, index) => ({
        id: formCategory.formID,
        formName: formCategory.formName,
        activeRoles: formCategory.activeRoles.map(role => role.roleName).join(', '),
        activeIndividual: formCategory.activeIndividual.map(ind => ind.salesPeopleName).join(', ')
    }))


    const handleClickOpenEditFormCategory = (row) => {
        const matchedRoles = updatedVisibilityRole.filter(opt =>
            row.activeRoles?.includes(opt.roleName)
        );

        const matchedIndividuals = includeIndividuals.filter(opt =>
            row.activeIndividual?.includes(opt.salesPeopleName)
        );

        setValue('name', row.formName);
        setValue('toRoles', matchedRoles.length ? matchedRoles : [defaultOption]);
        setValue('includeIndividuals', matchedIndividuals);

        setEditingFormCategory(row);
        setOpen(true);
    };


    const handleCloseEditFolder = () => {
        setOpen(false)
        reset()
        setEditingFormCategory(null)
    }


    const handleAddRoleClickOpen = () => setOpenAddRole(true)
    const handleCloseAddRole = () => setOpenAddRole(false)


    const handleAddDocument = () => setOpenAddDocument(true)
    const handleCloseDocument = () => {
        resetDocument()
        setEditingForm(null)
        setOpenAddDocument(false)
    }


    const handleCloseEditDocument = () => {
        resetDocument()
        setEditingForm(null)
        setOpenEditDocument(false)
    }

    const handleConfirmDeleteFormCategory = async () => {
        if (editingFormCategory) {
            await formsData.deleteFormCategory(editingFormCategory.id);
            handleClickCloseDeleteFormCategory();
        }
    };

    const handleConfirmDeleteForm = async () => {
        if (editingFormCategory) {
            await formsData.deleteForm(editingFormCategory.typeformID);
            handleClickCloseDeleteSubmissionForm();
        }
    };




    const [personName, setPersonName] = useState([])
    const [personNameNative, setPersonNameNative] = useState([])

    const handleChange = event => {
        setPersonName(event.target.value)
    }

    const handleChangeRadioButton = (event) => {
        setRadioValue(event.target.value);
    };

    const handleFormCategorySearch = value => {
        setSearchText(value);

        const trimmedValue = value.trim().toLowerCase();

        if (!trimmedValue) {
            setFilteredData([]);
            return;
        }

        const filtered = formsCategoryArray.filter(form => {
            const formMatch = form.formName?.toLowerCase().includes(trimmedValue);
            const roleMatch = form.activeRoles?.some(role =>
                role.roleName?.toLowerCase().includes(trimmedValue)
            );
            const individualMatch = form.activeIndividual?.some(ind =>
                ind.salesPeopleName?.toLowerCase().includes(trimmedValue)
            );
            return formMatch || roleMatch || individualMatch;
        });


        const transformed = filtered.map(folder => ({
            id: folder.formID,
            formName: folder.formName,
            activeRoles: folder.activeRoles.map(role => role.roleName).join(', '),
            activeIndividual: folder.activeIndividual.map(ind => ind.salesPeopleName).join(', ')
        }))

        setFilteredData(transformed)
    }



    const handleEditFolderSubmit = async (data) => {
        if (!editingFormCategory) return


        let selectedRoles = data.toRoles;

        const isOnlyDefaultSelected =
            selectedRoles.length === 1 &&
            selectedRoles[0]?.roleID === "0";

        if (isOnlyDefaultSelected) {
            selectedRoles = visibilityRoleData;
        }


        const formattedData = {
            name: data.name,
            toRoles: selectedRoles,
            includeIndividuals: data.includeIndividuals,
            formCategoryId: editingFormCategory.id
        }

        const res = await formsData.updateFormCategory(formattedData)
        if (res.messageCode === 200) {
            handleCloseEditFolder()
        }

    }

    const handleEditDocument = (rowData) => {
        setOpenEditDocument(true);
        setValueDocument('name', rowData.type_form_name || '');
        setValueDocument('radioValue', rowData.type_form_url ? 'url' : 'embedCode');
        setValueDocument('url', rowData.type_form_url || '');
        setValueDocument('embedCode', rowData.type_form_embed_code || '');
        // setValueDocument('icon', rowData.icon ? [rowData.icon] : []);

        setValueDocument('category', rowData.type_form_categoryID ? [rowData.type_form_categoryID] : []);


        setValueDocument('toRoles', rowData.activeRoles || []);
        setValueDocument('includeIndividuals', rowData.activeIndividual || []);

        setEditingForm(rowData)
    };


    // const getAllValues = (obj) => {
    //     let values = [];

    //     if (Array.isArray(obj)) {
    //         obj.forEach(item => {
    //             values = values.concat(getAllValues(item));
    //         });
    //     } else if (typeof obj === "object" && obj !== null) {
    //         Object.values(obj).forEach(val => {
    //             values = values.concat(getAllValues(val));
    //         });
    //     } else {
    //         values.push(String(obj));
    //     }

    //     return values;
    // };

    // const handleFormSearch = (value) => {
    //     setFormSearchText(value);

    //     if (value.trim() === '') {
    //         setFormFilteredData([]);
    //     } else {
    //         const searchText = value.toLowerCase();

    //         const filtered = formsArray.filter((doc) => {
    //             // Recursively get all values (flatten object)
    //             const getAllValues = (obj) => {
    //                 if (Array.isArray(obj)) {
    //                     return obj.map(getAllValues).join(' ');
    //                 } else if (typeof obj === 'object' && obj !== null) {
    //                     return Object.values(obj).map(getAllValues).join(' ');
    //                 } else {
    //                     if (typeof obj === 'number' && (obj === 1 || obj === 0)) {
    //                         return obj === 1 ? 'true' : 'false'; // Convert isActive style fields
    //                     }
    //                     return String(obj);
    //                 }
    //             };

    //             const combinedValues = getAllValues(doc).toLowerCase();

    //             return combinedValues.includes(searchText);
    //         });

    //         setFormFilteredData(filtered);
    //     }
    // };


    const memoizedColumns = useMemo(() => formsColumns || [], [formsColumns])

    const memoizedData = useMemo(
        () => (Array.isArray(formsArray) ? formsArray : []),
        [formsArray]
    )

    const [globalFilter, setGlobalFilter] = useState('');

    const filteredFormsData = useMemo(() => {
        if (!globalFilter) return memoizedData;

        const filter = globalFilter.toLowerCase();

        // Also normalize the filter by stripping commas/non-digits
        const filterNumeric = filter.replace(/[^0-9.-]+/g, "");

        return memoizedData.filter((row) =>
            Object.values(row).some((value) => {
                if (!value) return false;

                const strVal = String(value).toLowerCase();

                // normalized numeric version of this cell
                const numericVal = strVal.replace(/[^0-9.-]+/g, "");

                return (
                    strVal.includes(filter) ||                // plain text match
                    (filterNumeric && numericVal.includes(filterNumeric)) // numeric match (ignoring commas)
                );
            })
        );
    }, [memoizedData, globalFilter]);


    const memoizedInitialState = useMemo(
        () => ({
            showGlobalFilter: true,
        }),
        []
    )

    useEffect(() => {
        const maxPageIndex = Math.max(0, Math.ceil(memoizedData.length / pagination.pageSize) - 1);
        if (pagination.pageIndex > maxPageIndex) {
            setPagination((p) => ({ ...p, pageIndex: maxPageIndex }));
        }
    }, [memoizedData.length, pagination.pageSize]);



    useEffect(() => {
        const maxPageIndex = Math.max(
            0,
            Math.ceil(memoizedData.length / pagination.pageSize) - 1
        );
        if (pagination.pageIndex > maxPageIndex) {
            setPagination((prev) => ({ ...prev, pageIndex: maxPageIndex }));
        }
    }, [memoizedData.length, pagination.pageIndex, pagination.pageSize]);

    const [sorting, setSorting] = useState([]);



    const extractSortableValue = (row, columnId) => {
        // If your data has nested fields for some columns, adapt this to fetch accordingly
        const raw = row[columnId] ?? row[columnId]; // typically row.total for 'total'
        // special-case numeric columns (add more ids if you have more numeric columns)
        if (columnId === "total") {
            // remove anything that's not digit, dot or minus (handles "1,234.56" or "$1,234.56")
            const n = Number(String(row.total ?? "").replace(/[^0-9.-]+/g, ""));
            return Number.isNaN(n) ? 0 : n;
        }

        // generic numeric detection
        if (typeof raw === "number") return raw;
        const numTry = Number(String(raw ?? "").replace(/[^0-9.-]+/g, ""));
        if (!Number.isNaN(numTry)) return numTry;

        // fallback to string compare (lowercase)
        return String(raw ?? "").toLowerCase();
    };

    // 2) paginatedData: apply sorting on filteredFormsData BEFORE slicing to page
    const paginatedData = useMemo(() => {
        let data = Array.isArray(filteredFormsData) ? [...filteredFormsData] : [];

        if (sorting && sorting.length > 0) {
            // use only last sort (enforce single-column sorting)
            const { id, desc } = sorting[sorting.length - 1];

            data.sort((a, b) => {
                const aVal = extractSortableValue(a, id);
                const bVal = extractSortableValue(b, id);

                // numeric compare if both are numbers, else string compare
                const order =
                    typeof aVal === "number" && typeof bVal === "number"
                        ? (aVal === bVal ? 0 : aVal > bVal ? 1 : -1)
                        : (aVal === bVal ? 0 : aVal > bVal ? 1 : -1);

                return desc ? -order : order;
            });
        }

        const start = pagination.pageIndex * pagination.pageSize;
        return data.slice(start, start + pagination.pageSize);
    }, [filteredFormsData, pagination, sorting]);







    const memoizedFormCategoriesData = useMemo(
        () =>
            Array.isArray(formsCategoryArray)
                ? formsCategoryArray.map((formCategory) => ({
                    id: formCategory.formID,
                    formName: formCategory.formName,
                    activeRoles: formCategory.activeRoles
                        .map((role) => role.roleName)
                        .join(", "),
                    activeIndividual: formCategory.activeIndividual
                        .map((ind) => ind.salesPeopleName)
                        .join(", "),
                }))
                : [],
        [formsCategoryArray]
    );


    const [globalFilterFormsCategories, setGlobalFilterFormsCategories] = useState("");
    const [paginationFormsCategories, setPaginationFormsCategories] = useState({ pageIndex: 0, pageSize: 5 });
    const [sortingFormCategories, setSortingFormCategories] = useState([]);


    const filteredFormsCategoriesData = useMemo(() => {
        let data = [...memoizedFormCategoriesData];

        data.sort((a, b) => a.formName.localeCompare(b.formName));

        if (!globalFilterFormsCategories) return data;

        const filter = globalFilterFormsCategories.toLowerCase();
        return data.filter(
            (row) =>
                row.formName.toLowerCase().includes(filter) ||
                row.activeRoles.toLowerCase().includes(filter) ||
                row.activeIndividual.toLowerCase().includes(filter)
        );
    }, [memoizedFormCategoriesData, globalFilterFormsCategories]);
    const paginatedFormsCategoriesData = useMemo(() => {
        const start = paginationFormsCategories.pageIndex * paginationFormsCategories.pageSize;
        return filteredFormsCategoriesData.slice(
            start,
            start + paginationFormsCategories.pageSize
        );
    }, [filteredFormsCategoriesData, paginationFormsCategories]);



    return (
        <>
            <Card sx={{ pEditing: 0, width: 'auto' }}>
                <CardContent>
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2} className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            Manage Form Categories
                        </Typography>
                        <Button variant='contained'
                            onClick={handleAddRoleClickOpen}
                        >
                            <Icon icon='mdi:plus'></Icon>
                            Add Category
                        </Button>

                    </Box>

                    <Box className="cus-tabel-data cus-fus-table">
                        {/* <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[5, 10, 25, 50]}
                            paginationModel={paginationFormModel}
                            onPaginationModelChange={setPaginationFormModel}
                            rows={searchText ? filteredData : transformedForms}
                            slots={{
                                toolbar: QuickSearchToolbar,
                                footer: () => (
                                    <CustomFooter
                                        totalRecords={
                                            searchText ? filteredData?.length : transformedForms?.length
                                        }
                                    />
                                ),
                                noRowsOverlay: () => (
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            color: 'text.secondary',
                                            padding: '5px'
                                        }}
                                    >
                                        {searchText ? <Typography className='no-data-table'>No data available</Typography> : <Typography className='no-data-table'>No data available</Typography>}
                                    </Box>
                                )
                            }}
                            slotProps={{
                                baseButton: {
                                    variant: 'outlined'
                                },
                                toolbar: {
                                    value: searchText,
                                    clearSearch: () => handleFormCategorySearch(''),
                                    onChange: event => handleFormCategorySearch(event.target.value)
                                }
                            }}
                        /> */}

                        <MaterialReactTable
                            columns={columns}
                            data={paginatedFormsCategoriesData}
                            enableSorting
                            enableMultiSort={false}
                            initialState={{
                                showGlobalFilter: true,
                            }}
                            state={{
                                pagination: paginationFormsCategories,
                                globalFilter: globalFilterFormsCategories,
                                sorting: sortingFormCategories,
                            }}
                            onSortingChange={(updater) => {
                                setSortingFormCategories((prev) => {
                                    const next = typeof updater === "function" ? updater(prev) : updater;
                                    if (!next || next.length === 0) return [];
                                    const last = next[next.length - 1];
                                    return last ? [last] : [];
                                });
                            }}
                            // positionActionsColumn="last"
                            // enableSortingRemoval={false}
                            // sortDescFirst={false}
                            enablePagination={false}
                            manualPagination
                            enableGlobalFilter
                            // enableToolbarInternalActions
                            enableColumnActions={false}
                            enableDensityToggle={false}
                            enableFullScreenToggle={false}
                            enableColumnFilters={false}
                            // enableRowActions={true}
                            onPaginationChange={setPaginationFormsCategories}
                            onGlobalFilterChange={setGlobalFilterFormsCategories}
                            rowCount={filteredFormsCategoriesData?.length}

                            positionGlobalFilter="left"
                            globalFilterFn="includesString"
                            muiSearchTextFieldProps={{
                                size: 'small',
                                sx: { width: '400px', minWidth: '300px' },
                                value: globalFilterFormsCategories,
                                onChange: (e) => {
                                    setGlobalFilterFormsCategories(e.target.value);
                                    setPaginationFormsCategories((p) => ({ ...p, pageIndex: 0 }));
                                },
                                InputProps: {
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            {globalFilterFormsCategories && (
                                                <IconButton
                                                    onClick={() => {
                                                        setGlobalFilterFormsCategories('');
                                                        setPaginationFormsCategories((p) => ({ ...p, pageIndex: 0 }));
                                                    }}
                                                    edge="end"
                                                >
                                                    <Icon icon="mdi:close" fontSize={18} />
                                                </IconButton>
                                            )}
                                        </InputAdornment>
                                    ),
                                },

                            }}
                            renderToolbarInternalActions={() => <Box sx={{ flexGrow: 1 }} />}
                            muiTablePaperProps={{
                                sx: { backgroundColor: 'transparent', boxShadow: 'none' },
                            }}
                            muiTableContainerProps={{
                                sx: { backgroundColor: 'transparent' },
                            }}
                            muiPaperProps={{
                                elevation: 0,
                                sx: { backgroundColor: 'transparent', boxShadow: 'none', p: 0 },
                            }}
                            muiTableProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadRowProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadCellProps={{
                                sx: { backgroundColor: 'transparent', borderBottom: 'none' },
                            }}
                            muiTableBodyProps={{
                                sx: {
                                    backgroundColor: 'transparent',
                                    '& tr': { backgroundColor: 'transparent' },
                                    '& tr:hover': { backgroundColor: 'transparent' },
                                    '& td': {
                                        textAlign: 'left',
                                        backgroundColor: 'transparent',
                                        borderBottom: 'none',
                                    },
                                },
                            }}
                            muiTableBodyCellProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableRowProps={{
                                sx: { backgroundColor: 'transparent' },
                            }}
                            muiTopToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
                            muiBottomToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
                            renderTopToolbarCustomActions={() => (
                                <Box
                                    className="custom_row_page_wrrpr"
                                    sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}
                                >
                                    <FormControl size="small" sx={{ minWidth: 120 }}>
                                        <InputLabel>Show</InputLabel>
                                        <Select
                                            value={paginationFormsCategories.pageSize}
                                            label=""
                                            onChange={(e) =>
                                                setPaginationFormsCategories((prev) => ({
                                                    ...prev,
                                                    pageSize: Number(e.target.value),
                                                    pageIndex: 0,
                                                }))
                                            }
                                        >
                                            {[5, 25, 50, 100].map((pageSize) => (
                                                <MenuItem key={pageSize} value={pageSize}>
                                                    {pageSize}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Box>
                            )}
                            muiTablePaginationProps={{
                                rowsPerPageOptions: [],
                                showFirstButton: true,
                                showLastButton: true,
                            }}

                            renderBottomToolbarCustomActions={() => {
                                const totalRecords = filteredFormsCategoriesData?.length;

                                return (
                                    <Box
                                        className="custom_row_pagination_wrrpr"
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            p: 1,
                                            width: '100%'
                                        }}
                                    >
                                        <Typography variant="body2">
                                            Total Records: {totalRecords}
                                        </Typography>

                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexGrow: 1 }}>
                                            <TablePagination
                                                component="div"
                                                count={filteredFormsCategoriesData?.length}
                                                page={paginationFormsCategories.pageIndex}
                                                onPageChange={(_, newPage) =>
                                                    setPaginationFormsCategories((prev) => ({ ...prev, pageIndex: newPage }))
                                                }
                                                rowsPerPage={paginationFormsCategories.pageSize}
                                                rowsPerPageOptions={[]}
                                                onRowsPerPageChange={undefined}
                                                showFirstButton
                                                showLastButton
                                            />
                                        </Box>
                                    </Box>
                                );
                            }}

                            renderEmptyRowsFallback={() => (
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                    <Typography className="no-data-table">No data available</Typography>
                                </Box>
                            )}
                        />

                    </Box>
                    <Typography sx={{ marginTop: '40px', marginBottom: '40px' }}><hr /></Typography>

                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2} className="general-title"
                    >

                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            Manage Forms
                        </Typography>
                        <Button variant='contained'
                            onClick={handleAddDocument}
                        >
                            <Icon icon='mdi:plus'></Icon>
                            Add Form
                        </Button>
                    </Box>
                    <Box className="cus-tabel-data cus-fus-table">
                        {/* <DataGrid
                            autoHeight
                            columns={formsColumns}
                            pageSizeOptions={[5, 10, 25, 50]}
                            paginationModel={paginationDocumentModel}
                            slots={{
                                toolbar: QuickSearchToolbar,
                                footer: () => <CustomFooter totalRecords={formFilteredData?.length || formsArray?.length} />,
                                noRowsOverlay: () => (
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            color: 'text.secondary',
                                            padding: '5px'
                                        }}
                                    >
                                        {formSearchText ? <Typography className='no-data-table'>No data available</Typography> : <Typography className='no-data-table'>No data available</Typography>}
                                    </Box>
                                )
                            }}
                            onPaginationModelChange={setPaginationDocumentModel}
                            rows={formSearchText ? formFilteredData : formsArray}
                            getRowId={row => row?.typeformID}
                            slotProps={{
                                baseButton: { variant: 'outlined' },
                                toolbar: {
                                    value: formSearchText,
                                    clearSearch: () => handleFormSearch(''),
                                    onChange: event => handleFormSearch(event.target.value)
                                }
                            }}
                        /> */}

                        {/* 
                        <MaterialReactTable
                            columns={formsColumns}
                            data={formSearchText ? formFilteredData : formsArray}
                            enableColumnActions={false} // hides ⋮ menu
                            enableColumnFilters={false} // hides filter row
                            enableSorting // enable sorting globally
                            enableSortingRemoval={true} // allows cycle ASC → DESC → NONE
                            initialState={{
                                pagination: { pageIndex: 0, pageSize: 10 },
                            }}
                            muiTableContainerProps={{ sx: { maxHeight: '600px' } }}
                            muiToolbarAlertBannerProps={
                                !formSearchText && formsArray.length === 0
                                    ? { color: 'error', children: 'No data available' }
                                    : undefined
                            }
                            renderTopToolbarCustomActions={() => (
                                <QuickSearchToolbar
                                    value={formSearchText}
                                    onChange={(event) => handleFormSearch(event.target.value)}
                                    clearSearch={() => handleFormSearch('')}
                                />
                            )}
                        />
 */}


                        <MaterialReactTable
                            columns={memoizedColumns}
                            data={paginatedData}
                            enableSorting
                            enableMultiSort={false}
                            initialState={memoizedInitialState}
                            state={{
                                pagination,
                                globalFilter,
                                sorting,
                            }}
                            onSortingChange={(updater) => {
                                setSorting((prev) => {
                                    const next = typeof updater === "function" ? updater(prev) : updater;
                                    if (!next || next.length === 0) return [];
                                    const last = next[next.length - 1];
                                    return last ? [last] : [];
                                });
                            }}
                            // positionActionsColumn="last"
                            // enableSortingRemoval={false}
                            // sortDescFirst={false}
                            enablePagination={false}
                            manualPagination
                            enableGlobalFilter
                            // enableToolbarInternalActions
                            enableColumnActions={false}
                            enableDensityToggle={false}
                            enableFullScreenToggle={false}
                            enableColumnFilters={false}
                            // enableRowActions={true}
                            onPaginationChange={setPagination}
                            onGlobalFilterChange={setGlobalFilter}
                            rowCount={filteredFormsData.length}

                            positionGlobalFilter="left"
                            globalFilterFn="includesString"
                            muiSearchTextFieldProps={{
                                size: 'small',
                                sx: { width: '400px', minWidth: '300px' },
                                value: globalFilter,
                                onChange: (e) => {
                                    setGlobalFilter(e.target.value);
                                    setPagination((p) => ({ ...p, pageIndex: 0 }));
                                },
                                InputProps: {
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            {globalFilter && (
                                                <IconButton
                                                    onClick={() => {
                                                        setGlobalFilter('');
                                                        setPagination((p) => ({ ...p, pageIndex: 0 }));
                                                    }}
                                                    edge="end"
                                                >
                                                    <Icon icon="mdi:close" fontSize={18} />
                                                </IconButton>
                                            )}
                                        </InputAdornment>
                                    ),
                                },

                            }}
                            renderToolbarInternalActions={() => <Box sx={{ flexGrow: 1 }} />}
                            muiTablePaperProps={{
                                sx: { backgroundColor: 'transparent', boxShadow: 'none' },
                            }}
                            muiTableContainerProps={{
                                sx: { backgroundColor: 'transparent' },
                            }}
                            muiPaperProps={{
                                elevation: 0,
                                sx: { backgroundColor: 'transparent', boxShadow: 'none', p: 0 },
                            }}
                            muiTableProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadRowProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadCellProps={{
                                sx: { backgroundColor: 'transparent', borderBottom: 'none' },
                            }}
                            muiTableBodyProps={{
                                sx: {
                                    backgroundColor: 'transparent',
                                    '& tr': { backgroundColor: 'transparent' },
                                    '& tr:hover': { backgroundColor: 'transparent' },
                                    '& td': {
                                        textAlign: 'left',
                                        backgroundColor: 'transparent',
                                        borderBottom: 'none',
                                    },
                                },
                            }}
                            muiTableBodyCellProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableRowProps={{
                                sx: { backgroundColor: 'transparent' },
                            }}
                            muiTopToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
                            muiBottomToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
                            renderTopToolbarCustomActions={() => (
                                <Box
                                    className="custom_row_page_wrrpr"
                                    sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}
                                >
                                    <FormControl size="small" sx={{ minWidth: 120 }}>
                                        <InputLabel>Show</InputLabel>
                                        <Select
                                            value={pagination.pageSize}
                                            label=""
                                            onChange={(e) =>
                                                setPagination((prev) => ({
                                                    ...prev,
                                                    pageSize: Number(e.target.value),
                                                    pageIndex: 0,
                                                }))
                                            }
                                        >
                                            {[5, 25, 50, 100].map((pageSize) => (
                                                <MenuItem key={pageSize} value={pageSize}>
                                                    {pageSize}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Box>
                            )}
                            muiTablePaginationProps={{
                                rowsPerPageOptions: [],
                                showFirstButton: true,
                                showLastButton: true,
                            }}

                            renderBottomToolbarCustomActions={() => {
                                const totalRecords = filteredFormsData.length;

                                return (
                                    <Box
                                        className="custom_row_pagination_wrrpr"
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            p: 1,
                                            width: '100%'
                                        }}
                                    >
                                        <Typography variant="body2">
                                            Total Records: {totalRecords}
                                        </Typography>

                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexGrow: 1 }}>
                                            <TablePagination
                                                component="div"
                                                count={filteredFormsData.length}
                                                page={pagination.pageIndex}
                                                onPageChange={(_, newPage) =>
                                                    setPagination((prev) => ({ ...prev, pageIndex: newPage }))
                                                }
                                                rowsPerPage={pagination.pageSize}
                                                rowsPerPageOptions={[]}
                                                onRowsPerPageChange={undefined}
                                                showFirstButton
                                                showLastButton
                                            />
                                        </Box>
                                    </Box>
                                );
                            }}

                            renderEmptyRowsFallback={() => (
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                    <Typography className="no-data-table">No data available</Typography>
                                </Box>
                            )}
                        />

                    </Box>
                </CardContent>
            </Card >


            {/* ADD FORM CATEGORY MODAL */}
            <Dialog
                open={openAddRole}
                onClose={handleCloseAddRole}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Add New Category
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseAddRole}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <DialogContent >
                        <CustomTextField
                            fullWidth
                            label='Name'
                            {...register('name')}
                            error={!!errors.name}
                            helperText={errors.name?.message}
                            sx={{ mb: 4 }}
                        />
                        <Typography sx={{ mb: 4 }}>
                            Visibility
                        </Typography>

                        <Controller
                            name="toRoles"
                            control={control}
                            render={({ field }) => {
                                const defaultOption = updatedVisibilityRole.find(opt => opt?.isDefault);

                                const handleChange = (_, newValue = []) => {
                                    const justSelected = newValue.at(-1);

                                    if (justSelected?.isDefault) {
                                        field.onChange([defaultOption]);
                                        return;
                                    }

                                    const filtered = newValue.filter(opt => !opt?.isDefault);
                                    field.onChange(filtered);
                                };

                                const value = field.value || [];

                                return (
                                    <CustomAutocomplete
                                        multiple
                                        options={updatedVisibilityRole}
                                        filterSelectedOptions={false}
                                        sx={{ width: '100%', mb: 4 }}
                                        getOptionLabel={(option) => option?.roleName || option.label || ''}
                                        value={value}
                                        onChange={handleChange}
                                        isOptionEqualToValue={(option, value) => option.roleID === value.roleID}
                                        renderInput={(params) => (
                                            <CustomTextField
                                                {...params}
                                                label="To Role(s)"
                                                error={!!errors.toRoles}
                                                helperText={errors.toRoles?.message}
                                            />
                                        )}
                                    />
                                );
                            }}
                        />



                        <Controller
                            name="includeIndividuals"
                            control={control}
                            render={({ field }) => {

                                const handleChange = (_, newValue = []) => {
                                    const filtered = newValue.filter(opt => !opt?.isDefault);
                                    field.onChange(filtered);
                                };

                                const value = field.value || [];

                                return (
                                    <CustomAutocomplete
                                        multiple
                                        options={includeIndividuals}
                                        filterSelectedOptions={false}
                                        sx={{ width: '100%', mb: 4 }}
                                        getOptionLabel={(option) => option?.salesPeopleName || option.label || ''}
                                        value={value}
                                        onChange={handleChange}
                                        isOptionEqualToValue={(option, value) => option.salesPeopleID === value.salesPeopleID}
                                        renderInput={(params) => (
                                            <CustomTextField
                                                {...params}
                                                label="Include Individual(s)"
                                            // error={!!errors.includeIndividuals}
                                            // helperText={errors.includeIndividuals?.message}
                                            />
                                        )}
                                    />
                                );
                            }}
                        />

                    </DialogContent>
                    <DialogActions >
                        <Button onClick={handleCloseAddRole} variant='outlined'>Close</Button>
                        <Button variant='contained' color='warning' type='submit'>Save</Button>
                    </DialogActions >
                </form>
            </Dialog >


            {/* EDIT FORM CATEGORY MODAL */}
            <Dialog
                open={open}
                onClose={handleCloseEditFolder}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Form Category
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseEditFolder}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <form onSubmit={handleSubmit(handleEditFolderSubmit)} noValidate>

                    <DialogContent >

                        <CustomTextField
                            fullWidth
                            label='Name'
                            {...register('name')}
                            error={!!errors.name}
                            helperText={errors.name?.message}
                            sx={{ mb: 4 }}
                        />
                        <Typography sx={{ mb: 4 }}>
                            Visibility
                        </Typography>

                        <Controller
                            name="toRoles"
                            control={control}
                            render={({ field }) => {
                                const defaultOption = updatedVisibilityRole.find(opt => opt?.isDefault);

                                const handleChange = (_, newValue = []) => {
                                    const justSelected = newValue.at(-1);

                                    if (justSelected?.isDefault) {
                                        field.onChange([defaultOption]);
                                        return;
                                    }

                                    const filtered = newValue.filter(opt => !opt?.isDefault);
                                    field.onChange(filtered);
                                };

                                const value = field.value || [];

                                return (
                                    <CustomAutocomplete
                                        multiple
                                        options={updatedVisibilityRole}
                                        filterSelectedOptions={false}
                                        sx={{ width: '100%', mb: 4 }}
                                        getOptionLabel={(option) => option?.roleName || option.label || ''}
                                        value={value}
                                        onChange={handleChange}
                                        isOptionEqualToValue={(option, value) => option.roleID === value.roleID}
                                        renderInput={(params) => (
                                            <CustomTextField
                                                {...params}
                                                label="To Role(s)"
                                                error={!!errors.toRoles}
                                                helperText={errors.toRoles?.message}
                                            />
                                        )}
                                    />
                                );
                            }}
                        />



                        <Controller
                            name="includeIndividuals"
                            control={control}
                            render={({ field }) => {

                                const handleChange = (_, newValue = []) => {
                                    const filtered = newValue.filter(opt => !opt?.isDefault);
                                    field.onChange(filtered);
                                };

                                const value = field.value || [];

                                return (
                                    <CustomAutocomplete
                                        multiple
                                        options={includeIndividuals}
                                        filterSelectedOptions={false}
                                        sx={{ width: '100%', mb: 4 }}
                                        getOptionLabel={(option) => option?.salesPeopleName || option.label || ''}
                                        value={value}
                                        onChange={handleChange}
                                        isOptionEqualToValue={(option, value) => option.salesPeopleID === value.salesPeopleID}
                                        renderInput={(params) => (
                                            <CustomTextField
                                                {...params}
                                                label="Include Individual(s)"
                                            // error={!!errors.includeIndividuals}
                                            // helperText={errors.includeIndividuals?.message}
                                            />
                                        )}
                                    />
                                );
                            }}
                        />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleCloseEditFolder} variant='outlined'>Close</Button>
                        <Button variant='contained' color='warning' type='submit'>Save</Button>
                    </DialogActions >
                </form>
            </Dialog >


            {/* ADD FORM MODAL */}
            <Dialog open={openAddDocument} onClose={handleCloseDocument} aria-labelledby='customized-dialog-title' sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}>
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange" }}>
                    <Typography variant='h6' component='span' color="white">Add New Form</Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseDocument}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <form onSubmit={handleSubmitDocument(onSubmitForm)} noValidate>
                    <DialogContent>
                        <CustomTextField
                            fullWidth
                            label='Name'
                            {...registerDocument('name')}
                            error={!!documentErrors.name}
                            helperText={documentErrors.name?.message}
                            sx={{ mb: 4 }}
                        />


                        <FormControl sx={{ mb: 4 }}>
                            <Controller
                                name="radioValue"
                                control={documentControl}
                                render={({ field }) => (
                                    <RadioGroup row {...field}>
                                        <FormControlLabel value="url" control={<Radio />} label="URL" />
                                        <FormControlLabel value="embedCode" control={<Radio />} label="Embed Code" />
                                    </RadioGroup>
                                )}
                            />
                        </FormControl>

                        {selectedRadioValue === 'url' && (
                            <CustomTextField
                                fullWidth
                                label='URL'
                                {...registerDocument('url')}
                                error={!!documentErrors.url}
                                helperText={documentErrors.url?.message}
                                placeholder="Form URL"
                                sx={{ mb: 4 }}
                            />
                        )}

                        {selectedRadioValue === 'embedCode' && (
                            <CustomTextField
                                fullWidth
                                label='Embed Code'
                                {...registerDocument('embedCode')}
                                error={!!documentErrors.embedCode}
                                helperText={documentErrors.embedCode?.message}
                                placeholder="Embed Code"
                                multiline
                                rows={4}
                                sx={{ mb: 4 }}
                            />
                        )}


                        <Controller
                            name="category"
                            control={documentControl}
                            render={({ field }) => {
                                const handleChange = (event) => {
                                    const value = event.target.value;
                                    if (value === "") {
                                        field.onChange([]);
                                    } else {
                                        field.onChange([value]);
                                    }
                                };

                                const getSelectedCategoryName = (selectedId) => {
                                    if (!selectedId) {
                                        return "-- Select Category --";
                                    }
                                    const selectedFormCategory = formsCategoryArray.find(formCategory => formCategory.formID === selectedId);
                                    return selectedFormCategory ? selectedFormCategory.formName : "-- Select Category --";
                                };

                                return (
                                    <CustomTextField
                                        select
                                        fullWidth
                                        label="Category"
                                        SelectProps={{
                                            MenuProps,
                                            displayEmpty: true,
                                            renderValue: (selected) => getSelectedCategoryName(selected),
                                        }}
                                        sx={{ mb: 4 }}
                                        error={!!documentErrors.category}
                                        helperText={documentErrors.category?.message}
                                        value={field.value.length > 0 ? field.value[0] : ""}
                                        onChange={handleChange}
                                    >
                                        <MenuItem value="">
                                            -- Select Category --
                                        </MenuItem>

                                        {formsCategoryArray.map(formCategory => (
                                            <MenuItem key={formCategory.formID} value={formCategory.formID}>
                                                {formCategory.formName}
                                            </MenuItem>
                                        ))}
                                    </CustomTextField>
                                );
                            }}
                        />



                        {/* <Controller
                            name="folder"
                            control={documentControl}
                            render={({ field }) => {
                                const handleChange = (event) => {
                                    const value = event.target.value;
                                    if (value === "") {
                                        field.onChange([]);
                                    } else {
                                        field.onChange([value]);
                                    }
                                };

                                return (
                                    <CustomTextField
                                        select
                                        fullWidth
                                        label="Folder"
                                        SelectProps={{
                                            MenuProps,
                                            displayEmpty: true,
                                            renderValue: (selected) => {
                                                console.log(selected, "ddd")
                                                if (!selected || selected.length === 0) {
                                                    return "-- Select Folder --";
                                                }
                                                return selected;
                                            },
                                        }}
                                        sx={{ mb: 4 }}
                                        error={!!documentErrors.folder}
                                        helperText={documentErrors.folder?.message}

                                        value={field.value.length > 0 ? field.value[0] : ""}
                                        onChange={handleChange}
                                    >
                                        <MenuItem value="">
                                            -- Select Folder --
                                        </MenuItem>

                                        {formsCategoryArray.map(folder => (
                                            <MenuItem key={folder.documenation_folder_category_ID} value={folder.documenation_folder_category_ID}>
                                                {folder.folderName}
                                            </MenuItem>
                                        ))}
                                    </CustomTextField>
                                );
                            }}
                        /> */}


                        <Typography sx={{ mb: 4 }}>Document Visibility</Typography>

                        <Controller
                            name="toRoles"
                            control={documentControl}
                            render={({ field }) => {
                                const defaultOption = updatedVisibilityRole.find(opt => opt?.isDefault);

                                const handleChange = (_, newValue = []) => {
                                    const justSelected = newValue.at(-1);

                                    if (justSelected?.isDefault) {
                                        field.onChange([defaultOption]);
                                        return;
                                    }

                                    const filtered = newValue.filter(opt => !opt?.isDefault);
                                    field.onChange(filtered);
                                };

                                const value = field.value || [];

                                return (
                                    <CustomAutocomplete
                                        multiple
                                        options={updatedVisibilityRole}
                                        filterSelectedOptions={false}
                                        sx={{ width: '100%', mb: 4 }}
                                        getOptionLabel={(option) => option?.roleName || option.label || ''}
                                        value={value}
                                        onChange={handleChange}
                                        isOptionEqualToValue={(option, value) => option.roleID === value.roleID}
                                        renderInput={(params) => (
                                            <CustomTextField
                                                {...params}
                                                label="To Role(s)"
                                                error={!!documentErrors.toRoles}
                                                helperText={documentErrors.toRoles?.message}
                                            />
                                        )}
                                    />
                                );
                            }}
                        />



                        <Controller
                            name="includeIndividuals"
                            control={documentControl}
                            render={({ field }) => {

                                const handleChange = (_, newValue = []) => {
                                    const filtered = newValue.filter(opt => !opt?.isDefault);
                                    field.onChange(filtered);
                                };

                                const value = field.value || [];

                                return (
                                    <CustomAutocomplete
                                        multiple
                                        options={includeIndividuals}
                                        filterSelectedOptions={false}
                                        sx={{ width: '100%', mb: 4 }}
                                        getOptionLabel={(option) => option?.salesPeopleName || option.label || ''}
                                        value={value}
                                        onChange={handleChange}
                                        isOptionEqualToValue={(option, value) => option.salesPeopleID === value.salesPeopleID}
                                        renderInput={(params) => (
                                            <CustomTextField
                                                {...params}
                                                label="Include Individual(s)"
                                            // error={!!documentErrors.includeIndividuals}
                                            // helperText={documentErrors.includeIndividuals?.message}
                                            />
                                        )}
                                    />
                                );
                            }}
                        />
                    </DialogContent>

                    <DialogActions>
                        <Button onClick={handleCloseDocument} variant='outlined'>Close</Button>
                        <Button variant='contained' color='warning' type='submit'>Save</Button>
                    </DialogActions>
                </form>
            </Dialog>




            {/* EDIT FORM MODAL */}
            <Dialog
                open={openEditDocument}
                onClose={handleCloseEditDocument}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Form
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseEditDocument}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <form onSubmit={handleSubmitDocument(onSubmitEditForm)} noValidate>
                    <DialogContent>
                        <CustomTextField
                            fullWidth
                            label='Name'
                            {...registerDocument('name')}
                            error={!!documentErrors.name}
                            helperText={documentErrors.name?.message}
                            sx={{ mb: 4 }}
                        />


                        <FormControl sx={{ mb: 4 }}>
                            <Controller
                                name="radioValue"
                                control={documentControl}
                                render={({ field }) => (
                                    <RadioGroup row {...field}>
                                        <FormControlLabel value="url" control={<Radio />} label="URL" />
                                        <FormControlLabel value="embedCode" control={<Radio />} label="Embed Code" />
                                    </RadioGroup>
                                )}
                            />
                        </FormControl>

                        {selectedRadioValue === 'url' && (
                            <CustomTextField
                                fullWidth
                                label='URL'
                                {...registerDocument('url')}
                                error={!!documentErrors.url}
                                helperText={documentErrors.url?.message}
                                placeholder="Form URL"
                                sx={{ mb: 4 }}
                            />
                        )}

                        {selectedRadioValue === 'embedCode' && (
                            <CustomTextField
                                fullWidth
                                label='Embed Code'
                                {...registerDocument('embedCode')}
                                error={!!documentErrors.embedCode}
                                helperText={documentErrors.embedCode?.message}
                                placeholder="Embed Code"
                                multiline
                                rows={4}
                                sx={{ mb: 4 }}
                            />
                        )}

                        {/* <Controller
                            name="icon"
                            control={documentControl}
                            render={({ field }) => {
                                const handleChange = (event) => {
                                    const value = event.target.value;
                                    if (value === "") {
                                        field.onChange([]);
                                    } else {
                                        field.onChange([value]);
                                    }
                                };

                                return (
                                    <CustomTextField
                                        select
                                        fullWidth
                                        label="Icon"
                                        SelectProps={{
                                            MenuProps,
                                            displayEmpty: true,
                                            renderValue: (selected) => {
                                                if (!selected || selected.length === 0) {
                                                    return "-- Select Icon --";
                                                }
                                                return selected;
                                            },
                                        }}
                                        sx={{ mb: 4 }}
                                        error={!!documentErrors.icon}
                                        helperText={documentErrors.icon?.message}
                                        value={field.value.length > 0 ? field.value[0] : ""}
                                        onChange={handleChange}
                                    >
                                        <MenuItem value="">
                                            -- Select Icon --
                                        </MenuItem>

                                        {staticIcons.map((icon) => (
                                            <MenuItem key={icon} value={icon}>
                                                {icon}
                                            </MenuItem>
                                        ))}
                                    </CustomTextField>
                                );
                            }}
                        /> */}

                        {/* <Controller
                            name="folder"
                            control={documentControl}
                            render={({ field }) => {
                                const handleChange = (event) => {
                                    const value = event.target.value;
                                    if (value === "") {
                                        field.onChange([]);
                                    } else {
                                        field.onChange([value]);
                                    }
                                };

                                return (
                                    <CustomTextField
                                        select
                                        fullWidth
                                        label="Folder"
                                        SelectProps={{
                                            MenuProps,
                                            displayEmpty: true,
                                            renderValue: (selected) => {
                                                if (!selected || selected.length === 0) {
                                                    return "-- Select Folder --";
                                                }
                                                return selected;
                                            },
                                        }}
                                        sx={{ mb: 4 }}
                                        error={!!documentErrors.folder}
                                        helperText={documentErrors.folder?.message}

                                        value={field.value.length > 0 ? field.value[0] : ""}
                                        onChange={handleChange}
                                    >
                                        <MenuItem value="">
                                            -- Select Folder --
                                        </MenuItem>

                                        {formsCategoryArray.map(folder => (
                                            <MenuItem key={folder.documenation_folder_category_ID} value={folder.folderName}>
                                                {folder.folderName}
                                            </MenuItem>
                                        ))}
                                    </CustomTextField>
                                );
                            }}
                        /> */}
                        <Controller
                            name="category"
                            control={documentControl}
                            render={({ field }) => {
                                const handleChange = (event) => {
                                    const value = event.target.value;
                                    if (value === "") {
                                        field.onChange([]);
                                    } else {
                                        field.onChange([value]);
                                    }
                                };

                                const getSelectedCategoryName = (selectedId) => {
                                    if (!selectedId) {
                                        return "-- Select Category --";
                                    }
                                    const selectedFormCategory = formsCategoryArray.find(formCategory => formCategory.formID === selectedId);
                                    return selectedFormCategory ? selectedFormCategory.formName : "-- Select Category --";
                                };

                                return (
                                    <CustomTextField
                                        select
                                        fullWidth
                                        label="Category"
                                        SelectProps={{
                                            MenuProps,
                                            displayEmpty: true,
                                            renderValue: (selected) => getSelectedCategoryName(selected),
                                        }}
                                        sx={{ mb: 4 }}
                                        error={!!documentErrors.category}
                                        helperText={documentErrors.category?.message}
                                        value={field.value.length > 0 ? field.value[0] : ""}
                                        onChange={handleChange}
                                    >
                                        <MenuItem value="">
                                            -- Select Category --
                                        </MenuItem>

                                        {formsCategoryArray.map(formCategory => (
                                            <MenuItem key={formCategory.formID} value={formCategory.formID}>
                                                {formCategory.formName}
                                            </MenuItem>
                                        ))}
                                    </CustomTextField>
                                );
                            }}
                        />

                        <Typography sx={{ mb: 4 }}>Document Visibility</Typography>

                        <Controller
                            name="toRoles"
                            control={documentControl}
                            render={({ field }) => {
                                const defaultOption = updatedVisibilityRole.find(opt => opt?.isDefault);

                                const handleChange = (_, newValue = []) => {
                                    const justSelected = newValue.at(-1);

                                    if (justSelected?.isDefault) {
                                        field.onChange([defaultOption]);
                                        return;
                                    }

                                    const filtered = newValue.filter(opt => !opt?.isDefault);
                                    field.onChange(filtered);
                                };

                                const value = field.value || [];

                                return (
                                    <CustomAutocomplete
                                        multiple
                                        options={updatedVisibilityRole}
                                        filterSelectedOptions={false}
                                        sx={{ width: '100%', mb: 4 }}
                                        getOptionLabel={(option) => option?.roleName || option.label || ''}
                                        value={value}
                                        onChange={handleChange}
                                        isOptionEqualToValue={(option, value) => option.roleID === value.roleID}
                                        renderInput={(params) => (
                                            <CustomTextField
                                                {...params}
                                                label="To Role(s)"
                                                error={!!documentErrors.toRoles}
                                                helperText={documentErrors.toRoles?.message}
                                            />
                                        )}
                                    />
                                );
                            }}
                        />



                        <Controller
                            name="includeIndividuals"
                            control={documentControl}
                            render={({ field }) => {

                                const handleChange = (_, newValue = []) => {
                                    const filtered = newValue.filter(opt => !opt?.isDefault);
                                    field.onChange(filtered);
                                };

                                const value = field.value || [];

                                return (
                                    <CustomAutocomplete
                                        multiple
                                        options={includeIndividuals}
                                        filterSelectedOptions={false}
                                        sx={{ width: '100%', mb: 4 }}
                                        getOptionLabel={(option) => option?.salesPeopleName || option.label || ''}
                                        value={value}
                                        onChange={handleChange}
                                        isOptionEqualToValue={(option, value) => option.salesPeopleID === value.salesPeopleID}
                                        renderInput={(params) => (
                                            <CustomTextField
                                                {...params}
                                                label="Include Individual(s)"
                                            // error={!!documentErrors.includeIndividuals}
                                            // helperText={documentErrors.includeIndividuals?.message}
                                            />
                                        )}
                                    />
                                );
                            }}
                        />
                    </DialogContent>

                    <DialogActions>
                        <Button onClick={handleCloseEditDocument} variant='outlined'>Close</Button>
                        <Button variant='contained' color='warning' type='submit'>Save</Button>
                    </DialogActions>
                </form>
            </Dialog>


            {/* DELETE FORM CATEGORY MODAL */}
            <Dialog
                open={openDeleteFormCategory}
                onClose={handleClickCloseDeleteFormCategory}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#ea5455" }}>
                    <Typography variant='h6' component='span' color="white">
                        Delete Form Category
                    </Typography>
                    <CustomCloseButton className="cus-secondary-redclose" aria-label='close' onClick={handleClickCloseDeleteFormCategory}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Are you sure to delete this Category?
                    </Typography>
                </DialogContent>
                <DialogActions className="cus-secondary-redbtn" >
                    <Button onClick={handleClickCloseDeleteFormCategory} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' type='submit' onClick={handleConfirmDeleteFormCategory} >Yes</Button>
                </DialogActions >
            </Dialog >


            {/* DELETE/IN-ACTIVE FORM MODAL */}
            <Dialog
                open={openDeleteSubmissionForm}
                onClose={handleClickCloseDeleteSubmissionForm}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#ea5455" }}>
                    <Typography variant='h6' component='span' color="white">
                        In-Active Submission Form
                    </Typography>
                    <CustomCloseButton className="cus-secondary-redclose" aria-label='close' onClick={handleClickCloseDeleteSubmissionForm}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Are you sure to in-active this form?
                    </Typography>
                </DialogContent>
                <DialogActions className="cus-secondary-redbtn" >
                    <Button onClick={handleClickCloseDeleteSubmissionForm} variant='outlined'>Cancel</Button>
                    <Button variant='contained' color='warning' type='submit' onClick={handleConfirmDeleteForm}>Proceed</Button>
                </DialogActions >
            </Dialog >

        </>
    )
}

export default Forms
