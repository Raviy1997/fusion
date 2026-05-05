import React, { useState, forwardRef, useEffect, useRef, useMemo } from 'react'
import { Box, Button, Card, Checkbox, Grid, FormControlLabel, FormGroup,CircularProgress, MenuItem, Typography, Chip } from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import "react-datepicker/dist/react-datepicker.css";
import { DateRangePicker } from 'rsuite'
import { useSalesReports } from 'src/hooks/reports/sales/useSales'
import { useSpinner } from 'src/context/SpinnerContext'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { id } from 'date-fns/locale'
import { format, startOfMonth, startOfWeek, endOfMonth, endOfWeek, subDays, addMonths } from 'date-fns'
import { useRouter } from 'next/router'
import { saveAs } from 'file-saver'
const ExcelJS = require('exceljs');


const trainingReport = () => {

    const reports = useSalesReports()
    const [pageLoading, setPageLoading] = useState(false)
    // const { setLoading } = useSpinner()
    const router = useRouter()
    const containerRef = useRef(null)
    const prevIdsRef = useRef([]);
    const didMountRef = useRef(false);


    useEffect(() => {
        reports.fetchTrainingReportsInformation()
    }, [])

    useEffect(() => {
        setPageLoading(reports.loading)
        // setLoading(reports.loading)
    }, [reports.loading])



    const locationGroupsData = reports?.filteredTrainingInfo?.location_groups || [];
    const filteredSalesPersonData = reports?.salesPersonByDist?.sales_persons || [];
    const salesPersonData = reports?.filteredTrainingInfo?.sales_persons || [];
    const coursesData = reports?.filteredTrainingInfo?.courses || [];
    const courseCategoriesData = reports?.filteredTrainingInfo?.course_categories || [];
    const filteredCourseCategoriesData = reports?.coursesByCatId?.courses || [];


    const defaultOption = {
        lg_id: "0",
        lg_name: "All distributors, select one from the list",
        isDefault: true,
    };

    const defaultSalesPersonOption = {
        id: "0",
        name: "All Salespersons, or select one from the list...",
        isDefault: true,
    };

    const defaultCourseOption = {
        course_id: "0",
        course_name: "All Courses, or select one from the list...",
        isDefault: true,
    }

    const defaultCourseCategoriesOption = {
        id: "0",
        name: "All Course Categories, or select one from the list...",
        isDefault: true,
    }



    const updatedLocationGroupsData = [defaultOption, ...locationGroupsData];
    const updatedCourseCategoriesData = [defaultCourseCategoriesOption, ...courseCategoriesData];
    const updatedCoursesData = [defaultCourseOption, ...coursesData]
    const isSalesRep = reports?.reportsInfo?.my_role === 'Sales Rep';
    const selectedLgId = reports?.reportsInfo?.selected_lg_id
    const selectedSalesPersonId = reports?.reportsInfo?.selected_sales_person

    const selectedLocation = updatedLocationGroupsData.find(
        loc => String(loc?.lg_id) === String(selectedLgId)
    );



    const {
        control,
        handleSubmit,
        setValue,
        register,
        formState: { errors },
        watch
    } = useForm({
        // resolver: yupResolver(schema),
        defaultValues: {
            distributors:
                isSalesRep && selectedLocation
                    ? [selectedLocation]
                    : [defaultOption],
            salesPerson: [],
            courseCategories: [defaultCourseCategoriesOption],
            courses: [defaultCourseOption],
        }
    })

    useEffect(() => {
        if (isSalesRep && selectedLocation) {
            setValue('distributors', [selectedLocation]);
        }
    }, [locationGroupsData, selectedLgId]);

    const [dynamicSalesPersonOptions, setDynamicSalesPersonOptions] = useState([]);
    const [hasFetchedFilteredData, setHasFetchedFilteredData] = useState(false);
    const [dynamicCoursesOptions, setDynamicCoursesOptions] = useState([]);
    const [hasFetchedCourses, setHasFetchedCourses] = useState(false);


    const [startDate, setStartDate] = useState(startOfMonth(new Date()));
    const [endDate, setEndDate] = useState(endOfMonth(new Date()));
    const [startDateRange, setStartDateRange] = useState(startOfMonth(new Date()));
    const [endDateRange, setEndDateRange] = useState(endOfMonth(new Date()));

    const handleOnChange = dates => {
        const [start, end] = dates
        setStartDate(start)
        setEndDate(end)
    }

    const handleOnChangeRange = dates => {
        const [start, end] = dates
        setStartDateRange(start)
        setEndDateRange(end)
    }

    const CustomInput = forwardRef((props, ref) => {
        const startDate = format(props.start, 'MM/dd/yyyy');
        const endDate = props.end !== null ? format(props.end, 'MM/dd/yyyy') : '';

        const value = `${startDate} ${endDate}`.trim();

        return (
            <CustomTextField
                inputRef={ref}
                label={props.label || ''}
                {...props}
                value={value}
            />
        );
    });



    const onSubmit = async (data) => {
        let users = []
        let courses = []
        let isAllSalesPersons = true
        let isAllCourses = true

        const isAllSalesPersonSelected = data.salesPerson.some(sp => sp.id === "0")
        const isAllCoursesSelected = data.courses.some(f => f.course_id === "0")


        if (isAllSalesPersonSelected) {
            users = dynamicSalesPersonOptions
                .filter(sp => sp.id && sp.id !== "0")
                .map(sp => ({
                    id: String(sp.id),
                    name: sp.name
                }));
            isAllSalesPersons = true;
        } else {
            users = data.salesPerson
                .filter(sp => sp.id && sp.id !== "0")
                .map(sp => ({
                    id: String(sp.id),
                    name: sp.name
                }));
            isAllSalesPersons = false;
        }

        if (isAllCoursesSelected) {
            courses = dynamicCoursesOptions
                .filter(c => c.course_id && c.course_id !== "0")
                .map(c => ({
                    course_id: String(c.course_id),
                    course_name: c.course_name
                }));
            isAllCourses = true;
        } else {
            courses = data.courses
                .filter(c => c.course_id && c.course_id !== "0")
                .map(c => ({
                    course_id: String(c.course_id),
                    course_name: c.name || c.course_name
                }));
            isAllCourses = false;
        }



        const res = await reports.fetchFilteredTrainingReportInfo({
            courses,
            users,
            isAllCourses,
            isAllSalesPersons,
        })

        if (res?.messageCode === 200 && res?.messageType === "success") {
            createPivotExcel(res?.data)
        }

    }

    const createPivotExcel = async (data) => {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Course Status');

        const users = [...new Set(data?.courses_status.map(d => d.user_name))];
        const courses = [...new Set(data?.courses_status.map(d => d.course_name))];

        const headerRow = worksheet.addRow(['User Name', ...courses]);
        const headerFontSize = 12;
        const tiltAngle = 45;

        headerRow.eachCell((cell, colNumber) => {
            cell.font = { bold: true, color: { argb: 'FF000000' }, size: headerFontSize };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF6F3F3' } };
            cell.alignment = {
                vertical: 'center',
                horizontal: 'center',
                textRotation: colNumber === 1 ? 0 : tiltAngle
            };
            cell.border = {
                top: { style: 'thin', color: { argb: 'FFFFFFFF' } },
                left: { style: 'thin', color: { argb: 'FFFFFFFF' } },
                bottom: { style: 'thin', color: { argb: 'FFFFFFFF' } },
                right: { style: 'thin', color: { argb: 'FFFFFFFF' } },
            };
        });

        const maxLength = Math.max(...courses.map(c => (c || '').length), 10);
        const scalingFactor = 1.6;
        headerRow.height = Math.max(90, Math.ceil(maxLength * headerFontSize * scalingFactor / 3));

        const spacer = worksheet.addRow([]);
        spacer.height = 6

        const getStatusStyle = (status) => {
            switch ((status || '').toLowerCase()) {
                case 'completed': return { bgColor: 'FF4CBB17', text: '✓', fontColor: 'FFFFFFFF' };
                case 'in progress': return { bgColor: 'FFFFCA2C', text: '⏳', fontColor: 'FF000000' };
                case 'not passed': return { bgColor: 'FFFF1835', text: '', fontColor: 'FF000000' };
                case 'not enrolled': return { bgColor: 'FFF6F3F3', text: '', fontColor: 'FF000000' };
                // case 'incompleted': return { bgColor: 'FF598EFF', text: 'ENR', fontColor: 'FF000000' };
                default: return { bgColor: 'FF598EFF', text: '', fontColor: 'FF000000' };
            }
        };

        users.forEach(user => {
            const rowData = [user];
            courses.forEach(course => {
                const courseStatus = data?.courses_status.find(d => d.user_name === user && d.course_name === course);
                rowData.push(courseStatus ? courseStatus.status : 'incompleted');
            });

            const row = worksheet.addRow(rowData);

            row.eachCell((cell, colNumber) => {
                if (colNumber === 1) return;
                const status = cell.value;
                const { bgColor, text, fontColor } = getStatusStyle(status);

                cell.value = text;
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgColor } };
                cell.alignment = { vertical: 'middle', horizontal: 'center' };
                cell.font = { size: 14, bold: true, color: { argb: fontColor } };
                cell.border = {
                    top: { style: 'thin', color: { argb: 'FFFFFFFF' } },
                    left: { style: 'thin', color: { argb: 'FFFFFFFF' } },
                    bottom: { style: 'thin', color: { argb: 'FFFFFFFF' } },
                    right: { style: 'thin', color: { argb: 'FFFFFFFF' } }
                };
            });
        });

        worksheet.columns.forEach((col, index) => {
            col.width = index === 0 ? 30 : 6;
        });

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(blob, 'Course_Status_Pivot_Tilted_Cleared.xlsx');
    };




    const watchedDistributors = useWatch({ control, name: 'distributors' }) || [];
    const watchedSalesPerson = useWatch({ control, name: 'salesPerson' }) || [];

    useEffect(() => {
        if (!didMountRef.current) {
            didMountRef.current = true;
            return;
        }

        const currentIds = watchedDistributors.map(d => d.lg_id).sort();
        const prevIds = prevIdsRef.current;

        const areSame =
            currentIds.length === prevIds.length &&
            currentIds.every((id, idx) => id === prevIds[idx]);

        if (!areSame) {
            prevIdsRef.current = currentIds;

            const isDefaultSelected = currentIds.includes("0");
            const idsToSend = isDefaultSelected ? [] : currentIds;
            reports.fetchSalesPersonByDist(idsToSend).then(() => {
                setHasFetchedFilteredData(true);
            });
        }
    }, [watchedDistributors]);


    const arraysAreEqual = (arr1 = [], arr2 = []) =>
        arr1.length === arr2.length && arr1.every((item, idx) => String(item.id) === String(arr2[idx].id));


    useEffect(() => {
        const isDefaultSelected = watchedDistributors.some(d => d.lg_id === "0");

        const sortedSalesData =
            isDefaultSelected || !hasFetchedFilteredData
                ? [...salesPersonData]
                : [...filteredSalesPersonData];

        const sorted = sortedSalesData.sort((a, b) => a.name.localeCompare(b.name));

        const shouldAddDefault = sorted.length > 0 || isSalesRep;

        const finalOptions = shouldAddDefault
            ? [defaultSalesPersonOption, ...sorted]
            : [];

        setDynamicSalesPersonOptions(prev => {
            const optionsEqual =
                prev.length === finalOptions.length &&
                prev.every((opt, i) => String(opt.id) === String(finalOptions[i].id));
            return optionsEqual ? prev : finalOptions;
        });

        const allSelectedValid = watchedSalesPerson.every(sel =>
            finalOptions.some(opt => String(opt.id) === String(sel.id))
        );

        let intended = [];

        if (allSelectedValid && watchedSalesPerson.length > 0) {
            intended = watchedSalesPerson;
        } else {
            const fallback =
                isSalesRep && selectedSalesPersonId
                    ? finalOptions.find(opt => String(opt.id) === String(selectedSalesPersonId))
                    : finalOptions.find(opt => opt.isDefault);

            if (fallback) {
                intended = [fallback];
            }
        }

        if (!arraysAreEqual(watchedSalesPerson, intended)) {
            setValue('salesPerson', intended, {
                shouldValidate: false,
                shouldDirty: false,
            });
        }
    }, [
        filteredSalesPersonData,
        salesPersonData,
        hasFetchedFilteredData,
        selectedSalesPersonId,
        isSalesRep,
        watchedDistributors.map(d => d.lg_id).join(','),
    ]);

    const watchedCourseCategories = useWatch({ control, name: 'courseCategories' }) || [];
    const watchedCourses = useWatch({ control, name: 'courses' }) || [];

    const prevCourseCatIdsRef = useRef([]);
    const didMountCourseCatRef = useRef(false);

    useEffect(() => {
        if (!didMountCourseCatRef.current) {
            didMountCourseCatRef.current = true;
            return;
        }

        const currentIds = watchedCourseCategories.map(c => c.id).sort();
        const prevIds = prevCourseCatIdsRef.current;
        const areSame =
            currentIds.length === prevIds.length &&
            currentIds.every((id, idx) => id === prevIds[idx]);
        if (!areSame) {
            prevCourseCatIdsRef.current = currentIds;

            const isDefaultSelected = currentIds.includes("0");
            const idsToSend = isDefaultSelected
                ? courseCategoriesData.map(cat => cat.id)
                : currentIds;

            reports.fetchCoursesByCatId(idsToSend).then(() => {
                setHasFetchedCourses(true);
            });
        }
    }, [watchedCourseCategories]);



    useEffect(() => {
        const isDefaultSelected = watchedCourseCategories.some(c => c.id === "0");

        const sortedCourses =
            isDefaultSelected || !hasFetchedCourses
                ? [...coursesData]
                : [...filteredCourseCategoriesData];

        const sorted = sortedCourses.sort((a, b) => a.course_name.localeCompare(b.course_name));

        const shouldAddDefault = sorted.length > 0;
        const finalOptions = shouldAddDefault
            ? [defaultCourseOption, ...sorted]
            : [];

        setDynamicCoursesOptions(prev => {
            const optionsEqual =
                prev.length === finalOptions.length &&
                prev.every((opt, i) => String(opt.course_id) === String(finalOptions[i].course_id));
            return optionsEqual ? prev : finalOptions;
        });

        const allSelectedValid = watchedCourses.every(sel =>
            finalOptions.some(opt => String(opt.course_id) === String(sel.course_id))
        );

        let intended = [];

        if (allSelectedValid && watchedCourses.length > 0) {
            intended = watchedCourses;
        } else {
            const fallback = finalOptions.find(opt => opt.isDefault);
            if (fallback) intended = [fallback];
        }

        if (!arraysAreEqual(watchedCourses, intended)) {
            setValue('courses', intended, {
                shouldValidate: false,
                shouldDirty: false,
            });
        }
    }, [
        filteredCourseCategoriesData,
        coursesData,
        hasFetchedCourses,
        watchedCourseCategories.map(c => c.id).join(','),
    ]);


    // const renderCount = useRef(0);
    // useEffect(() => {
    //     renderCount.current += 1;
    //     console.log("Render count:", renderCount.current);
    // });


    const getContainer = () => containerRef.current

    return (
        <div>
            <Head>
                <title>{`Training Summary - Fusion Orthopedics`}</title>

                <meta
                    name="report"
                    content={`Training Summary - Fusion Orthopedics`}
                />
            </Head>
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    Training Summary<small>Generate summary below</small>
                </Typography>
            </Box>


            <Grid className="reports-block custom-wrrpr" container spacing={1}  sx={{ position: 'relative' }}>
                {pageLoading && (
  <Box className="ModuleloaderV2">
    <CircularProgress />
  </Box>
)}
                <Grid item xs={12} sm={8} md={8} lg={6} sx={{ margin: '0 auto' }}>
                    <Card sx={{ padding: 5 }}>
                        <form onSubmit={handleSubmit(onSubmit)}>

                            <Box display="flex" flexDirection="column" >
                                <Controller
                                    name="distributors"
                                    control={control}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue = []) => {
                                            const justSelected = newValue.at(-1);

                                            if (newValue.length === 0) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            if (justSelected?.isDefault) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            const filtered = newValue.filter(opt => !opt?.isDefault);
                                            field.onChange(filtered);
                                        };

                                        const value =
                                            field.value?.length > 0
                                                ? field.value
                                                : isSalesRep && selectedLocation
                                                    ? [selectedLocation]
                                                    : [defaultOption];

                                        const sortedOptions = useMemo(() => {
                                            const defaultOption = updatedLocationGroupsData.find(opt => opt.isDefault);
                                            const others = updatedLocationGroupsData
                                                .filter(opt => !opt.isDefault)
                                                .sort((a, b) => a.lg_name.localeCompare(b.lg_name));

                                            return defaultOption ? [defaultOption, ...others] : others;
                                        }, [updatedLocationGroupsData]);

                                        return (
                                            <>
                                                <CustomAutocomplete
                                                    multiple
                                                    options={sortedOptions}
                                                    filterSelectedOptions={false}
                                                    sx={{ width: '100%', mb: 6 }}
                                                    disabled={isSalesRep}
                                                    getOptionLabel={(option) => option?.lg_name || option.label || ''}
                                                    value={value}
                                                    onChange={handleChange}
                                                    isOptionEqualToValue={(option, value) => option.lg_id === value.lg_id}
                                                    disableClearable
                                                    openOnFocus={!isSalesRep}
                                                    readOnly={isSalesRep}
                                                    onOpen={(event) => {
                                                        if (isSalesRep) event.preventDefault();
                                                    }}
                                                    renderInput={(params) => (
                                                        <CustomTextField
                                                            {...params}
                                                            label="Distributors"
                                                            error={!!errors.distributors}
                                                            helperText={errors.distributors?.message}
                                                            InputProps={{
                                                                ...params.InputProps,
                                                                readOnly: isSalesRep,
                                                                style: {
                                                                    backgroundColor: isSalesRep ? '#f5f5f5' : 'inherit',
                                                                    pointerEvents: isSalesRep ? 'none' : 'auto'
                                                                }
                                                            }}
                                                        />
                                                    )}
                                                    renderTags={(value, getTagProps) =>
                                                        value.map((option, index) => {
                                                            const isDefault = option?.isDefault;

                                                            return (
                                                                <Chip
                                                                    label={option.lg_name}
                                                                    {...getTagProps({ index })}
                                                                    onDelete={isDefault || isSalesRep ? undefined : getTagProps({ index }).onDelete}
                                                                    sx={{
                                                                        backgroundColor: '#fdb615',
                                                                        color: 'white',
                                                                        fontWeight: 'bold',
                                                                        '& .MuiChip-deleteIcon': {
                                                                            display: isDefault || isSalesRep ? 'none' : 'inline'
                                                                        }
                                                                    }}
                                                                />
                                                            );
                                                        })
                                                    }
                                                />
                                            </>
                                        );
                                    }}
                                />

                                <Controller
                                    name="salesPerson"
                                    control={control}
                                    render={({ field }) => {
                                        const value = field.value || [];

                                        const [inputValue, setInputValue] = React.useState('');

                                        const handleChange = (_, newValue = []) => {
                                            const defaultOption = dynamicSalesPersonOptions.find(opt => opt.isDefault);

                                            if (newValue.length === 0) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            const justSelected = newValue.at(-1);
                                            if (justSelected?.isDefault) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            const filtered = newValue.filter(opt => !opt?.isDefault);
                                            field.onChange(filtered);
                                        };

                                        const sortedOptions = useMemo(() => {
                                            const defaultOption = dynamicSalesPersonOptions.find(opt => opt.isDefault);
                                            const others = dynamicSalesPersonOptions
                                                .filter(opt => !opt.isDefault)
                                                .sort((a, b) => a.name.localeCompare(b.name));

                                            return defaultOption ? [defaultOption, ...others] : others;
                                        }, [dynamicSalesPersonOptions]);

                                        return (
                                            <>
                                                <CustomAutocomplete
                                                    multiple
                                                    disabled={isSalesRep}
                                                    options={sortedOptions}
                                                    filterSelectedOptions={false}
                                                    value={value}
                                                    onChange={handleChange}
                                                    inputValue={inputValue}
                                                    onInputChange={(event, newInput, reason) => {
                                                        setInputValue(newInput);
                                                    }}
                                                    sx={{ width: '100%', mb: 6 }}
                                                    getOptionLabel={(option) => option?.name || option.label || ''}
                                                    filterOptions={(options, state) => {
                                                        const search = (state.inputValue || '').trim().toLowerCase();
                                                        if (!search) return options;
                                                        return options.filter(opt =>
                                                            (opt?.name || '').toLowerCase().includes(search) ||
                                                            (opt?.type || '').toLowerCase().includes(search)
                                                        );
                                                    }}
                                                    isOptionEqualToValue={(option, value) =>
                                                        parseInt(option?.id || -1) === parseInt(value?.id || -2)
                                                    }
                                                    noOptionsText={
                                                        sortedOptions.length === 0 ? "No results found" : "Loading..."
                                                    }
                                                    renderInput={(params) => (
                                                        <CustomTextField
                                                            {...params}
                                                            label="Salesperson"
                                                            error={!!errors.salesPerson}
                                                            helperText={errors.salesPerson?.message}
                                                            InputProps={{
                                                                ...params.InputProps,
                                                                readOnly: isSalesRep,
                                                                style: {
                                                                    backgroundColor: isSalesRep ? '#f5f5f5' : 'inherit',
                                                                    pointerEvents: isSalesRep ? 'none' : 'auto'
                                                                }
                                                            }}
                                                        />
                                                    )}
                                                    renderTags={(value, getTagProps) =>
                                                        value.map((option, index) => {
                                                            const isDefault = option?.isDefault;
                                                            return (
                                                                <Chip
                                                                    label={option.name.charAt(0).toUpperCase() + option.name.slice(1)}
                                                                    {...getTagProps({ index })}
                                                                    onDelete={isDefault || isSalesRep ? undefined : getTagProps({ index }).onDelete}
                                                                    sx={{
                                                                        backgroundColor: '#fdb615',
                                                                        color: 'white',
                                                                        fontWeight: 'bold',
                                                                        '& .MuiChip-deleteIcon': {
                                                                            display: isDefault || isSalesRep ? 'none' : 'inline',
                                                                        },
                                                                    }}
                                                                />
                                                            );
                                                        })
                                                    }
                                                />
                                            </>
                                        );
                                    }}
                                />

                                <Controller
                                    name="courseCategories"
                                    control={control}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue = []) => {
                                            const justSelected = newValue.at(-1);

                                            if (newValue.length === 0) {
                                                field.onChange([defaultCourseCategoriesOption]);
                                                return;
                                            }

                                            if (justSelected?.isDefault) {
                                                field.onChange([defaultCourseCategoriesOption]);
                                                return;
                                            }

                                            const filtered = newValue.filter(opt => !opt?.isDefault);
                                            field.onChange(filtered);
                                        };

                                        const value = field.value

                                        const sortedOptions = useMemo(() => {
                                            const defaultOption = updatedCourseCategoriesData.find(opt => opt.isDefault);
                                            const others = updatedCourseCategoriesData
                                                .filter(opt => !opt.isDefault)
                                                .sort((a, b) => a.name.localeCompare(b.name));

                                            return defaultOption ? [defaultOption, ...others] : others;
                                        }, [updatedCourseCategoriesData]);

                                        return (
                                            <>
                                                <CustomAutocomplete
                                                    multiple
                                                    options={sortedOptions}
                                                    filterSelectedOptions={false}
                                                    sx={{ width: '100%', mb: 6 }}
                                                    getOptionLabel={(option) => option?.name || option.label || ''}
                                                    value={value}
                                                    onChange={handleChange}
                                                    isOptionEqualToValue={(option, value) => option.id === value.id}
                                                    disableClearable
                                                    onOpen={(event) => {
                                                        if (isSalesRep) event.preventDefault();
                                                    }}
                                                    renderInput={(params) => (
                                                        <CustomTextField
                                                            {...params}
                                                            label="Course Categories"
                                                            error={!!errors.courseCategories}
                                                            helperText={errors.courseCategories?.message}
                                                            InputProps={{
                                                                ...params.InputProps,
                                                            }}
                                                        />
                                                    )}
                                                    renderTags={(value, getTagProps) =>
                                                        value.map((option, index) => {
                                                            const isDefault = option?.isDefault;

                                                            return (
                                                                <Chip
                                                                    label={option.name}
                                                                    {...getTagProps({ index })}
                                                                    onDelete={isDefault || isSalesRep ? undefined : getTagProps({ index }).onDelete}
                                                                    sx={{
                                                                        backgroundColor: '#fdb615',
                                                                        color: 'white',
                                                                        fontWeight: 'bold',
                                                                        '& .MuiChip-deleteIcon': {
                                                                            display: isDefault || isSalesRep ? 'none' : 'inline'
                                                                        }
                                                                    }}
                                                                />
                                                            );
                                                        })
                                                    }
                                                />
                                            </>
                                        );
                                    }}
                                />


                                <Controller
                                    name="courses"
                                    control={control}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue = []) => {
                                            const justSelected = newValue.at(-1);

                                            if (newValue.length === 0) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            if (justSelected?.isDefault) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            const filtered = newValue.filter(opt => !opt?.isDefault);
                                            field.onChange(filtered);
                                        };

                                        const value = field.value

                                        const sortedOptions = useMemo(() => {
                                            const defaultOption = dynamicCoursesOptions.find(opt => opt.isDefault);
                                            const others = dynamicCoursesOptions
                                                .filter(opt => !opt.isDefault)
                                                .sort((a, b) => a.course_name.localeCompare(b.course_name));

                                            return defaultOption ? [defaultOption, ...others] : others;
                                        }, [dynamicCoursesOptions]);

                                        return (
                                            <>
                                                <CustomAutocomplete
                                                    multiple
                                                    options={sortedOptions}
                                                    filterSelectedOptions={false}
                                                    sx={{ width: '100%', mb: 6 }}
                                                    getOptionLabel={(option) => option?.course_name || option.label || ''}
                                                    value={value}
                                                    onChange={handleChange}
                                                    isOptionEqualToValue={(option, value) => option.course_id === value.course_id}
                                                    disableClearable
                                                    onOpen={(event) => {
                                                        if (isSalesRep) event.preventDefault();
                                                    }}
                                                    renderInput={(params) => (
                                                        <CustomTextField
                                                            {...params}
                                                            label="Courses"
                                                            error={!!errors.courses}
                                                            helperText={errors.courses?.message}
                                                            InputProps={{
                                                                ...params.InputProps,
                                                            }}
                                                        />
                                                    )}
                                                    renderTags={(value, getTagProps) =>
                                                        value.map((option, index) => {
                                                            const isDefault = option?.isDefault;

                                                            return (
                                                                <Chip
                                                                    label={option.course_name}
                                                                    {...getTagProps({ index })}
                                                                    onDelete={isDefault || isSalesRep ? undefined : getTagProps({ index }).onDelete}
                                                                    sx={{
                                                                        backgroundColor: '#fdb615',
                                                                        color: 'white',
                                                                        fontWeight: 'bold',
                                                                        '& .MuiChip-deleteIcon': {
                                                                            display: isDefault || isSalesRep ? 'none' : 'inline'
                                                                        }
                                                                    }}
                                                                />
                                                            );
                                                        })
                                                    }
                                                />
                                            </>
                                        );
                                    }}
                                />
                                <Button variant="contained" color="primary" type="submit" sx={{ mt: 3 }}>Run Report</Button>
                            </Box>
                        </form>
                    </Card>
                </Grid>
            </Grid>

        </div >
    )
}

export default trainingReport
