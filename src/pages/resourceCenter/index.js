import React, { useEffect, useMemo, useState } from 'react'

import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import { Box, IconButton } from '@mui/material';
import { Icon } from '@iconify/react'
import { useSpinner } from 'src/context/SpinnerContext';
import { resourceCenter } from 'src/hooks/settings/resourceCenter';
import Head from 'next/head';


const index = () => {

    const resources = resourceCenter()
    const { setLoading } = useSpinner()
    const [selectedFolder, setSelectedFolder] = useState(null)


    useEffect(() => {
        resources.fetchDocumemts()
    }, [])


    useEffect(() => {
        setLoading(resources.loading);
    }, [resources.loading, setLoading]);


    const documents = resources?.documents?.data?.documentList || []

    const uniqueFolders = useMemo(() => {
        const map = new Map()
        documents.forEach(doc => {
            if (doc.folderName && !map.has(doc.folderName)) {
                map.set(doc.folderName, doc)
            }
        })
        return Array.from(map.values())
    }, [documents])

    const selectedDocuments = useMemo(() => {
        return documents.filter(doc => doc.folderName === selectedFolder)
    }, [documents, selectedFolder])

    const isFolderView = !selectedFolder

    const iconMap = {
        PDF: 'mdi:file-pdf-box',
        Word: 'mdi:file-word-outline',
        XLSX: 'mdi:file-excel-outline',
        Image: 'mdi:file-image-outline',
        Video: 'mdi:file-video-outline',
        Folder: 'mdi:folder-outline',
        Default: 'mdi:file-outline'
    };


    return (
        <>
            <Head>
                <title>{`Resource Center - Fusion Orthopedics`}</title>

                <meta
                    name="resourceCenter"
                    content={`Resource Center - Fusion Orthopedics`}
                />
            </Head>
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    Resource Center <small>Download documents and view videos</small>
                </Typography>
            </Box>
            <div>
                <Grid container spacing={6}>
                    {!isFolderView && (
                        <Grid item xs={12}>
                            <Button variant="outlined" onClick={() => setSelectedFolder(null)}>
                                ← Back
                            </Button>
                        </Grid>
                    )}

                    {(isFolderView ? uniqueFolders : selectedDocuments).map((item, index) => (
                        <Grid item xs={6} sm={4} md={3} key={index}>
                            <Card sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2, boxShadow: 3 }}>
                                <IconButton sx={{ color: '#f7a847', fontSize: 50 }}>
                                    <Icon icon={
                                        isFolderView
                                            ? iconMap['Folder']
                                            : iconMap[item.icon] || iconMap['Default']
                                    } />
                                </IconButton>
                                {console.log(item, "item")}
                                <CardContent sx={{ textAlign: 'center', width: '100%' }}>
                                    <Typography variant="div" sx={{ fontSize: 15, textTransform: 'capitalize' }}>
                                        {isFolderView ? item.folderName : item.documentName || 'Untitled'}
                                    </Typography>

                                    <Divider sx={{ my: 7, width: '90%', mx: 'auto' }} />

                                    {isFolderView ? (
                                        <Button
                                            variant="contained"
                                            sx={{ backgroundColor: '#f7a847' }}
                                            onClick={() => setSelectedFolder(item.folderName)}
                                        >
                                            View
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="contained"
                                            sx={{ backgroundColor: '#f7a847' }}
                                            href={item.url || item.downloadUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            Open
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}

                </Grid>

            </div >
        </>
    )
}

export default index
