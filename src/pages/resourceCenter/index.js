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
    const [selectedDocument, setSelectedDocument] = useState(null)

    useEffect(() => {
        resources.fetchFolders()
        resources.fetchDocumemts()
    }, [])


    useEffect(() => {
        setLoading(resources.loading);
    }, [resources.loading, setLoading]);


    const allFolders = resources?.folders?.data?.activeFolders || [];
    const allDocuments = resources?.documents?.data?.documentList || [];

    const userData = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('userData')) : null;
    const userRole = userData?.role;
    const userId = userData?.userid;

    const validFolders = useMemo(() => {
        const folders = [];

        allFolders.forEach(folder => {
            const folderRoleMatch = folder.activeRoles?.some(role => role.roleName === userRole);
            const folderUserMatch = folder.activeIndividual?.some(ind => ind.userID === userId);

            if (folderRoleMatch || folderUserMatch) {
                folders.push(folder);
                return;
            }

            const matchingDocs = allDocuments.filter(doc => {
                if (doc.folderName !== folder.folderName) return false;

                const docRoleMatch = doc.activeRoles?.some(role => role.roleName === userRole);
                const docUserMatch = doc.activeIndividual?.some(ind => ind.userID === userId);

                const shouldInclude =
                    (docRoleMatch && docUserMatch) ||
                    docRoleMatch;

                if (shouldInclude) {

                }

                return shouldInclude;
            });

            if (matchingDocs.length > 0) {
                folders.push(folder);
            }
        });

        return folders;
    }, [allFolders, allDocuments, userRole, userId]);




    const selectedDocuments = useMemo(() => {
        return allDocuments.filter(doc => {
            if (doc.folderName !== selectedFolder) return false;

            const roleMatch = doc.activeRoles?.some(role => role.roleName === userRole);
            const userMatch = doc.activeIndividual?.some(ind => ind.userID === userId);

            return roleMatch || userMatch;
        });
    }, [allDocuments, selectedFolder, userRole, userId]);

    // const isFolderView = !selectedFolder;


    const isFolderView = !selectedFolder && !selectedDocument
    const isDocumentView = selectedFolder && !selectedDocument
    const isEmbedView = !!selectedDocument?.embed_code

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
                            {/* <Button variant="outlined" onClick={() => setSelectedFolder(null)}>
                                ← Back
                            </Button> */}
                            <Button
                                variant="outlined"
                                onClick={() => {
                                    if (isEmbedView) {
                                        setSelectedDocument(null)
                                    } else {
                                        setSelectedFolder(null)
                                    }
                                }}
                            >
                                ← Back
                            </Button>
                        </Grid>
                    )}



                    {/* {(isFolderView ? validFolders : selectedDocuments).length > 0 ? (
                        (isFolderView ? validFolders : selectedDocuments).map((item, index) => (
                            <Grid item xs={6} sm={4} md={3} key={index}>
                                <Card sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2, boxShadow: 3 }}>
                                    <IconButton sx={{ color: '#f7a847', fontSize: 50 }}>
                                        <Icon
                                            icon={
                                                isFolderView
                                                    ? iconMap['Folder']
                                                    : iconMap[item.icon] || iconMap['Default']
                                            }
                                        />
                                    </IconButton>
                                    {console.log(item, "item", item.url, item.downloadUrl)}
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
                        ))
                    ) : (
                        <Grid item xs={12}>
                            <Typography variant="body1" sx={{ mt: 4 }}>
                                No data available
                            </Typography>
                        </Grid>
                    )} */}

                    {isFolderView &&
                        (validFolders.length > 0 ? (
                            validFolders.map((folder, idx) => (
                                <Grid item xs={6} sm={4} md={3} key={idx}>
                                    <Card sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2, boxShadow: 3 }}>
                                        <IconButton sx={{ color: '#f7a847', fontSize: 50 }}>
                                            <Icon icon={iconMap['Folder']} />
                                        </IconButton>
                                        <CardContent sx={{ textAlign: 'center', width: '100%' }}>
                                            <Typography sx={{ fontSize: 15, textTransform: 'capitalize' }}>
                                                {folder.folderName}
                                            </Typography>
                                            <Divider sx={{ my: 7, width: '90%', mx: 'auto' }} />
                                            <Button
                                                variant="contained"
                                                sx={{ backgroundColor: '#f7a847' }}
                                                onClick={() => setSelectedFolder(folder.folderName)}
                                            >
                                                View
                                            </Button>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))
                        ) : (
                            <Grid item xs={12}>
                                <Typography>No data available</Typography>
                            </Grid>
                        ))}

                    {/* DOCUMENT VIEW */}
                    {isDocumentView &&
                        (selectedDocuments.length > 0 ? (
                            selectedDocuments.map((doc, idx) => (
                                <Grid item xs={6} sm={4} md={3} key={idx}>
                                    <Card sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2, boxShadow: 3 }}>
                                        <IconButton sx={{ color: '#f7a847', fontSize: 50 }}>
                                            <Icon icon={iconMap[doc.icon] || iconMap['Default']} />
                                        </IconButton>
                                        <CardContent sx={{ textAlign: 'center', width: '100%' }}>
                                            <Typography sx={{ fontSize: 15, textTransform: 'capitalize' }}>
                                                {doc.documentName || 'Untitled'}
                                            </Typography>
                                            <Divider sx={{ my: 7, width: '90%', mx: 'auto' }} />
                                            {console.log(doc?.embed_code, "enbdedddddddd")}
                                            {doc.embed_code ? (
                                                <Button
                                                    variant="contained"
                                                    sx={{ backgroundColor: '#f7a847' }}
                                                    onClick={() => setSelectedDocument(doc)}
                                                >
                                                    Open
                                                </Button>
                                            ) : (
                                                <Button
                                                    variant="contained"
                                                    sx={{ backgroundColor: '#f7a847' }}
                                                    href={doc.url || doc.downloadUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    Open
                                                </Button>
                                            )}
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))
                        ) : (
                            <Grid item xs={12}>
                                <Typography>No documents available</Typography>
                            </Grid>
                        ))}

                    {/* EMBED VIEW */}
                    {isEmbedView && (
                        <Grid item xs={12}>
                            <div dangerouslySetInnerHTML={{ __html: selectedDocument.embed_code }} />
                        </Grid>
                    )}

                </Grid>

            </div >
        </>
    )
}

export default index
