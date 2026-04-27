// ** React Imports
import { useEffect, useMemo, useState } from 'react'
import CircularProgress from '@mui/material/CircularProgress'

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
    InputAdornment,
    InputLabel,
    Select,
    TablePagination,
    Menu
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
import { resourceCenter } from 'src/hooks/settings/resourceCenter'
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
    folder: yup.array().of(yup.string()),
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



const ResourceCenter = () => {
    const columns = useMemo(() => [
        {
            accessorKey: 'folderName', // key in your data
            header: 'Name',
            enableSorting: true,
            size: 250,
            accessorFn: (row) => row.folderName?.trim().toLowerCase(), // normalize for sorting
            Cell: ({ row }) => (
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {row.original.folderName}
                </Typography>
            ),
        },
        {
            accessorKey: 'actions', // virtual key, no sorting
            header: 'Actions',
            enableSorting: false,
            size: 150,
            Cell: ({ row }) => (
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <IconButton
                        onClick={() => handleClickOpenEditFolder(row.original)}
                        sx={{
                            color: 'orange',
                            '&:hover': { backgroundColor: 'rgba(255, 165, 0, 0.2)' },
                        }}
                    >
                        <Icon icon="mdi:square-edit-outline" width={20} height={20} />
                    </IconButton>
                    <IconButton
                        onClick={() => handleClickOpenRemoveFolder(row.original)}
                        sx={{
                            color: 'red',
                            '&:hover': { backgroundColor: 'rgba(255, 0, 0, 0.1)' },
                        }}
                    >
                        <Icon icon="mdi:delete-outline" width={20} height={20} />
                    </IconButton>
                </Box>
            ),
        },
    ], []);



    const documentColumns = useMemo(() => [
        {
            accessorKey: 'documentName',
            header: 'Name',
            enableSorting: true,
            size: 150,
            accessorFn: (row) => row.documentName?.trim().toLowerCase(),
            Cell: ({ row }) => (
                <Typography noWrap variant="body2" sx={{ fontWeight: 600 }}>
                    {row.original.documentName}
                </Typography>
            ),
        },
        {
            accessorKey: 'url',
            header: 'URL / Embed',
            enableSorting: false,
            size: 250,
            accessorFn: (row) => row.url?.trim() || row.embed_code?.trim() || '',
            Cell: ({ row }) => {
                const { url, embed_code } = row.original;
                if (url) {
                    const displayUrl =
                        url.length > 30 ? `${url.substring(0, 30)}...` : url; // truncate after 30 chars

                    return (
                        <Link href={url} target="_blank" rel="noopener noreferrer" passHref>
                            <Typography
                                noWrap
                                variant="body2"
                                sx={{ color: 'primary.main', textDecoration: 'underline', cursor: 'pointer' }}
                            >
                                {displayUrl}
                            </Typography>
                        </Link>
                    );
                } else if (embed_code) {
                    return (
                        <Box
                            // sx={{
                            //     // width: 200,
                            //     // height: 120,
                            //     overflow: 'hidden',
                            //     '& iframe': {
                            //         width: '100% !important',
                            //         height: '100% !important',
                            //     },
                            // }}
                            sx={{ color: 'primary.main', }}
                        >
                            {`${embed_code.substring(0, 30)}...`}
                        </Box>
                    );
                } else {
                    return (
                        <Typography noWrap variant="body2" sx={{ color: 'text.disabled' }}>
                            No Data
                        </Typography>
                    );
                }
            },
        },
        {
            accessorKey: 'is_active',
            header: 'isActive',
            enableSorting: true,
            size: 180,
            accessorFn: (row) => (row.is_active === 1 ? 'true' : 'false'),
            Cell: ({ row }) => (
                <Typography noWrap variant="body2">
                    {row.original.is_active === 1 ? 'True' : 'False'}
                </Typography>
            ),
        },
        {
            accessorKey: 'folderName',
            header: 'Folder Name',
            enableSorting: true,
            size: 180,
            accessorFn: (row) => row.folderName?.trim().toLowerCase(),
            Cell: ({ row }) => (
                <Typography noWrap variant="body2">
                    {row.original.folderName}
                </Typography>
            ),
        },
        {
            accessorKey: 'actions', // virtual column
            header: 'Actions',
            enableSorting: false,
            size: 150,
            Cell: ({ row }) => (
                <Box >
                    <IconButton
                        onClick={() => handleEditDocument(row.original)}
                        sx={{
                            color: 'orange',
                            '&:hover': { backgroundColor: 'rgba(255, 165, 0, 0.2)' },
                        }}
                    >
                        <Icon icon="mdi:square-edit-outline" width={20} height={20} />
                    </IconButton>
                    <IconButton
                        onClick={() => handleClickOpenRemoveDocument(row.original)}
                        sx={{
                            color: 'red',
                            '&:hover': { backgroundColor: 'rgba(255, 0, 0, 0.1)' },
                        }}
                    >
                        <Icon icon="mdi:delete-outline" width={20} height={20} />
                    </IconButton>
                </Box>
            ),
        },
    ], []);



    const resources = resourceCenter()

    const visibilityRoleData = resources?.rolesAndIndividuals?.data?.visibilityRole || []
    const includeIndividuals = resources?.rolesAndIndividuals?.data?.individualList?.sort((a, b) => a.salesPeopleName.localeCompare(b.salesPeopleName)) || []
    const folders = resources?.folders?.data?.activeFolders?.sort((a, b) => a.folderName.localeCompare(b.folderName)) || []
    const documents = resources?.documents?.data?.documentList || []
    // const documentsRoleData = resources?.documentRolesAndIndividuals?.data?.visibilityRole || []
    // const documentsIncludeIndividualsData = resources?.documentRolesAndIndividuals?.data?.individualList || []

    const defaultOption = {
        roleID: "0",
        roleName: "All Roles, select one from the list",
        isDefault: true,
    };

    const sortedRoles = [...visibilityRoleData].sort((a, b) =>
        a.roleName.localeCompare(b.roleName)
    );
    const updatedVisibilityRole = [defaultOption, ...sortedRoles];
    // const updatedDocumentVisibilityRole = [defaultOption, ...documentsRoleData];

    const staticIcons = ['MP4', 'PDF', 'XLSX'];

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
            icon: [],
            folder: [],
            toRoles: [defaultOption],
            includeIndividuals: []
        }
    });

    const selectedRadioValue = watchDocument('radioValue');





    const { setLoading } = useSpinner()

    useEffect(() => {
        resources.fetchRolesAndIndividuals()
        resources.fetchFolders()
        resources.fetchDocumemts()
    }, [])


    // useEffect(() => {
    //     setLoading(resources.loading);
    // }, [resources.loading, setLoading]);
const [addFolderLoading, setAddFolderLoading] = useState(false)
const [editFolderLoading, setEditFolderLoading] = useState(false)
const [addDocLoading, setAddDocLoading] = useState(false)
const [editDocLoading, setEditDocLoading] = useState(false)
const [deleteFolderLoading, setDeleteFolderLoading] = useState(false)
const [deleteDocLoading, setDeleteDocLoading] = useState(false)
    const [searchText, setSearchText] = useState('')
    const [documentSearchText, setDocumentSearchText] = useState('')
    // const [filteredData, setFilteredData] = useState([])
    const [documentFilteredData, setDocumentFilteredData] = useState([])
    const [paginationFolderModel, setPaginationFolderModel] = useState({ page: 0, pageSize: 5 })
    const [paginationDocumentModel, setPaginationDocumentModel] = useState({ page: 0, pageSize: 5 })
    const [open, setOpen] = useState(false)
    const [openAddRole, setOpenAddRole] = useState(false)
    const [openAddDocument, setOpenAddDocument] = useState(false)
    const [openEditDocument, setOpenEditDocument] = useState(false)
    const [radioValue, setRadioValue] = useState('url');
    const [editingFolder, setEditingFolder] = useState(null)
    const [editingDocument, setEditingDocument] = useState(null)

    const [openRemoveFolder, setOpenRemoveFolder] = useState(false)
    const [openRemoveDocument, setOpenRemoveDocument] = useState(false)


    const handleClickOpenRemoveFolder = (row) => {
        setEditingFolder(row)
        setOpenRemoveFolder(true)
    }
    const handleClickCloseRemoveFolder = () => {
        setEditingFolder(null)
        setOpenRemoveFolder(false)
    }

    const handleClickOpenRemoveDocument = (row) => {
        setEditingDocument(row)
        setOpenRemoveDocument(true)
    }
    const handleClickCloseRemoveDocument = (row) => {
        setEditingDocument(row)
        setOpenRemoveDocument(false)
    }


    // const handleConfirmDeleteFormCategory = async () => {
    //     if (editingFolder) {
    //         await resources.deleteFolder(editingFolder.id);
    //         handleClickCloseRemoveFolder();
    //     }
    // };
const handleConfirmDeleteFormCategory = async () => {
    try {
        setDeleteFolderLoading(true)

        if (editingFolder) {
            await resources.deleteFolder(editingFolder.id);
            handleClickCloseRemoveFolder();
        }

    } catch (err) {
        console.error(err)
    } finally {
        setDeleteFolderLoading(false)
    }
};
    // const handleConfirmDeleteForm = async () => {
    //     if (editingDocument) {
    //         await resources.deleteDocument(editingDocument?.documentID);
    //         handleClickCloseRemoveDocument();
    //     }
    // };

const handleConfirmDeleteForm = async () => {
    try {
        setDeleteDocLoading(true)

        if (editingDocument) {
            await resources.deleteDocument(editingDocument?.documentID);
            handleClickCloseRemoveDocument();
        }

    } catch (err) {
        console.error(err)
    } finally {
        setDeleteDocLoading(false)
    }
};



    // const onSubmit = async (data) => {

    //     let selectedRoles = data.toRoles;

    //     const isOnlyDefaultSelected =
    //         selectedRoles.length === 1 &&
    //         selectedRoles[0]?.roleID === "0";

    //     if (isOnlyDefaultSelected) {
    //         selectedRoles = visibilityRoleData;
    //     }

    //     const formattedData = {
    //         name: data.name,
    //         toRoles: selectedRoles,
    //         includeIndividuals: data.includeIndividuals
    //     }

    //     resources.createFolder(formattedData)
    //     reset()
    //     handleCloseAddRole()

    // }
const onSubmit = async (data) => {
    try {
        setAddFolderLoading(true)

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

        await resources.createFolder(formattedData)
        reset()
        handleCloseAddRole()

    } catch (err) {
        console.error(err)
    } finally {
        setAddFolderLoading(false)
    }
}
    // const onSubmitDocument = async (data) => {
    //     let selectedRoles = data.toRoles;

    //     const isOnlyDefaultSelected =
    //         selectedRoles.length === 1 &&
    //         selectedRoles[0]?.roleID === "0";

    //     if (isOnlyDefaultSelected) {
    //         selectedRoles = visibilityRoleData;
    //     }


    //     const payloadData = {
    //         name: data.name,
    //         radioValue: data.radioValue,
    //         url: data.url,
    //         embedCode: data.embedCode,
    //         icon: data.icon?.[0] || '',
    //         folder: data.folder?.[0] || '',
    //         toRoles: selectedRoles,
    //         includeIndividuals: data.includeIndividuals
    //     }
    //     const res = await resources.createDocument(payloadData)
    //     if (res.messageCode === 200) {
    //         handleCloseDocument()
    //     }
    // }
const onSubmitDocument = async (data) => {
    try {
        setAddDocLoading(true)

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
            icon: data.icon?.[0] || '',
            folder: data.folder?.[0] || '',
            toRoles: selectedRoles,
            includeIndividuals: data.includeIndividuals
        }

        const res = await resources.createDocument(payloadData)

        if (res.messageCode === 200) {
            handleCloseDocument()
        }

    } catch (err) {
        console.error(err)
    } finally {
        setAddDocLoading(false)
    }
}
    // const onSubmitEditDocument = async (data) => {
    //     let selectedRoles = data.toRoles;

    //     const isOnlyDefaultSelected =
    //         selectedRoles.length === 1 &&
    //         selectedRoles[0]?.roleID === "0";

    //     if (isOnlyDefaultSelected) {
    //         selectedRoles = visibilityRoleData;
    //     }


    //     const payloadData = {
    //         documentID: editingDocument?.documentID,
    //         name: data.name,
    //         radioValue: data.radioValue,
    //         url: data.url,
    //         embedCode: data.embedCode,
    //         icon: data.icon?.[0] || '',
    //         folder: data.folder?.[0] || '',
    //         toRoles: selectedRoles,
    //         includeIndividuals: data.includeIndividuals
    //     }

    //     const res = await resources.updateDocument(payloadData)
    //     if (res.messageCode === 200) {
    //         handleCloseEditDocument()
    //     }
    // }
const onSubmitEditDocument = async (data) => {
    try {
        setEditDocLoading(true)

        let selectedRoles = data.toRoles;

        const isOnlyDefaultSelected =
            selectedRoles.length === 1 &&
            selectedRoles[0]?.roleID === "0";

        if (isOnlyDefaultSelected) {
            selectedRoles = visibilityRoleData;
        }

        const payloadData = {
            documentID: editingDocument?.documentID,
            name: data.name,
            radioValue: data.radioValue,
            url: data.url,
            embedCode: data.embedCode,
            icon: data.icon?.[0] || '',
            folder: data.folder?.[0] || '',
            toRoles: selectedRoles,
            includeIndividuals: data.includeIndividuals
        }

        const res = await resources.updateDocument(payloadData)

        if (res.messageCode === 200) {
            handleCloseEditDocument()
        }

    } catch (err) {
        console.error(err)
    } finally {
        setEditDocLoading(false)
    }
}


    const transformedFolders = folders.map((folder, index) => ({
        id: folder.documenation_folder_category_ID,
        folderName: folder.folderName,
        roles: folder.activeRoles.map(role => role.roleName).join(', '),
        individuals: folder.activeIndividual.map(ind => ind.salesPeopleName).join(', ')
    }))




    const handleClickOpenEditFolder = (row) => {
        const matchedRoles = updatedVisibilityRole.filter(opt =>
            row.roles?.includes(opt.roleName)
        );

        const matchedIndividuals = includeIndividuals.filter(opt =>
            row.individuals?.includes(opt.salesPeopleName)
        );

        setValue('name', row.folderName);
        setValue('toRoles', matchedRoles.length ? matchedRoles : [defaultOption]);
        setValue('includeIndividuals', matchedIndividuals);

        setEditingFolder(row)
        setOpen(true);
    }

    const handleCloseEditFolder = () => {
        setOpen(false)
        reset()
        setEditingFolder(null)
        setEditingDocument(null)
    }


    const handleAddRoleClickOpen = () => setOpenAddRole(true)
    const handleCloseAddRole = () => setOpenAddRole(false)


    const handleAddDocument = () => setOpenAddDocument(true)
    const handleCloseDocument = () => {
        resetDocument()
        setOpenAddDocument(false)
    }


    const handleCloseEditDocument = () => {
        resetDocument()
        setOpenEditDocument(false)
    }

    const [personName, setPersonName] = useState([])
    const [personNameNative, setPersonNameNative] = useState([])

    const handleChange = event => {
        setPersonName(event.target.value)
    }

    const handleChangeRadioButton = (event) => {
        setRadioValue(event.target.value);
    };

    // const handleEditFolderSubmit = async (data) => {
    //     if (!editingFolder) return

    //     let selectedRoles = data.toRoles;

    //     const isOnlyDefaultSelected =
    //         selectedRoles.length === 1 &&
    //         selectedRoles[0]?.roleID === "0";

    //     if (isOnlyDefaultSelected) {
    //         selectedRoles = visibilityRoleData;
    //     }


    //     const formattedData = {
    //         name: data.name,
    //         toRoles: selectedRoles,
    //         includeIndividuals: data.includeIndividuals,
    //         categoryId: editingFolder.id
    //     }

    //     const res = await resources.updateFolder(formattedData)
    //     if (res.messageCode === 200) {
    //         handleCloseEditFolder()
    //     }

    // }
const handleEditFolderSubmit = async (data) => {
    try {
        setEditFolderLoading(true)

        if (!editingFolder) return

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
            categoryId: editingFolder.id
        }

        const res = await resources.updateFolder(formattedData)

        if (res.messageCode === 200) {
            handleCloseEditFolder()
        }

    } catch (err) {
        console.error(err)
    } finally {
        setEditFolderLoading(false)
    }
}
    const handleEditDocument = (rowData) => {
        setOpenEditDocument(true);
        setValueDocument('name', rowData.documentName || '');
        setValueDocument('radioValue', rowData.url ? 'url' : 'embedCode');
        setValueDocument('url', rowData.url || '');
        setValueDocument('embedCode', rowData.embed_code || '');
        setValueDocument('icon', rowData.icon ? [rowData.icon] : []);

        setValueDocument('folder', rowData.documenation_folder_category_ID ? [rowData.documenation_folder_category_ID] : []);


        setValueDocument('toRoles', rowData.activeRoles || []);
        setValueDocument('includeIndividuals', rowData.activeIndividual || []);

        setEditingDocument(rowData)
    };



    const handleDocumentSearch = (value) => {
        setDocumentSearchText(value);

        if (value.trim() === '') {
            setDocumentFilteredData([]);
        } else {
            const filtered = documents.filter(doc =>
                doc.documentName.toLowerCase().includes(value.toLowerCase()) ||
                doc.folderName.toLowerCase().includes(value.toLowerCase()) ||
                doc.url.toLowerCase().includes(value.toLowerCase())
            );
            setDocumentFilteredData(filtered);
        }
    };


    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 5 });
    const [documentsPagination, setDocumentsPagination] = useState({ pageIndex: 0, pageSize: 5 });

    const memoizedColumns = useMemo(() => columns || [], [columns])
    const memoizedDocumentsColumns = useMemo(() => documentColumns || [], [documentColumns])

    const memoizedData = useMemo(
        () => (Array.isArray(transformedFolders) ? transformedFolders : []),
        [transformedFolders]
    )
    const memoizedDocumentsData = useMemo(
        () => (Array.isArray(documents) ? documents : []),
        [documents]
    )
    const [globalFilter, setGlobalFilter] = useState('');
    const [documentsGlobalFilter, setDocumentsGlobalFilter] = useState('');

    const filteredData = useMemo(() => {
        if (!Array.isArray(memoizedData)) return [];

        if (!globalFilter) return memoizedData;

        const filter = globalFilter.toLowerCase();
        const filterNumeric = filter.replace(/[^0-9.-]+/g, '');

        return memoizedData.filter((row) =>
            columns.some((col) => {
                const rawValue = col.accessorFn ? col.accessorFn(row) : row[col.accessorKey];
                const strVal = String(rawValue ?? '').toLowerCase();
                const numericVal = strVal.replace(/[^0-9.-]+/g, '');
                return strVal.includes(filter) || (filterNumeric && numericVal.includes(filterNumeric));
            })
        );
    }, [memoizedData, globalFilter, columns]);

    const filteredDocumentsData = useMemo(() => {
        if (!Array.isArray(memoizedDocumentsData)) return [];

        if (!documentsGlobalFilter) return memoizedDocumentsData;

        const filter = documentsGlobalFilter.toLowerCase();
        const filterNumeric = filter.replace(/[^0-9.-]+/g, '');

        return memoizedDocumentsData.filter((row) =>
            documentColumns.some((col) => {
                const rawValue = col.accessorFn ? col.accessorFn(row) : row[col.accessorKey];
                const strVal = String(rawValue ?? '').toLowerCase();
                const numericVal = strVal.replace(/[^0-9.-]+/g, '');
                return strVal.includes(filter) || (filterNumeric && numericVal.includes(filterNumeric));
            })
        );
    }, [memoizedDocumentsData, documentsGlobalFilter, documentColumns]);

    const memoizedInitialState = useMemo(
        () => ({
            showGlobalFilter: true,
        }),
        []
    )

    const memoizedDocumentsInitialState = useMemo(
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
        const maxPageIndex = Math.max(0, Math.ceil(memoizedDocumentsData.length / documentsPagination.pageSize) - 1);
        if (documentsPagination.pageIndex > maxPageIndex) {
            setDocumentsPagination((p) => ({ ...p, pageIndex: maxPageIndex }));
        }
    }, [memoizedDocumentsData.length, documentsPagination.pageSize]);

    useEffect(() => {
        const maxPageIndex = Math.max(
            0,
            Math.ceil(memoizedData.length / pagination.pageSize) - 1
        );
        if (pagination.pageIndex > maxPageIndex) {
            setPagination((prev) => ({ ...prev, pageIndex: maxPageIndex }));
        }
    }, [memoizedData.length, pagination.pageIndex, pagination.pageSize]);

    useEffect(() => {
        const maxPageIndex = Math.max(
            0,
            Math.ceil(memoizedDocumentsData.length / documentsPagination.pageSize) - 1
        );
        if (documentsPagination.pageIndex > maxPageIndex) {
            setDocumentsPagination((prev) => ({ ...prev, pageIndex: maxPageIndex }));
        }
    }, [memoizedDocumentsData.length, documentsPagination.pageIndex, documentsPagination.pageSize]);

    const [sorting, setSorting] = useState([])
    const [documentsSorting, setdocumentsSorting] = useState([])


    const sortedData = useMemo(() => {
        if (!Array.isArray(filteredData)) return [];

        if (sorting.length === 0) {
            return [...filteredData].sort((a, b) => {
                const aVal = columns[0]?.accessorFn ? columns[0].accessorFn(a) : a.folderName ?? '';
                const bVal = columns[0]?.accessorFn ? columns[0].accessorFn(b) : b.folderName ?? '';
                return String(aVal).localeCompare(String(bVal), undefined, { sensitivity: 'base' });
            });
        }

        const { id, desc } = sorting[sorting.length - 1];
        const col = columns.find(c => c.accessorKey === id);

        return [...filteredData].sort((a, b) => {
            const aVal = col?.accessorFn ? col.accessorFn(a) : a[id] ?? '';
            const bVal = col?.accessorFn ? col.accessorFn(b) : b[id] ?? '';
            return desc
                ? String(bVal).localeCompare(String(aVal), undefined, { sensitivity: 'base' })
                : String(aVal).localeCompare(String(bVal), undefined, { sensitivity: 'base' });
        });
    }, [filteredData, sorting, columns]);

    const sortedDocumentsData = useMemo(() => {
        if (!Array.isArray(filteredDocumentsData)) return [];

        if (documentsSorting.length === 0) {
            return [...filteredDocumentsData].sort((a, b) => {
                const aVal = documentColumns[0]?.accessorFn ? documentColumns[0].accessorFn(a) : a.documentName ?? '';
                const bVal = documentColumns[0]?.accessorFn ? documentColumns[0].accessorFn(b) : b.documentName ?? '';
                return String(aVal).localeCompare(String(bVal), undefined, { sensitivity: 'base' });
            });
        }

        const { id, desc } = documentsSorting[documentsSorting.length - 1];
        const col = documentColumns.find(c => c.accessorKey === id);

        return [...filteredDocumentsData].sort((a, b) => {
            const aVal = col?.accessorFn ? col.accessorFn(a) : a[id] ?? '';
            const bVal = col?.accessorFn ? col.accessorFn(b) : b[id] ?? '';
            return desc
                ? String(bVal).localeCompare(String(aVal), undefined, { sensitivity: 'base' })
                : String(aVal).localeCompare(String(bVal), undefined, { sensitivity: 'base' });
        });
    }, [filteredDocumentsData, documentsSorting, documentColumns]);


    const paginatedData = useMemo(() => {
        const start = pagination.pageIndex * pagination.pageSize;
        return sortedData.slice(start, start + pagination.pageSize);
    }, [sortedData, pagination]);

    const documentsPaginatedData = useMemo(() => {
        const start = documentsPagination.pageIndex * documentsPagination.pageSize;
        return sortedDocumentsData.slice(start, start + documentsPagination.pageSize);
    }, [sortedDocumentsData, documentsPagination]);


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
                            Manage Document Folders
                        </Typography>
                        <Button variant='contained'
                            onClick={handleAddRoleClickOpen}
                        >
                            <Icon icon='mdi:plus'></Icon>
                            Add Folder
                        </Button>

                    </Box>

                    <Box className="cus-tabel-data cus-fus-table">
                        {paginatedData &&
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
                                    isLoading: resources.loading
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
                                enableSortingRemoval
                                enablePagination={false}
                                manualPagination
                                enableGlobalFilter
                                enableToolbarInternalActions
                                enableColumnActions={false}
                                enableDensityToggle={false}
                                enableFullScreenToggle={false}
                                enableColumnFilters={false}
                                onPaginationChange={setPagination}
                                onGlobalFilterChange={setGlobalFilter}
                                rowCount={filteredData.length}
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
                                    const totalRecords = filteredData.length;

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
                                                    count={filteredData.length}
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
                        }
                    </Box>
                    <Typography sx={{ marginTop: '40px', marginBottom: '40px' }}><hr /></Typography>

                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2} className="general-title"
                    >

                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            Manage Documentations
                        </Typography>
                        <Button variant='contained'
                            onClick={handleAddDocument}
                        >
                            <Icon icon='mdi:plus'></Icon>
                            Add Document
                        </Button>
                    </Box>
                    <Box className="cus-tabel-data cus-fus-table">
                        {documentsPaginatedData &&
                            <MaterialReactTable
                                columns={memoizedDocumentsColumns}
                                data={documentsPaginatedData}
                                enableSorting
                                enableMultiSort={false}
                                initialState={memoizedDocumentsInitialState}
                                state={{
                                    pagination: documentsPagination,
                                    globalFilter: documentsGlobalFilter,
                                    sorting: documentsSorting,
                                }}
                                onSortingChange={(updater) => {
                                    setdocumentsSorting((prev) => {
                                        const next = typeof updater === "function" ? updater(prev) : updater;
                                        if (!next || next.length === 0) return [];
                                        const last = next[next.length - 1];
                                        return last ? [last] : [];
                                    });
                                }}
                                enableSortingRemoval
                                enablePagination={false}
                                manualPagination
                                enableGlobalFilter
                                enableToolbarInternalActions
                                enableColumnActions={false}
                                enableDensityToggle={false}
                                enableFullScreenToggle={false}
                                enableColumnFilters={false}
                                onPaginationChange={setDocumentsPagination}
                                onGlobalFilterChange={setDocumentsGlobalFilter}
                                rowCount={filteredData.length}
                                positionGlobalFilter="left"
                                globalFilterFn="includesString"
                                muiSearchTextFieldProps={{
                                    size: 'small',
                                    sx: { width: '400px', minWidth: '300px' },
                                    value: documentsGlobalFilter,
                                    onChange: (e) => {
                                        setDocumentsGlobalFilter(e.target.value);
                                        setDocumentsPagination((p) => ({ ...p, pageIndex: 0 }));
                                    },
                                    InputProps: {
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                {documentsGlobalFilter && (
                                                    <IconButton
                                                        onClick={() => {
                                                            setDocumentsGlobalFilter('');
                                                            setDocumentsPagination((p) => ({ ...p, pageIndex: 0 }));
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
                                                value={documentsPagination.pageSize}
                                                label=""
                                                onChange={(e) =>
                                                    setDocumentsPagination((prev) => ({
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
                                    const totalRecords = filteredData.length;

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
                                                    count={filteredData.length}
                                                    page={documentsPagination.pageIndex}
                                                    onPageChange={(_, newPage) =>
                                                        setDocumentsPagination((prev) => ({ ...prev, pageIndex: newPage }))
                                                    }
                                                    rowsPerPage={documentsPagination.pageSize}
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
                        }
                    </Box>
                </CardContent>
            </Card >


            {/* ADD FOLDER MODAL */}
            <Dialog
                open={openAddRole}
                onClose={handleCloseAddRole}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Add New Folder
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
                        <Button variant='contained' color='warning' disabled={addFolderLoading} type='submit'> {addFolderLoading ? (
    <CircularProgress size={20} sx={{ color: '#fff' }} />
  ) : 'Save'}</Button>
                    </DialogActions >
                </form>
            </Dialog >


            {/* EDIT FOLDER MODAL */}
            <Dialog
                open={open}
                onClose={handleCloseEditFolder}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Folder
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
                        <Button variant='contained' color='warning' type='submit' disabled={editFolderLoading}
>
  {editFolderLoading ? (
    <CircularProgress size={20} sx={{ color: '#fff' }} />
  ) : 'Save'}</Button>
                    </DialogActions >
                </form>
            </Dialog >


            {/* ADD DOCUMENT MODAL */}
            <Dialog open={openAddDocument} onClose={handleCloseDocument} aria-labelledby='customized-dialog-title' sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}>
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange" }}>
                    <Typography variant='h6' component='span' color="white">Add New Document</Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseDocument}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <form onSubmit={handleSubmitDocument(onSubmitDocument)} noValidate>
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
                        />

                        <Controller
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

                                const getSelectedFolderName = (selectedId) => {
                                    if (!selectedId) {
                                        return "-- Select Folder --";
                                    }
                                    const selectedFolder = folders.find(folder => folder.documenation_folder_category_ID === selectedId);
                                    return selectedFolder ? selectedFolder.folderName : "-- Select Folder --";
                                };

                                return (
                                    <CustomTextField
                                        select
                                        fullWidth
                                        label="Folder"
                                        SelectProps={{
                                            MenuProps,
                                            displayEmpty: true,
                                            renderValue: (selected) => getSelectedFolderName(selected),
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

                                        {folders.map(folder => (
                                            <MenuItem key={folder.documenation_folder_category_ID} value={folder.documenation_folder_category_ID}>
                                                {folder.folderName}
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

                                        {folders.map(folder => (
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
                        <Button variant='contained' color='warning' type='submit' disabled={addDocLoading}
>
  {addDocLoading ? (
    <CircularProgress size={20} sx={{ color: '#fff' }} />
  ) : 'Save'}</Button>
                    </DialogActions>
                </form>
            </Dialog>




            {/* EDIT DOCUMENT MODAL */}
            <Dialog
                open={openEditDocument}
                onClose={handleCloseEditDocument}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Document
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseEditDocument}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <form onSubmit={handleSubmitDocument(onSubmitEditDocument)} noValidate>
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

                                        {folders.map(folder => (
                                            <MenuItem key={folder.documenation_folder_category_ID} value={folder.folderName}>
                                                {folder.folderName}
                                            </MenuItem>
                                        ))}
                                    </CustomTextField>
                                );
                            }}
                        /> */}

                        <Controller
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

                                const getSelectedFolderName = (selectedId) => {
                                    if (!selectedId) {
                                        return "-- Select Folder --";
                                    }
                                    const selectedFolder = folders.find(folder => folder.documenation_folder_category_ID === selectedId);
                                    return selectedFolder ? selectedFolder.folderName : "-- Select Folder --";
                                };

                                return (
                                    <CustomTextField
                                        select
                                        fullWidth
                                        label="Folder"
                                        SelectProps={{
                                            MenuProps,
                                            displayEmpty: true,
                                            renderValue: (selected) => getSelectedFolderName(selected),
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

                                        {folders.map(folder => (
                                            <MenuItem key={folder.documenation_folder_category_ID} value={folder.documenation_folder_category_ID}>
                                                {folder.folderName}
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
                        <Button variant='contained' color='warning' type='submit' disabled={editDocLoading}
>
  {editDocLoading ? (
    <CircularProgress size={20} sx={{ color: '#fff' }} />
  ) : 'Save'}</Button>
                    </DialogActions>
                </form>
            </Dialog>


            {/* REMOVE FOLDER MODAL */}
            <Dialog
                open={openRemoveFolder}
                onClose={handleClickCloseRemoveFolder}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >

                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#ea5455" }}>
                    <Typography variant='h6' component='span' color="white">
                        Remove Folder
                    </Typography>
                    <CustomCloseButton className="cus-secondary-redclose" aria-label='close' onClick={handleClickCloseRemoveFolder}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent >
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Are you sure to delete this folder?
                    </Typography>
                </DialogContent>

                <DialogActions className="cus-secondary-redbtn" >
                    <Button onClick={handleClickCloseRemoveFolder} variant='outlined'>Cancel</Button>
                    <Button variant='contained' color='warning' type='submit' onClick={handleConfirmDeleteFormCategory} disabled={deleteFolderLoading}
>
  {deleteFolderLoading ? (
    <CircularProgress size={20} sx={{ color: '#fff' }} />
  ) : 'Yes'}</Button>
                </DialogActions >
            </Dialog >


            {/* REMOVE DOCUMENT MODAL */}
            <Dialog
                open={openRemoveDocument}
                onClose={handleClickCloseRemoveDocument}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#ea5455" }}>
                    <Typography variant='h6' component='span' color="white">
                        Remove Document
                    </Typography>
                    <CustomCloseButton className="cus-secondary-redclose" aria-label='close' onClick={handleClickCloseRemoveDocument}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>The document will be deactivated and will no longer be displayed on the Documentation page.
                    </Typography>
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Note: This will not actually delete the document.
                    </Typography>
                </DialogContent>

                <DialogActions className="cus-secondary-redbtn" >
                    <Button onClick={handleClickCloseRemoveDocument} variant='outlined'>Cancel</Button>
                    <Button variant='contained' color='warning' type='submit' onClick={handleConfirmDeleteForm}disabled={deleteDocLoading}
>
  {deleteDocLoading ? (
    <CircularProgress size={20} sx={{ color: '#fff' }} />
  ) : 'Proceed'}</Button>
                </DialogActions >
            </Dialog >
        </>
    )
}


export default ResourceCenter
