// ** React Imports
import { useEffect, useState } from 'react'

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
    MenuItem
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
    const columns = [
        {
            flex: 0.3,
            minWidth: 250,
            field: 'name',
            headerName: 'Name',
            renderCell: params => (
                <Typography variant='body2' sx={{ fontWeight: 600 }}>
                    {params.row.folderName}
                </Typography>
            )
        },
        {
            flex: 0.15,
            field: 'actions',
            minWidth: 150,
            headerName: 'Actions',
            sortable: false,
            renderCell: params => (
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <IconButton
                        onClick={() => handleClickOpenEditFolder(params.row)}
                        sx={{
                            color: 'orange',
                            '&:hover': { backgroundColor: 'rgba(255, 165, 0, 0.2)' },
                        }}
                    >
                        <Icon icon='mdi:square-edit-outline' width={20} height={20} />
                    </IconButton>
                    <IconButton
                        onClick={() => handleClickOpenRemoveFolder(params.row)}
                        sx={{
                            color: 'red',
                            '&:hover': { backgroundColor: 'rgba(255, 0, 0, 0.1)' },
                        }}
                    >
                        <Icon icon='mdi:delete-outline' width={20} height={20} />
                    </IconButton>
                </Box>
            )
        }
    ]


    const documentColumns = [
        {
            flex: 0.25,
            minWidth: 150,
            field: 'name',
            headerName: 'Name',
            renderCell: params => (
                <Typography noWrap variant='body2' sx={{ fontWeight: 600 }}>
                    {params.row.documentName}
                </Typography>
            )
        },
        {
            flex: 0.3,
            minWidth: 250,
            field: 'url',
            headerName: 'URL / Embed',
            renderCell: params => {
                const { url, embed_code } = params.row;

                if (url) {
                    return (
                        <Link href={url} target="_blank" rel="noopener noreferrer" passHref>
                            <Typography
                                noWrap
                                variant='body2'
                                sx={{ color: 'primary.main', textDecoration: 'underline', cursor: 'pointer' }}
                            >
                                {url}
                            </Typography>
                        </Link>
                    );
                } else if (embed_code) {
                    return (
                        <Typography
                            noWrap
                            variant='body2'
                            sx={{ color: 'text.secondary' }}
                            dangerouslySetInnerHTML={{ __html: embed_code }}
                        />
                    );
                } else {
                    return (
                        <Typography
                            noWrap
                            variant='body2'
                            sx={{ color: 'text.disabled' }}
                        >
                            No Data
                        </Typography>
                    );
                }
            }
        },
        {
            flex: 0.2,
            minWidth: 180,
            field: 'roles',
            headerName: 'isActive',
            renderCell: params => (
                <Typography noWrap variant='body2'>
                    {params.row.is_active === 1 ? 'True' : 'False'}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 180,
            field: 'folderName',
            headerName: 'Folder Name',
            renderCell: params => (
                <Typography noWrap variant='body2'>
                    {params.row.folderName}
                </Typography>
            )
        },
        {
            flex: 0.125,
            field: 'actions',
            minWidth: 150,
            headerName: 'Actions',
            sortable: false,
            renderCell: params => (
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <IconButton
                        onClick={() => handleEditDocument(params.row)}
                        sx={{
                            color: 'orange',
                            '&:hover': {
                                backgroundColor: 'rgba(255, 165, 0, 0.2)'
                            }
                        }}
                    >
                        <Icon icon='mdi:square-edit-outline' width={20} height={20} />
                    </IconButton>
                    <IconButton
                        onClick={() => handleClickOpenRemoveDocument(params.row)}
                        sx={{
                            color: 'red',
                            '&:hover': {
                                backgroundColor: 'rgba(255, 0, 0, 0.1)'
                            }
                        }}
                    >
                        <Icon icon='mdi:delete-outline' width={20} height={20} />
                    </IconButton>
                </Box>
            )
        }
    ]



    const resources = resourceCenter()

    const visibilityRoleData = resources?.rolesAndIndividuals?.data?.visibilityRole || []
    const includeIndividuals = resources?.rolesAndIndividuals?.data?.individualList || []
    const folders = resources?.folders?.data?.activeFolders || []
    const documents = resources?.documents?.data?.documentList || []
    // const documentsRoleData = resources?.documentRolesAndIndividuals?.data?.visibilityRole || []
    // const documentsIncludeIndividualsData = resources?.documentRolesAndIndividuals?.data?.individualList || []
    // console.log(documentsIncludeIndividualsData, "folders")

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


    useEffect(() => {
        setLoading(resources.loading);
    }, [resources.loading, setLoading]);

    const [data] = useState(rows)
    const [searchText, setSearchText] = useState('')
    const [documentSearchText, setDocumentSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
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


    const handleConfirmDeleteFormCategory = async () => {
        if (editingFolder) {
            await resources.deleteFolder(editingFolder.id);
            handleClickCloseRemoveFolder();
        }
    };

    const handleConfirmDeleteForm = async () => {
        if (editingDocument) {
            await resources.deleteDocument(editingDocument?.documentID);
            handleClickCloseRemoveDocument();
        }
    };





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

        resources.createFolder(formattedData)
        reset()
        handleCloseAddRole()

    }

    const onSubmitDocument = async (data) => {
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
    }

    const onSubmitEditDocument = async (data) => {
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

    const handleFolderSearch = value => {
        setSearchText(value)

        const trimmedValue = value.trim().toLowerCase()

        if (!trimmedValue) {
            setFilteredData([])
            return
        }

        const filtered = folders.filter(folder => {
            const folderMatch = folder.folderName?.toLowerCase().includes(trimmedValue)
            const roleMatch = folder.activeRoles?.some(role =>
                role.roleName?.toLowerCase().includes(trimmedValue)
            )
            const individualMatch = folder.activeIndividual?.some(ind =>
                ind.salesPeopleName?.toLowerCase().includes(trimmedValue)
            )
            return folderMatch || roleMatch || individualMatch
        })

        const transformed = filtered.map(folder => ({
            id: folder.documenation_folder_category_ID,
            folderName: folder.folderName,
            roles: folder.activeRoles.map(role => role.roleName).join(', '),
            individuals: folder.activeIndividual.map(ind => ind.salesPeopleName).join(', ')
        }))

        setFilteredData(transformed)
    }



    const handleEditFolderSubmit = async (data) => {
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

                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[5, 10, 25, 50]}
                            paginationModel={paginationFolderModel}
                            onPaginationModelChange={setPaginationFolderModel}
                            rows={searchText ? filteredData : transformedFolders}
                            slots={{
                                toolbar: QuickSearchToolbar,
                                footer: () => (
                                    <CustomFooter
                                        totalRecords={
                                            searchText ? filteredData?.length : transformedFolders?.length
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
                                    clearSearch: () => handleFolderSearch(''),
                                    onChange: event => handleFolderSearch(event.target.value)
                                }
                            }}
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
                            Manage Documentations
                        </Typography>
                        <Button variant='contained'
                            onClick={handleAddDocument}
                        >
                            <Icon icon='mdi:plus'></Icon>
                            Add Document
                        </Button>
                    </Box>
                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={documentColumns}
                            pageSizeOptions={[5, 10, 25, 50]}
                            paginationModel={paginationDocumentModel}
                            slots={{
                                toolbar: QuickSearchToolbar,
                                footer: () => <CustomFooter totalRecords={documentFilteredData?.length || documents?.length} />,
                                noRowsOverlay: () => (
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            color: 'text.secondary',
                                            padding: '5px'
                                        }}
                                    >
                                        {documentSearchText ? <Typography className='no-data-table'>No data available</Typography> : <Typography className='no-data-table'>No data available</Typography>}
                                    </Box>
                                )
                            }}
                            onPaginationModelChange={setPaginationDocumentModel}
                            rows={documentSearchText ? documentFilteredData : documents}
                            getRowId={row => row?.documentID}
                            slotProps={{
                                baseButton: { variant: 'outlined' },
                                toolbar: {
                                    value: documentSearchText,
                                    clearSearch: () => handleDocumentSearch(''),
                                    onChange: event => handleDocumentSearch(event.target.value)
                                }
                            }}
                        />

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
                        <Button variant='contained' color='warning' type='submit'>Save</Button>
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
                        <Button variant='contained' color='warning' type='submit'>Save</Button>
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
                        <Button variant='contained' color='warning' type='submit'>Save</Button>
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
                        <Button variant='contained' color='warning' type='submit'>Save</Button>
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
                    <Button variant='contained' color='warning' type='submit' onClick={handleConfirmDeleteFormCategory}>Yes</Button>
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
                    <Button variant='contained' color='warning' type='submit' onClick={handleConfirmDeleteForm}>Proceed</Button>
                </DialogActions >
            </Dialog >
        </>
    )
}


export default ResourceCenter
