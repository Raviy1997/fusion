import React, { useEffect, useMemo, useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, CircularProgress, ListItemText, FormControl, InputLabel, Select, TablePagination, InputAdornment } from '@mui/material'
import { rows } from 'src/@fake-db/table/static-data'
import { DataGrid } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import ReportLocation from './components/myFacilities/ReportLocation'
import EditFacility from './components/myFacilities/EditFacility'
import AddFacility from './components/myFacilities/AddFacility'
import Head from 'next/head'
import Link from 'next/link'
import { useMyFacilities } from 'src/hooks/myTeam/myFacilities'
import { CustomFooter } from 'src/@core/layouts/utils'
import { useSpinner } from 'src/context/SpinnerContext'
import { MaterialReactTable } from 'material-react-table'
import toast from 'react-hot-toast'

// import React, { useRef } from 'react'
// import { TextField, ListSubheader } from '@mui/material'
// import CustomTextField from 'src/@core/components/mui/text-field'
// import { Controller, useForm } from 'react-hook-form'

//import { Icon } from '@iconify/react'

const encodeFacilityRouteId = value => {
  if (value === undefined || value === null || value === '') {
    return ''
  }

  const normalizedValue = String(value)

  try {
    if (typeof window !== 'undefined' && typeof window.btoa === 'function') {
      return window.btoa(normalizedValue)
    }
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(normalizedValue, 'ascii').toString('base64')
    }
  } catch (error) {
  }

  return normalizedValue
}

const Myfacilities = () => {
  const facilities = useMyFacilities()
  // const { setLoading } = useSpinner()
  const [pageLoading, setPageLoading] = useState(false)

  const facilitiesData = useMemo(() => facilities?.myFacilities?.facilities || [], [facilities?.myFacilities?.facilities])

  // const finalFacilitiesData = facilitiesFilteredData.length > 0 ? facilitiesFilteredData : facilitiesData

  const myRoleId = localStorage.getItem('userData') ? JSON.parse(localStorage.getItem('userData'))?.my_role_id : null

  const [anchorEl, setAnchorEl] = useState(null)
  const [searchText, setSearchText] = useState('')

  // const [filteredData, setFilteredData] = useState([])
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })

  const [selectedFacility, setSelectedFacility] = useState(null)
  const [editSelectedFacility, setEditSelectedFacility] = useState(null)

  const [openReportModal, setOpenReportModal] = useState(false)
  const [openEditFacilityModal, setOpenEditFacilityModal] = useState(false)
  const [openAddFacilityModal, setOpenAddFacilityModal] = useState(false)

  const [facilityRefreshState, setFacilityRefreshState] = useState(false)

  const finalFacilitiesData = useMemo(() => {
    return [...facilitiesData].sort((a, b) => (a?.name || '').localeCompare(b?.name || ''))
  }, [facilitiesData])

  const getFacilityDetailHref = React.useCallback((facility) => {
    const facilityId = facility?.fusion_facility_id

    if (facilityId === undefined || facilityId === null || facilityId === '') {
      return null
    }

    return `/myteam/facilities/${encodeFacilityRouteId(facilityId)}/`
  }, [])


  const handleOpenReportModal = (row) => {
    setAnchorEl(null)
    setSelectedFacility(row)
    setOpenReportModal(true)
  }

  const handleCloseReportModal = () => {
    setSelectedFacility(null)
    setOpenReportModal(false)
  }

  useEffect(() => {
    if (myRoleId === 17) {
      facilities.fetchFilteredContractRegionalFacilities()
    } else if (myRoleId === 22) {
      facilities.fetchContractNationalFacilities()
    } else {
      facilities.fetchMyFacilities()
    }

    // The context value object is recreated frequently; depending on it here causes fetch loops.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myRoleId, facilityRefreshState])

  const handleOpenEditFacilityModal = React.useCallback(async (facility) => {
    setAnchorEl(null)
    const res = await facilities.getEditFacilityLive(facility.number)

    const liveFacilities = res?.data?.facilities

    const hasLiveData = Boolean(
      liveFacilities?.customerInfo?.customer_name &&
      Array.isArray(liveFacilities?.address) &&
      liveFacilities.address.length > 0
    )

    if (res?.messageCode === 200 && res?.messageType === 'success' && hasLiveData) {
      setEditSelectedFacility(res?.data)
      setOpenEditFacilityModal(true)

      return
    }

    setEditSelectedFacility(null)
    setOpenEditFacilityModal(false)
    toast.error(
      res?.message || `Unable to load live Fishbowl data for facility #${facility.number}.`
    )
  }, [facilities])
  const handleCloseEditFacilityModal = () => setOpenEditFacilityModal(false)


  const handleOpenAddFacilityModal = () => setOpenAddFacilityModal(true)
  const handleCloseAddFacilityModal = () => setOpenAddFacilityModal(false)

  useEffect(() => {
    setPageLoading(facilities.loading)
    // setLoading(facilities.loading)
  }, [facilities.loading])

  const handleClick = (event, row) => {
    setSelectedFacility(row)
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  // useEffect(() => {
  //     if (qbClassListData.length > 1) {
  //         const allIds = qbClassListData.map((qb) => qb.id).join(';')
  //         setSelectedQbClassId(allIds)
  //     } else if (qbClassListData.length === 1) {
  //         setSelectedQbClassId(qbClassListData[0].id)
  //     }
  // }, [qbClassListData])
  const columns = useMemo(
    () => [
      {
        accessorKey: 'name', // instead of field
        header: 'Name', // instead of headerName
        Cell: ({ row }) => {
          const detailHref = getFacilityDetailHref(row.original)

          return (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  backgroundColor: '#FFF8E1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Icon
                  icon="mdi:hospital-building"
                  style={{ color: '#FFB400', fontSize: 18 }}
                />
              </Box>

              <Box sx={{ minWidth: 0 }}>
                {detailHref ? (
                  <Link href={detailHref} style={{ textDecoration: 'none' }}>
                    <Typography
                      onClick={(event) => event.stopPropagation()}
                      noWrap
                      variant="body2"
                      sx={{
                        color: 'text.primary',
                        fontWeight: 600,
                        '&:hover': { color: 'warning.main' }
                      }}
                    >
                      {row.original.name}
                    </Typography>
                  </Link>
                ) : (
                  <Typography
                    noWrap
                    variant="body2"
                    sx={{ color: 'text.primary', fontWeight: 600 }}
                  >
                    {row.original.name}
                  </Typography>
                )}
              </Box>
              {/* Roles allowed to edit facilities */}
              {[1, 22, 17].includes(myRoleId) && (
                <Icon
                  className="edit-pencil"
                  icon="mdi:pencil-outline"
                  onClick={(event) => {
                    event.stopPropagation()
                    handleOpenEditFacilityModal(row.original)
                  }}
                />
              )}
            </Box>
          )
        },
        size: 290,
      },

      {
        accessorFn: (row) => `${row.city}, ${row.state} ${row.zipcode} YTD`,
        id: 'address',
        header: 'Address',
        Cell: ({ row }) => (
          <Typography variant="body2" sx={{ color: 'text.primary' }}>
            {row.original.street}          </Typography>
        ),
        size: 120,
      },

      {
        accessorKey: 'city',
        header: 'City',
        Cell: ({ row }) => (
          <Typography variant="body2" sx={{ color: 'text.primary' }}>
            {row.original.city}
          </Typography>
        ),
        size: 110,
      },
      {
        accessorKey: 'state',
        header: 'State',
        Cell: ({ row }) => (
          <Typography variant="body2" sx={{ color: 'text.primary' }}>
            {row.original.state}
          </Typography>
        ),
        size: 110,
      },
      {
        accessorKey: 'zipcode',
        header: 'Zip',
        Cell: ({ row }) => (
          <Typography variant="body2" sx={{ color: 'text.primary' }}>
            {row.original.zipcode}
          </Typography>
        ),
        size: 10,
      },


      // {
      //     id: 'actions',
      //     header: '',
      //     enableSorting: false,
      //     Cell: ({ row }) => (
      //         <Box
      //             sx={{
      //                 width: '100%',
      //                 display: 'flex',
      //                 alignItems: 'center',
      //                 justifyContent: 'center',
      //                 py: 1,
      //             }}
      //         >
      //             <Button
      //                 variant="outlined"
      //                 aria-haspopup="true"
      //                 onClick={(e) => handleClick(e, row.original)}
      //                 aria-controls="customized-menu"
      //                 endIcon={<Icon icon="mdi:chevron-down" fontSize={20} />}
      //             >
      //                 Actions
      //             </Button>

      //             <Menu
      //                 keepMounted
      //                 elevation={0}
      //                 anchorEl={anchorEl}
      //                 onClose={handleClose}
      //                 id="customized-menu"
      //                 open={Boolean(anchorEl)}
      //                 anchorOrigin={{
      //                     vertical: 'bottom',
      //                     horizontal: 'center',
      //                 }}
      //                 transformOrigin={{
      //                     vertical: 'top',
      //                     horizontal: 'center',
      //                 }}
      //             >
      //                 <MenuItem onClick={handleOpenEditFacilityModal}>
      //                     <ListItemIcon>
      //                         <Icon icon="mdi:pencil-outline" fontSize={20} />
      //                     </ListItemIcon>
      //                     <ListItemText primary="View / Edit" />
      //                 </MenuItem>
      //                 <MenuItem onClick={handleOpenReportModal}>
      //                     <ListItemIcon>
      //                         <Icon icon="mdi:trash-can-outline" fontSize={20} />
      //                     </ListItemIcon>
      //                     <ListItemText primary="Report Location Closed" />
      //                 </MenuItem>
      //             </Menu>
      //         </Box>
      //     ),
      //     size: 200,
      // },
    ],
    [getFacilityDetailHref, handleOpenEditFacilityModal, myRoleId],
  );

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

  const memoizedColumns = useMemo(() => columns || [], [columns])

  const memoizedData = useMemo(
    () => (Array.isArray(finalFacilitiesData) ? finalFacilitiesData : []),
    [finalFacilitiesData]
  )

  const [globalFilter, setGlobalFilter] = useState('');

  const filteredData = useMemo(() => {
    if (!globalFilter) return memoizedData;
    const lowercasedFilter = globalFilter.toLowerCase();

    return memoizedData.filter((row) =>
      Object.values(row).some(
        (value) =>
          value &&
          value.toString().toLowerCase().includes(lowercasedFilter)
      )
    );
  }, [memoizedData, globalFilter]);

  const paginatedData = useMemo(() => {
    const start = pagination.pageIndex * pagination.pageSize;
    const end = start + pagination.pageSize;

    return filteredData.slice(start, end);
  }, [filteredData, pagination]);

  // Calculate page count based on filtered data
  const pageCount = Math.ceil(filteredData.length / pagination.pageSize);

  const memoizedInitialState = useMemo(
    () => ({
      showGlobalFilter: true,
    }),
    []
  )

  useEffect(() => {
    const maxPageIndex = Math.max(
      0,
      Math.ceil(memoizedData.length / pagination.pageSize) - 1
    );
    if (pagination.pageIndex > maxPageIndex) {
      setPagination((prev) => ({ ...prev, pageIndex: maxPageIndex }));
    }
  }, [memoizedData.length, pagination.pageIndex, pagination.pageSize]);

  return (
    <div>

      <Head>
        <title>{`My Facilities - Fusion Orthopedics`}</title>

        <meta
          name="myFacilities"
          content={`My Facilities - Fusion Orthopedics`}
        />
      </Head>
      <Box className="general-header-title">
        <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
          My Facilities <small>Add & Edit Facilities From Here</small>
        </Typography>
      </Box>

      <Card sx={{ padding: 5, position: 'relative' }}>
        {pageLoading && (
          <Box className="ModuleloaderV2" >
            <CircularProgress />
          </Box>
        )}
        <Box className="cus-tabel-data cus-fus-table">
          <MaterialReactTable
            columns={memoizedColumns}
            data={paginatedData}
            initialState={memoizedInitialState}
            positionActionsColumn="last"
            enableSorting
            enablePagination={false}
            manualPagination
            enableGlobalFilter
            enableToolbarInternalActions
            enableColumnActions={false}
            enableDensityToggle={false}
            enableFullScreenToggle={false}
            enableColumnFilters={false}
            enableRowActions={true}
            state={{ pagination, globalFilter }}
            onGlobalFilterChange={setGlobalFilter}

            rowCount={filteredData.length}
            onPaginationChange={setPagination}
            displayColumnDefOptions={{
              'mrt-row-actions': {
                header: '',
                size: 80,
              },
            }}

            // renderRowActions={({ row }) => {
            //   const [anchorEl, setAnchorEl] = React.useState(null);
            //   const open = Boolean(anchorEl);

            //   const handleClick = (event) => setAnchorEl(event.currentTarget);
            //   const handleClose = () => setAnchorEl(null);

            //   return (
            //     <Box>
            //       <Button
            //         variant="contained"
            //         size="small"
            //         endIcon={<Icon icon="mdi:chevron-down" width={18} height={18} />}
            //         onClick={handleClick}
            //       >
            //         Actions
            //       </Button>

            //       <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
            //         <MenuItem
            //           onClick={() => {
            //             handleOpenEditFacilityModal(row.original);
            //             handleClose();
            //           }}
            //         >
            //           <ListItemIcon>
            //             <Icon icon="mdi:pencil-outline" fontSize={20} />
            //           </ListItemIcon>
            //           <ListItemText primary="View / Edit" />
            //         </MenuItem>
            //         <MenuItem
            //           onClick={() => {
            //             handleOpenReportModal(row.original);
            //             handleClose();
            //           }}
            //         >
            //           <ListItemIcon>
            //             <Icon icon="mdi:trash-can-outline" fontSize={20} />
            //           </ListItemIcon>
            //           <ListItemText primary="Report Location Closed" />
            //         </MenuItem>
            //       </Menu>
            //     </Box>
            //   );
            // }}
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
                    {globalFilter ? (
                      <IconButton
                        onClick={() => {
                          setGlobalFilter('');
                          setPagination((p) => ({ ...p, pageIndex: 0 }));
                        }}
                        edge="end"
                      >
                        <Icon icon="mdi:close" fontSize={18} />
                      </IconButton>
                    ) : null}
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
            muiTableBodyRowProps={{ hover: true }}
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
                    {[10, 25, 50, 100].map((pageSize) => (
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

            // renderEmptyRowsFallback={() => (
            //   <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            //     <Typography className="no-data-table">No data available</Typography>
            //   </Box>
            // )}
            renderEmptyRowsFallback={() => (
              (facilities.loading || !facilitiesData.length) ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                  <Typography></Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                  <Typography className="no-data-table">No data available</Typography>
                </Box>
              )
            )}
          />
        </Box>
      </Card>


      <ReportLocation open={openReportModal} handleOpen={handleOpenReportModal} handleClose={handleCloseReportModal} facility={selectedFacility} />

      <EditFacility open={openEditFacilityModal} handleOpen={handleOpenEditFacilityModal} handleClose={handleCloseEditFacilityModal} facility={editSelectedFacility} />

      <AddFacility open={openAddFacilityModal} handleOpen={handleOpenAddFacilityModal} handleClose={handleCloseAddFacilityModal} setFacilityRefreshState={setFacilityRefreshState} facilityRefreshState={facilityRefreshState} />
    </div >
  )
}

export default Myfacilities
