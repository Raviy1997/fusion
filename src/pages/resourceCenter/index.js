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
                    console.log(" Matched by doc:", {
                        folder: folder.folderName,
                        doc: doc.documentName,
                        docRoleMatch,
                        docUserMatch
                    });
                }

                return shouldInclude;
            });

            if (matchingDocs.length > 0) {
                console.log(" Folder matched by doc:", folder.folderName);
                folders.push(folder);
            }
        });

        return folders;
    }, [allFolders, allDocuments, userRole, userId]);




    // Build valid folders: direct match OR reverse match through doc
    // const validFolders = useMemo(() => {
    //     const folders = [];

    //     allFolders.forEach(folder => {
    //         const roleMatch = folder.activeRoles?.some(role => role.roleName === userRole);
    //         const userMatch = folder.activeIndividual?.some(ind => ind.userID === userId);

    //         if (roleMatch || userMatch) {
    //             folders.push(folder);
    //         } else {
    //             // Reverse matching via documents
    //             const matchingDocs = allDocuments.filter(doc => {
    //                 // Document must belong to this folder
    //                 if (doc.folderName !== folder.folderName) return false;

    //                 const docUserMatch = doc.activeIndividual?.some(ind => ind.userID === userId);
    //                 const docRoleMatch = doc.activeRoles?.some(role =>
    //                     folder.activeRoles?.some(fRole => fRole.roleName === role.roleName)
    //                 );

    //                 return docUserMatch && docRoleMatch;
    //             });

    //             if (matchingDocs.length > 0) {
    //                 folders.push(folder);
    //             }
    //         }
    //     });

    //     return folders;
    // }, [allFolders, allDocuments, userRole, userId]);




    // const validFolders = useMemo(() => {
    //     const folders = [];

    //     allFolders.forEach(folder => {
    //         const folderRoleMatch = folder.activeRoles?.some(role => role.roleName === userRole);
    //         const folderUserMatch = folder.activeIndividual?.some(ind => ind.userID === userId);

    //         // ✅ CASE 1: Direct folder match
    //         if (folderRoleMatch || folderUserMatch) {
    //             folders.push(folder);
    //             return;
    //         }

    //         // ✅ CASE 2: Match based on document access only
    //         const matchingDocs = allDocuments.filter(doc => {
    //             if (doc.folderName !== folder.folderName) return false;

    //             // New reverse case: doc has userRole + userId
    //             const docRoleMatch = doc.activeRoles?.some(role => role.roleName === userRole);
    //             const docUserMatch = doc.activeIndividual?.some(ind => ind.userID === userId);

    //             return docRoleMatch && docUserMatch;
    //         });

    //         if (matchingDocs.length > 0) {
    //             folders.push(folder);
    //         }
    //     });

    //     return folders;
    // }, [allFolders, allDocuments, userRole, userId]);


    const selectedDocuments = useMemo(() => {
        return allDocuments.filter(doc => {
            if (doc.folderName !== selectedFolder) return false;

            const roleMatch = doc.activeRoles?.some(role => role.roleName === userRole);
            const userMatch = doc.activeIndividual?.some(ind => ind.userID === userId);

            return roleMatch || userMatch;
        });
    }, [allDocuments, selectedFolder, userRole, userId]);

    const isFolderView = !selectedFolder;




    // const allFolders = resources?.folders?.data?.activeFolders || [];
    // const allDocuments = resources?.documents?.data?.documentList || [];

    // const userData = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('userData')) : null;
    // const userRole = userData?.role;
    // const userId = userData?.userid;



    // const validFolders = useMemo(() => {
    //     return allFolders.filter(folder => {
    //         const roleMatch = folder.activeRoles?.some(role => role.roleName === userRole);
    //         if (roleMatch) return true;

    //         const userMatch = folder.activeIndividual?.some(ind => ind.userID === userId);
    //         return userMatch;
    //     });
    // }, [allFolders, userRole, userId]);

    // const selectedDocuments = useMemo(() => {
    //     return allDocuments.filter(doc => {
    //         if (doc.folderName !== selectedFolder) return false;

    //         const roleMatch = doc.activeRoles?.some(role => role.roleName === userRole);
    //         const userMatch = doc.activeIndividual?.some(ind => ind.userID === userId);

    //         return roleMatch || userMatch;
    //     });
    // }, [allDocuments, selectedFolder, userRole, userId]);

    // const isFolderView = !selectedFolder;




    // const validFolders = useMemo(() => {
    //     const matchedFolders = [];

    //     allFolders.forEach(folder => {
    //         const roleMatch = folder.activeRoles?.some(role => role.roleName === userRole);
    //         if (!roleMatch) return;

    //         const hasIndividualAccess = !folder.activeIndividual?.length || folder.activeIndividual.some(ind => ind.userID === userId);

    //         if (hasIndividualAccess) {
    //             matchedFolders.push(folder);
    //         } else {
    //             // Check if any document inside this folder is accessible
    //             const docsInFolder = allDocuments.filter(doc => doc.folderName === folder.folderName);

    //             const accessibleDocExists = docsInFolder.some(doc => {
    //                 const docRoleMatch = doc.activeRoles?.some(role => role.roleName === userRole);
    //                 if (!docRoleMatch) return false;

    //                 return !doc.activeIndividual?.length || doc.activeIndividual.some(ind => ind.userID === userId);
    //             });
    //             console.log(docsInFolder, "docsInFolder")
    //             if (accessibleDocExists) {
    //                 matchedFolders.push(folder);
    //             }
    //         }
    //     });

    //     return matchedFolders;
    // }, [allFolders, allDocuments, userRole, userId]);

    // const validFolderNames = useMemo(() => {
    //     return validFolders.map(folder => folder.folderName);
    // }, [validFolders]);

    // const documents = useMemo(() => {
    //     return allDocuments.filter(doc => {
    //         const isInValidFolder = validFolderNames.includes(doc.folderName);
    //         if (!isInValidFolder) return false;

    //         const roleMatch = doc.activeRoles?.some(role => role.roleName === userRole);
    //         if (!roleMatch) return false;

    //         if (!doc.activeIndividual?.length) return true;

    //         return doc.activeIndividual.some(ind => ind.userID === userId);
    //     });
    // }, [allDocuments, validFolderNames, userRole, userId]);

    // const uniqueFolders = useMemo(() => {
    //     return validFolders;
    // }, [validFolders]);

    // const selectedDocuments = useMemo(() => {
    //     return documents.filter(doc => doc.folderName === selectedFolder);
    // }, [documents, selectedFolder]);

    // const isFolderView = !selectedFolder;








    // const allFolders = resources?.folders?.data?.activeFolders || []
    // const allDocuments = resources?.documents?.data?.documentList || []

    // const userData = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('userData')) : null;
    // const userRole = userData?.role;
    // const userId = userData?.userid;

    // const validFolders = useMemo(() => {
    //     return allFolders.filter(folder => {
    //         const roleMatch = folder.activeRoles?.some(role => role.roleName === userRole);
    //         if (!roleMatch) return false;

    //         if (!folder.activeIndividual?.length) return true;

    //         return folder.activeIndividual.some(ind => ind.userID === userId);
    //     });
    // }, [allFolders, userRole, userId]);

    // const validFolderNames = useMemo(() => {
    //     return validFolders.map(folder => folder.folderName);
    // }, [validFolders]);

    // const documents = useMemo(() => {
    //     return allDocuments.filter(doc => {
    //         const isInValidFolder = validFolderNames.includes(doc.folderName);
    //         if (!isInValidFolder) return false;

    //         const roleMatch = doc.activeRoles?.some(role => role.roleName === userRole);
    //         if (!roleMatch) return false;

    //         if (!doc.activeIndividual?.length) return true;

    //         return doc.activeIndividual.some(ind => ind.userID === userId);
    //     });
    // }, [allDocuments, validFolderNames, userRole, userId]);

    // const uniqueFolders = useMemo(() => {
    //     return validFolders;
    // }, [validFolders]);

    // const selectedDocuments = useMemo(() => {
    //     return documents.filter(doc => doc.folderName === selectedFolder);
    // }, [documents, selectedFolder]);

    // const isFolderView = !selectedFolder;





    // const allFolders = resources?.folders?.data?.activeFolders || []
    // console.log(allFolders, "resources")
    // const allDocuments = resources?.documents?.data?.documentList || []

    // const userData = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('userData')) : null;
    // const userRole = userData?.role;
    // const userId = userData?.userid;



    // // ✅ Step 1: Get folders allowed for this user
    // const validFolders = useMemo(() => {
    //     return allFolders.filter(folder => {
    //         const roleMatch = folder.activeRoles?.some(role => role.roleName === userRole)

    //         if (!roleMatch) return false // 🔒 Must match role

    //         // ✅ If no individuals defined, allow
    //         if (!folder.activeIndividual?.length) return true

    //         // ✅ If defined, userId must match
    //         return folder.activeIndividual.some(ind => ind.userID === userId)
    //     })
    // }, [allFolders, userRole, userId])

    // // ✅ Get valid folder names
    // const validFolderNames = useMemo(() => {
    //     return validFolders.map(folder => folder.folderName)
    // }, [validFolders])


    // console.log(validFolderNames, "validFolderNames")

    // // ✅ Step 2: Filter documents ONLY if they are in valid folders AND user has access
    // const documents = useMemo(() => {
    //     return allDocuments.filter(doc => {
    //         // 🔐 First, document must belong to allowed folder
    //         const isInValidFolder = validFolderNames.includes(doc.folderName)
    //         if (!isInValidFolder) return false

    //         // 🔐 Then, must match role
    //         const roleMatch = doc.activeRoles?.some(role => role.roleName === userRole)
    //         if (!roleMatch) return false

    //         // ✅ If no individuals defined, allow
    //         if (!doc.activeIndividual?.length) return true

    //         // ✅ If defined, userId must match
    //         return doc.activeIndividual.some(ind => ind.userID === userId)
    //     })
    // }, [allDocuments, validFolderNames, userRole, userId])


    // console.log(documents, "documents validFolderNames")
    // // ✅ From those documents, extract unique folders for folder view
    // const uniqueFolders = useMemo(() => {
    //     const map = new Map()
    //     documents.forEach(doc => {
    //         if (doc.folderName && !map.has(doc.folderName)) {
    //             map.set(doc.folderName, doc)
    //         }
    //     })
    //     return Array.from(map.values())
    // }, [documents])

    // // ✅ Get selected folder's documents
    // const selectedDocuments = useMemo(() => {
    //     return documents.filter(doc => doc.folderName === selectedFolder)
    // }, [documents, selectedFolder])

    // const isFolderView = !selectedFolder






    // const documents = useMemo(() => {
    //     return allDocuments.filter(doc => {
    //         const hasIndividualMatch = doc.activeIndividual?.some(ind => ind.userID === userId);
    //         const hasRoleMatch = doc.activeRoles?.some(role => role.roleName === userRole);

    //         return hasIndividualMatch && hasRoleMatch;
    //     });
    // }, [allDocuments, userRole, userId]);


    // const uniqueFolders = useMemo(() => {
    //     const map = new Map()
    //     documents.forEach(doc => {
    //         if (doc.folderName && !map.has(doc.folderName)) {
    //             map.set(doc.folderName, doc)
    //         }
    //     })
    //     return Array.from(map.values())
    // }, [documents])

    // const selectedDocuments = useMemo(() => {
    //     return documents.filter(doc => doc.folderName === selectedFolder)
    // }, [documents, selectedFolder])

    // const isFolderView = !selectedFolder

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

                    {/* {(isFolderView ? uniqueFolders : selectedDocuments).map((item, index) => (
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
                    ))} */}

                    {(isFolderView ? validFolders : selectedDocuments).length > 0 ? (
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
                        ))
                    ) : (
                        <Grid item xs={12}>
                            <Typography variant="body1" sx={{ mt: 4 }}>
                                No data available
                            </Typography>
                        </Grid>
                    )}

                    {/* {validFolders.length > 0 ? (
                        validFolders.map((folder, index) => (
                            <Grid item xs={12} key={index}>
                                <Card sx={{ p: 2, boxShadow: 3 }}>
                                    <Typography variant="h6" sx={{ mb: 2 }}>
                                        {folder.folderName}
                                    </Typography>

                                    <Grid container spacing={2}>
                                        {(documentsByFolder[folder.folderName] || []).map((doc, docIndex) => (
                                            <Grid item xs={6} sm={4} md={3} key={docIndex}>
                                                <Card sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2, boxShadow: 1 }}>
                                                    <IconButton sx={{ color: '#f7a847', fontSize: 40 }}>
                                                        <Icon icon={iconMap[doc.icon] || iconMap['Default']} />
                                                    </IconButton>
                                                    <CardContent sx={{ textAlign: 'center', width: '100%' }}>
                                                        <Typography variant="div" sx={{ fontSize: 14, textTransform: 'capitalize' }}>
                                                            {doc.documentName || 'Untitled'}
                                                        </Typography>

                                                        <Divider sx={{ my: 2 }} />

                                                        <Button
                                                            variant="contained"
                                                            sx={{ backgroundColor: '#f7a847' }}
                                                            href={doc.url || doc.downloadUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                        >
                                                            Open
                                                        </Button>
                                                    </CardContent>
                                                </Card>
                                            </Grid>
                                        ))}

                                        {(!documentsByFolder[folder.folderName] || documentsByFolder[folder.folderName].length === 0) && (
                                            <Grid item xs={12}>
                                                <Typography variant="body2" sx={{ color: 'gray' }}>
                                                    No accessible documents in this folder.
                                                </Typography>
                                            </Grid>
                                        )}
                                    </Grid>
                                </Card>
                            </Grid>
                        ))
                    ) : (
                        <Grid item xs={12}>
                            <Typography variant="body1" sx={{ textAlign: 'center', mt: 4 }}>
                                No folders available
                            </Typography>
                        </Grid>
                    )} */}
                </Grid>

            </div >
        </>
    )
}

export default index
