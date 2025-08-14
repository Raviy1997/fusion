
import { Box, Card, CardContent, Grid, Typography, IconButton, Tab } from '@mui/material'
import dynamic from 'next/dynamic'
import { Icon } from '@iconify/react'
import { useEffect, useState } from 'react'
import { TabList } from '@mui/lab'
import { Tabs } from 'rsuite'
import { useNationalAccounts } from 'src/hooks/settings/NationalAccountsMap'


const LeafletMap = dynamic(() => import('../Leaflet'), { ssr: false })

const NationalAccountsMap = () => {
    const [isStateView, setIsStateView] = useState(true)
    const [isSelect, setIsSelect] = useState(true)
    const [activeButtons, setActiveButtons] = useState(['toggleView'])

    const [isDisabled, setisDisabled] = useState(false)

    const [isBoxDrawing, setIsBoxDrawing] = useState(false)
    const [isSaved, setIsSaved] = useState(false)
    const [isExport, setIsExport] = useState(false)

    const toggleBoxDrawing = () => {
        setIsBoxDrawing(prev => !prev)
    }


    const handleToggle = () => {
        setIsStateView(prev => !prev)
    }

    const handleSave = () => {
        setIsSaved(prev => !prev)
    }

    const handleExport = () => {
        setIsExport(prev => !prev)
    }


    const handleButtonClick = (btn) => {
        setActiveButtons(prev => {
            if (btn.id === 'toggleView') {
                return prev.includes('toggleView') ? prev : [...prev, 'toggleView']
            } else {
                return ['toggleView', btn.id]
            }
        })
        btn.onClick && btn.onClick()
    }

    const handleToggleSelectDeselect = () => {
        setIsSelect(prev => !prev)
    }

    const buttons = [
        { id: 'toggleView', label: isStateView ? 'State' : 'ZIP', icon: 'mdi:animation', onClick: handleToggle },
        { id: 'save', label: 'Save', icon: 'mdi:content-save', onClick: handleSave, disabled: isDisabled },
        { id: 'deselect', label: isSelect ? 'Sel' : 'Desel', icon: 'mdi:cursor-default', onClick: handleToggleSelectDeselect },
        { id: 'box', label: 'Box', icon: 'mdi:vector-rectangle', onClick: toggleBoxDrawing },
        // { id: 'export', label: 'Export', icon: 'mdi:file-export', onClick: handleExport },
        // { id: 'import', label: 'Import', icon: 'mdi:import', onClick: () => { } }
    ]

    const removeActiveButton = (btnId) => {
        setActiveButtons(prev => prev.filter(id => id !== btnId))
    }

    return (
        <Box sx={{ width: 'auto' }}>
            <Card sx={{ padding: 0, boxShadow: 3, borderRadius: 2, width: '100%' }}>
                <CardContent>
                    <Typography
                        className="text-orange"
                        variant='h4'
                        sx={{ pb: 2, color: '#fdb615' }}
                    >
                        National Accounts Map
                    </Typography>

                    <Grid container spacing={3}>
                        <Grid item xs={12} md={12} >
                            <Box sx={{ display: 'flex' }} className='NationalMap'>
                                <Box className="NationalMapSidebar" sx={{ width: '110px' }}>
                                    <Tabs
                                        value={activeButtons}
                                        onChange={(event, newValue) => setActiveTab(newValue)}
                                    >
                                        <TabList className="NationalMapSidebar"
                                            sx={{
                                                '& .MuiTab-root': {
                                                    justifyContent: 'flex-start',
                                                    textTransform: 'none',
                                                    whiteSpace: 'nowrap',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                },
                                            }}

                                        >
                                            {buttons.map(btn => (
                                                <Tab
                                                    disabled={btn.disabled || false}
                                                    onClick={() => handleButtonClick(btn)}
                                                    className={activeButtons.includes(btn.id) ? 'active' : ''}
                                                    sx={{ flexDirection: 'column' }}
                                                    label={
                                                        <Box key={btn.id}
                                                            sx={{ display: 'flex', alignItems: 'center', gap: 1, flexDirection: 'column' }}>
                                                            <Icon icon={btn.icon} fontSize='30px' />
                                                            <Typography noWrap variant='body1' sx={{ color: 'text.primary', fontWeight: 500, fontSize: 15 }}  >
                                                                {btn.label}
                                                            </Typography>
                                                        </Box>
                                                    }
                                                />
                                            ))}
                                        </TabList>
                                    </Tabs>
                                </Box>

                                <Box className='map' sx={{ position: 'relative', zIndex: 1, width: '95%', height: '100%' }}>
                                    <LeafletMap isStateView={isStateView} setIsStateView={setIsStateView} isBoxDrawing={isBoxDrawing} setIsBoxDrawing={setIsBoxDrawing} isExport={isExport} setIsExport={setIsExport} isSelect={isSelect} setIsSelect={setIsSelect} removeActiveButton={removeActiveButton} setisDisabled={setisDisabled} setIsSaved={setIsSaved} isSaved={isSaved} />
                                </Box>
                            </Box>

                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        </Box>
    )
}

export default NationalAccountsMap
