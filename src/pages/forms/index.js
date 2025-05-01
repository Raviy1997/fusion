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
import { forms } from 'src/hooks/settings/forms';
import Head from 'next/head';


const index = () => {

    const formsData = forms()
    const { setLoading } = useSpinner()
    const [selectedCategory, setSelectedCategory] = useState(null)


    useEffect(() => {
        formsData.fetchForms()
    }, [])


    useEffect(() => {
        setLoading(formsData.loading);
    }, [formsData.loading, setLoading]);

    const formsArray = formsData?.forms?.data?.typeformList || []

    const uniqueCategories = useMemo(() => {
        const map = new Map()
        formsArray.forEach(f => {
            if (f.form_category_name && !map.has(f.form_category_name)) {
                map.set(f.form_category_name, f)
            }
        })
        return Array.from(map.values())
    }, [formsArray])

    const selectedForms = useMemo(() => {
        if (!selectedCategory) return []
        return formsArray.filter(f => f.form_category_name === selectedCategory)
    }, [formsArray, selectedCategory])

    const isCategoryView = selectedCategory === null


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
            <div>
                <Grid container spacing={6}>
                    {!isCategoryView && (
                        <Grid item xs={12}>
                            <Button variant="outlined" onClick={() => setSelectedCategory(null)}>
                                ← Back
                            </Button>
                        </Grid>
                    )}

                    {(isCategoryView ? uniqueCategories : selectedForms).map((item, idx) => (
                        <Grid item xs={6} sm={4} md={3} key={idx}>
                            <Card sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2, boxShadow: 3 }}>
                                <IconButton sx={{ color: '#f7a847', fontSize: 50 }}>
                                    <Icon icon={isCategoryView ? 'mdi:folder-outline' : 'mdi:file-outline'} />
                                </IconButton>

                                <CardContent sx={{ textAlign: 'center', width: '100%' }}>
                                    <Typography variant="div" sx={{ fontSize: 15, textTransform: 'capitalize' }}>
                                        {isCategoryView
                                            ? item.form_category_name
                                            : item.type_form_name
                                        }
                                    </Typography>

                                    <Divider sx={{ my: 7, width: '90%', mx: 'auto' }} />

                                    {isCategoryView ? (
                                        <Button
                                            variant="contained"
                                            sx={{ backgroundColor: '#f7a847' }}
                                            onClick={() => setSelectedCategory(item.form_category_name)}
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
                                                if (!item.type_form_url) {
                                                    e.preventDefault()
                                                    console.log('Would open embed:', item.type_form_embed_code)
                                                }
                                            }}
                                        >
                                            {item.type_form_url ? 'Open' : 'Embed'}
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>


                        </Grid>
                    ))}
                </Grid>
            </div>
        </>
    )
}

export default index
