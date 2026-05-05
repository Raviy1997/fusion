import React, { useEffect, useMemo, useState } from 'react'

import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import { Box, IconButton, CircularProgress } from '@mui/material';
import { Icon } from '@iconify/react'
import { useSpinner } from 'src/context/SpinnerContext';
import { forms } from 'src/hooks/settings/forms';
import Head from 'next/head';


const index = () => {

    const formsData = forms()
    // const { setLoading } = useSpinner()
    const [pageLoading, setPageLoading] = useState(false)
    const [selectedCategory, setSelectedCategory] = useState(null)
    const [embedForm, setEmbedForm] = useState(null)

    useEffect(() => {
        // formsData.fetchForms()
        formsData.fetchMyForms()
    }, [])


    useEffect(() => {
        setPageLoading(formsData.loading)
        // setLoading(formsData.loading);
    }, [formsData.loading]);



    const folders = formsData?.myforms?.data?.activeFolders || []
    const rawFormsArray = formsData?.forms?.data?.typeformList || []

    const userData = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('userData')) : null
    const userRole = userData?.my_role_id
    const userId = userData?.userid

    // const validCategories = useMemo(() => {
    //     const categories = []

    //     folders.forEach(folder => {
    //         const folderRoleMatch = folder.activeRoles?.some(role => role.roleID === userRole)
    //         const folderUserMatch = folder.activeIndividual?.some(ind => ind.userID === userId)

    //         if (folderRoleMatch || folderUserMatch) {
    //             categories.push(folder)
    //             return
    //         }

    //         const matchingForms = rawFormsArray.filter(form => {
    //             if (form.form_category_name !== folder.formName) return false

    //             const formRoleMatch = form.activeRoles?.some(role => role.roleID === userRole)
    //             const formUserMatch = form.activeIndividual?.some(ind => ind.userID === userId)

    //             const shouldInclude = (formRoleMatch && formUserMatch) || formRoleMatch

    //             if (shouldInclude) {
    //             }

    //             return shouldInclude
    //         })

    //         if (matchingForms.length > 0) {
    //             categories.push(folder)
    //         }
    //     })

    //     return categories
    // }, [folders, rawFormsArray, userRole, userId])


    const formsArray = useMemo(() => {
        return rawFormsArray.filter(form => {
            const roleMatch = form.activeRoles?.some(role => role.roleID === userRole)
            const userMatch = form.activeIndividual?.some(ind => ind.userID === userId)
            return roleMatch || userMatch
        })
    }, [rawFormsArray, userRole, userId])

    const uniqueCategories = useMemo(() => {
        const map = new Map()
        folders.forEach(f => {
            if (f.formName && !map.has(f.formName)) {
                map.set(f.formName, f)
            }
        })
        return Array.from(map.values())
    }, [folders])

    const selectedForms = useMemo(() => {
        if (!selectedCategory) return []
        return formsData.myFormIndividual || []
    }, [formsData.myFormIndividual, selectedCategory])

    const isCategoryView = selectedCategory === null


    useEffect(() => {
        if (embedForm) {
            const container = document.getElementById('embed-container')
            if (!container) return

            const scripts = container.getElementsByTagName('script')
            for (let i = 0; i < scripts.length; i++) {
                const oldScript = scripts[i]
                const newScript = document.createElement('script')
                if (oldScript.src) {
                    newScript.src = oldScript.src
                } else {
                    newScript.text = oldScript.innerHTML
                }
                oldScript.parentNode.replaceChild(newScript, oldScript)
            }
        }
    }, [embedForm])

    const handleGetForm = async (id) => {
        const res = await formsData.fetchMyFormIndividual(id)
    }

    return (
        <>
            <Head>
                <title>{`Submissions - Fusion Orthopedics`}</title>

                <meta
                    name="submissions"
                    content={`Submissions - Fusion Orthopedics`}
                />
            </Head>
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    Forms <small>Form submissions and requests</small>
                </Typography>
            </Box>
            <Box >

                {!embedForm && (
                    <Box >

                        <Grid container spacing={6} sx={{ position: 'relative' }}>
                            {pageLoading && (
                                <Box className="ModuleloaderV2" sx={{ minHeight: '60vh' }}>
                                    <CircularProgress />
                                </Box>
                            )}
                            {!isCategoryView && (
                                <Grid item xs={12}>
                                    <Button
                                        variant="outlined"
                                        onClick={() => {
                                            setSelectedCategory(null)
                                            setEmbedForm(null)
                                        }}
                                    >
                                        ← Back
                                    </Button>
                                </Grid>
                            )}

                            {(isCategoryView ? uniqueCategories : selectedForms).map((item, idx) => (
                                <Grid item xs={6} sm={4} md={3} key={idx}>
                                    <Card
                                        sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            p: 2,
                                            boxShadow: 3,
                                        }}
                                    >
                                        <IconButton sx={{ color: '#f7a847', fontSize: 50 }}>
                                            <Icon icon={isCategoryView ? 'mdi:folder-outline' : 'mdi:file-outline'} />
                                        </IconButton>

                                        <CardContent sx={{ textAlign: 'center', width: '100%' }}>
                                            <Typography component="div" sx={{ fontSize: 15, textTransform: 'capitalize' }}>
                                                {isCategoryView ? item.formName : item.type_form_name}
                                            </Typography>

                                            <Divider sx={{ my: 7, width: '90%', mx: 'auto' }} />

                                            {isCategoryView ? (
                                                <Button
                                                    variant="contained"
                                                    sx={{ backgroundColor: '#f7a847' }}
                                                    onClick={() => {
                                                        setSelectedCategory(item)
                                                        setEmbedForm(null)
                                                        handleGetForm(item.formID)
                                                    }}
                                                >
                                                    View
                                                </Button>
                                            ) : (
                                                <Button
                                                    variant="contained"
                                                    sx={{ backgroundColor: '#f7a847' }}
                                                    href={item.type_form_url || undefined}
                                                    target={item.type_form_url ? '_blank' : undefined}
                                                    onClick={e => {
                                                        if (!item.type_form_url && item.type_form_embed_code) {
                                                            e.preventDefault()
                                                            setEmbedForm(item.type_form_embed_code)
                                                        }
                                                    }}
                                                >
                                                    {item.type_form_url
                                                        ? 'Open'
                                                        : item.type_form_embed_code
                                                            ? 'Submit Form'
                                                            : 'Unavailable'}
                                                </Button>
                                            )}
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    </Box>
                )}

                {embedForm && (
                    <Grid container spacing={6}>
                        <Grid item xs={12}>
                            <Button variant="outlined" onClick={() => setEmbedForm(null)} sx={{ mb: 2 }}>
                                ← Back
                            </Button>
                        </Grid>

                        <Grid item xs={12} >
                            <Card
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    p: 2,
                                    boxShadow: 3,
                                }}
                            >

                                <Box
                                    sx={{
                                        textAlign: 'center',
                                        width: '100%',
                                        height: '100%',
                                        '& > div': {
                                            width: '100%',
                                            minHeight: '600px',
                                            height: '100%',
                                        },
                                        '& iframe': {
                                            width: '100%',
                                            minHeight: '600px',
                                            border: 'none',
                                        },
                                    }}
                                    id="embed-container"
                                    dangerouslySetInnerHTML={{ __html: embedForm }}
                                />


                            </Card>
                        </Grid>
                    </Grid>
                )}
            </Box >
        </>
    )
}

export default index
