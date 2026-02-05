import { useEffect, useState, useMemo } from 'react'
import {
    Box,
    Card,
    Typography,
    Select,
    MenuItem,
    FormControl,
    Button,
    useTheme,
    useMediaQuery
} from '@mui/material'
import dynamic from 'next/dynamic'

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false })

const mockData = {
    "product_usage_by_doctor": [
        {
            "id": "DOC001",
            "name": "Dr. Jacob Smith",
            "region": "Great Lakes",
            "products": {
                "Fusion Biologics": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 39431, "ytd": 8200, "90d": 2100, "30d": 450, "15d": 120 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 }
            }
        },
        {
            "id": "DOC002",
            "name": "Dr. Andrew King",
            "region": "Southeast",
            "products": {
                "Fusion Biologics": { "all_time": 17592, "ytd": 14074, "90d": 7037, "30d": 2639, "15d": 1231 },
                "PolyLock": { "all_time": 41418, "ytd": 33134, "90d": 16567, "30d": 6213, "15d": 2899 },
                "FuzeFix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 }
            }
        },
        {
            "id": "DOC003",
            "name": "Dr. Joshua Nelson",
            "region": "Midwest",
            "products": {
                "Fusion Biologics": { "all_time": 3753, "ytd": 3002, "90d": 1501, "30d": 563, "15d": 263 },
                "PolyLock": { "all_time": 12420, "ytd": 9936, "90d": 4968, "30d": 1863, "15d": 869 },
                "FuzeFix": { "all_time": 10197, "ytd": 8158, "90d": 4079, "30d": 1530, "15d": 714 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 16094, "ytd": 12875, "90d": 6438, "30d": 2414, "15d": 1127 }
            }
        },
        {
            "id": "DOC004",
            "name": "Dr. Brandon Jackson",
            "region": "South Central",
            "products": {
                "Fusion Biologics": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 3121, "ytd": 2497, "90d": 1248, "30d": 468, "15d": 218 },
                "Metalogix": { "all_time": 9132, "ytd": 7306, "90d": 3653, "30d": 1370, "15d": 639 },
                "TopLock": { "all_time": 10604, "ytd": 8483, "90d": 4242, "30d": 1591, "15d": 742 }
            }
        },
        {
            "id": "DOC005",
            "name": "Dr. Jose Baker",
            "region": "Great Lakes",
            "products": {
                "Fusion Biologics": { "all_time": 17751, "ytd": 14201, "90d": 7100, "30d": 2663, "15d": 1243 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 16699, "ytd": 13359, "90d": 6680, "30d": 2505, "15d": 1169 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 }
            }
        },
        {
            "id": "DOC006",
            "name": "Dr. Tyler Murphy",
            "region": "Great Lakes",
            "products": {
                "Fusion Biologics": { "all_time": 10109, "ytd": 2500, "90d": 800, "30d": 200, "15d": 50 },
                "PolyLock": { "all_time": 749, "ytd": 200, "90d": 50, "30d": 10, "15d": 0 },
                "FuzeFix": { "all_time": 15098, "ytd": 3200, "90d": 900, "30d": 250, "15d": 80 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 48754, "ytd": 9500, "90d": 2800, "30d": 650, "15d": 180 }
            }
        },
        {
            "id": "DOC007",
            "name": "Dr. Carl Cooper",
            "region": "North Central",
            "products": {
                "Fusion Biologics": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "PolyLock": { "all_time": 12600, "ytd": 10080, "90d": 5040, "30d": 1890, "15d": 882 },
                "FuzeFix": { "all_time": 34856, "ytd": 27885, "90d": 13942, "30d": 5228, "15d": 2440 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 18088, "ytd": 14470, "90d": 7235, "30d": 2713, "15d": 1266 }
            }
        },
        {
            "id": "DOC008",
            "name": "Dr. Edward Ramirez",
            "region": "North Central",
            "products": {
                "Fusion Biologics": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 14206, "ytd": 11365, "90d": 5682, "30d": 2131, "15d": 994 },
                "Metalogix": { "all_time": 23874, "ytd": 19099, "90d": 9550, "30d": 3581, "15d": 1671 },
                "TopLock": { "all_time": 27055, "ytd": 21644, "90d": 10822, "30d": 4058, "15d": 1894 }
            }
        },
        {
            "id": "DOC009",
            "name": "Dr. Larry Miller",
            "region": "Northwest",
            "products": {
                "Fusion Biologics": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 48815, "ytd": 12000, "90d": 3500, "30d": 900, "15d": 300 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 21818, "ytd": 5200, "90d": 1500, "30d": 400, "15d": 120 }
            }
        },
        {
            "id": "DOC010",
            "name": "Dr. Jerry Young",
            "region": "Great Lakes",
            "products": {
                "Fusion Biologics": { "all_time": 13663, "ytd": 10930, "90d": 5465, "30d": 2049, "15d": 956 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 41445, "ytd": 33156, "90d": 16578, "30d": 6217, "15d": 2901 },
                "Metalogix": { "all_time": 5414, "ytd": 4331, "90d": 2166, "30d": 812, "15d": 379 },
                "TopLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 }
            }
        },
        {
            "id": "DOC011",
            "name": "Dr. Sarah Chen",
            "region": "Northwest",
            "products": {
                "Fusion Biologics": { "all_time": 8500, "ytd": 8500, "90d": 8500, "30d": 4200, "15d": 2100 },
                "PolyLock": { "all_time": 12000, "ytd": 12000, "90d": 12000, "30d": 6000, "15d": 3000 },
                "FuzeFix": { "all_time": 15000, "ytd": 15000, "90d": 15000, "30d": 7500, "15d": 3750 },
                "Metalogix": { "all_time": 9000, "ytd": 9000, "90d": 9000, "30d": 4500, "15d": 2250 },
                "TopLock": { "all_time": 6500, "ytd": 6500, "90d": 6500, "30d": 3250, "15d": 1625 }
            }
        },
        {
            "id": "DOC012",
            "name": "Dr. Michael Ross",
            "region": "Southeast",
            "products": {
                "Fusion Biologics": { "all_time": 5200, "ytd": 5200, "90d": 5200, "30d": 5200, "15d": 4800 },
                "PolyLock": { "all_time": 7800, "ytd": 7800, "90d": 7800, "30d": 7800, "15d": 7200 },
                "FuzeFix": { "all_time": 11500, "ytd": 11500, "90d": 11500, "30d": 11500, "15d": 10800 },
                "Metalogix": { "all_time": 4300, "ytd": 4300, "90d": 4300, "30d": 4300, "15d": 4000 },
                "TopLock": { "all_time": 8900, "ytd": 8900, "90d": 8900, "30d": 8900, "15d": 8200 }
            }
        },
        {
            "id": "DOC013",
            "name": "Dr. Emily Watson",
            "region": "Rocky Mountain",
            "products": {
                "Fusion Biologics": { "all_time": 3200, "ytd": 3200, "90d": 3200, "30d": 3200, "15d": 3200 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 18500, "ytd": 18500, "90d": 18500, "30d": 12000, "15d": 8500 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 22000, "ytd": 22000, "90d": 22000, "30d": 14000, "15d": 9800 }
            }
        },
        {
            "id": "DOC014",
            "name": "Dr. James Liu",
            "region": "Midwest",
            "products": {
                "Fusion Biologics": { "all_time": 2100, "ytd": 2100, "90d": 2100, "30d": 2100, "15d": 2100 },
                "PolyLock": { "all_time": 28000, "ytd": 28000, "90d": 28000, "30d": 15000, "15d": 9500 },
                "FuzeFix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "Metalogix": { "all_time": 19500, "ytd": 19500, "90d": 19500, "30d": 10500, "15d": 6800 },
                "TopLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 }
            }
        },
        {
            "id": "DOC015",
            "name": "Dr. Amanda Foster",
            "region": "South Central",
            "products": {
                "Fusion Biologics": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "PolyLock": { "all_time": 4500, "ytd": 4500, "90d": 4500, "30d": 4500, "15d": 4500 },
                "FuzeFix": { "all_time": 31000, "ytd": 31000, "90d": 31000, "30d": 18000, "15d": 12000 },
                "Metalogix": { "all_time": 8200, "ytd": 8200, "90d": 8200, "30d": 8200, "15d": 8200 },
                "TopLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 }
            }
        }
    ],
    "product_usage_by_rep": [
        {
            "id": "REP001",
            "name": "Jacob Adams",
            "region": "Northwest",
            "products": {
                "Fusion Biologics": { "all_time": 481, "ytd": 385, "90d": 192, "30d": 72, "15d": 34 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 6465, "ytd": 5172, "90d": 2586, "30d": 970, "15d": 453 },
                "Metalogix": { "all_time": 5804, "ytd": 4643, "90d": 2322, "30d": 871, "15d": 406 },
                "TopLock": { "all_time": 9443, "ytd": 7554, "90d": 3777, "30d": 1416, "15d": 661 }
            }
        },
        {
            "id": "REP002",
            "name": "Walter Garcia",
            "region": "North Central",
            "products": {
                "Fusion Biologics": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "PolyLock": { "all_time": 23081, "ytd": 5500, "90d": 1200, "30d": 300, "15d": 80 },
                "FuzeFix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 }
            }
        },
        {
            "id": "REP003",
            "name": "Peter Hernandez",
            "region": "North Central",
            "products": {
                "Fusion Biologics": { "all_time": 5591, "ytd": 4473, "90d": 2236, "30d": 839, "15d": 391 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 15886, "ytd": 12709, "90d": 6354, "30d": 2383, "15d": 1112 },
                "Metalogix": { "all_time": 7501, "ytd": 6001, "90d": 3000, "30d": 1125, "15d": 525 },
                "TopLock": { "all_time": 5143, "ytd": 4114, "90d": 2057, "30d": 771, "15d": 360 }
            }
        },
        {
            "id": "REP004",
            "name": "Daniel Edwards",
            "region": "Midwest",
            "products": {
                "Fusion Biologics": { "all_time": 11893, "ytd": 9514, "90d": 4757, "30d": 1784, "15d": 833 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 149, "ytd": 119, "90d": 60, "30d": 22, "15d": 10 },
                "Metalogix": { "all_time": 11261, "ytd": 9009, "90d": 4504, "30d": 1689, "15d": 788 },
                "TopLock": { "all_time": 12575, "ytd": 10060, "90d": 5030, "30d": 1886, "15d": 880 }
            }
        },
        {
            "id": "REP005",
            "name": "Joshua White",
            "region": "Northwest",
            "products": {
                "Fusion Biologics": { "all_time": 3936, "ytd": 3149, "90d": 1574, "30d": 590, "15d": 276 },
                "PolyLock": { "all_time": 1724, "ytd": 1379, "90d": 690, "30d": 259, "15d": 121 },
                "FuzeFix": { "all_time": 9833, "ytd": 7866, "90d": 3933, "30d": 1475, "15d": 688 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 15732, "ytd": 12586, "90d": 6293, "30d": 2360, "15d": 1101 }
            }
        },
        {
            "id": "REP006",
            "name": "Andrew Hill",
            "region": "Southeast",
            "products": {
                "Fusion Biologics": { "all_time": 9606, "ytd": 7685, "90d": 3842, "30d": 1441, "15d": 672 },
                "PolyLock": { "all_time": 2842, "ytd": 2274, "90d": 1137, "30d": 426, "15d": 199 },
                "FuzeFix": { "all_time": 4094, "ytd": 3275, "90d": 1638, "30d": 614, "15d": 287 },
                "Metalogix": { "all_time": 5929, "ytd": 4743, "90d": 2372, "30d": 889, "15d": 415 },
                "TopLock": { "all_time": 8494, "ytd": 6795, "90d": 3398, "30d": 1274, "15d": 595 }
            }
        },
        {
            "id": "REP007",
            "name": "Ryan Parker",
            "region": "Rocky Mountain",
            "products": {
                "Fusion Biologics": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 34479, "ytd": 27583, "90d": 13792, "30d": 5172, "15d": 2414 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 15190, "ytd": 12152, "90d": 6076, "30d": 2279, "15d": 1063 }
            }
        },
        {
            "id": "REP008",
            "name": "Larry Hall",
            "region": "South Central",
            "products": {
                "Fusion Biologics": { "all_time": 42048, "ytd": 10000, "90d": 2500, "30d": 600, "15d": 150 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 }
            }
        },
        {
            "id": "REP009",
            "name": "Carl Diaz",
            "region": "North Central",
            "products": {
                "Fusion Biologics": { "all_time": 7246, "ytd": 5797, "90d": 2898, "30d": 1087, "15d": 507 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 5025, "ytd": 4020, "90d": 2010, "30d": 754, "15d": 352 },
                "Metalogix": { "all_time": 1199, "ytd": 959, "90d": 480, "30d": 180, "15d": 84 },
                "TopLock": { "all_time": 2963, "ytd": 2370, "90d": 1185, "30d": 444, "15d": 207 }
            }
        },
        {
            "id": "REP010",
            "name": "Roger Anderson",
            "region": "Midwest",
            "products": {
                "Fusion Biologics": { "all_time": 4354, "ytd": 3483, "90d": 1742, "30d": 653, "15d": 305 },
                "PolyLock": { "all_time": 12330, "ytd": 9864, "90d": 4932, "30d": 1850, "15d": 863 },
                "FuzeFix": { "all_time": 12900, "ytd": 10320, "90d": 5160, "30d": 1935, "15d": 903 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 }
            }
        },
        {
            "id": "REP011",
            "name": "Maria Santos",
            "region": "Southeast",
            "products": {
                "Fusion Biologics": { "all_time": 3200, "ytd": 3200, "90d": 3200, "30d": 3200, "15d": 3200 },
                "PolyLock": { "all_time": 15000, "ytd": 15000, "90d": 15000, "30d": 9000, "15d": 5500 },
                "FuzeFix": { "all_time": 22000, "ytd": 22000, "90d": 22000, "30d": 13000, "15d": 8000 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 11500, "ytd": 11500, "90d": 11500, "30d": 7000, "15d": 4200 }
            }
        },
        {
            "id": "REP012",
            "name": "Kevin Brooks",
            "region": "Great Lakes",
            "products": {
                "Fusion Biologics": { "all_time": 8900, "ytd": 8900, "90d": 8900, "30d": 8900, "15d": 8500 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 19500, "ytd": 19500, "90d": 19500, "30d": 19500, "15d": 18000 },
                "Metalogix": { "all_time": 14200, "ytd": 14200, "90d": 14200, "30d": 14200, "15d": 13500 },
                "TopLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 }
            }
        }
    ],
    "product_usage_by_distributor": [
        {
            "id": "DIST001",
            "name": "IL - Seattle Foot & Ankle",
            "region": "South Central",
            "products": {
                "Fusion Biologics": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "PolyLock": { "all_time": 6916, "ytd": 5533, "90d": 2766, "30d": 1037, "15d": 484 },
                "FuzeFix": { "all_time": 12018, "ytd": 9614, "90d": 4807, "30d": 1803, "15d": 841 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 16969, "ytd": 13575, "90d": 6788, "30d": 2545, "15d": 1188 }
            }
        },
        {
            "id": "DIST002",
            "name": "NV - Boston Foot & Ankle",
            "region": "Great Lakes",
            "products": {
                "Fusion Biologics": { "all_time": 24710, "ytd": 19768, "90d": 9884, "30d": 3707, "15d": 1730 },
                "PolyLock": { "all_time": 20455, "ytd": 16364, "90d": 8182, "30d": 3068, "15d": 1432 },
                "FuzeFix": { "all_time": 16491, "ytd": 13193, "90d": 6596, "30d": 2474, "15d": 1154 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 }
            }
        },
        {
            "id": "DIST003",
            "name": "OH - Chicago Foot & Ankle",
            "region": "Rocky Mountain",
            "products": {
                "Fusion Biologics": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "PolyLock": { "all_time": 11280, "ytd": 9024, "90d": 4512, "30d": 1692, "15d": 790 },
                "FuzeFix": { "all_time": 37016, "ytd": 29613, "90d": 14806, "30d": 5552, "15d": 2591 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 18387, "ytd": 14710, "90d": 7355, "30d": 2758, "15d": 1287 }
            }
        },
        {
            "id": "DIST004",
            "name": "OH - Orlando Foot & Ankle",
            "region": "Rocky Mountain",
            "products": {
                "Fusion Biologics": { "all_time": 10052, "ytd": 8042, "90d": 4021, "30d": 1508, "15d": 704 },
                "PolyLock": { "all_time": 3210, "ytd": 2568, "90d": 1284, "30d": 482, "15d": 225 },
                "FuzeFix": { "all_time": 9823, "ytd": 7858, "90d": 3929, "30d": 1473, "15d": 688 },
                "Metalogix": { "all_time": 15230, "ytd": 12184, "90d": 6092, "30d": 2285, "15d": 1066 },
                "TopLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 }
            }
        },
        {
            "id": "DIST005",
            "name": "MI - Houston Foot & Ankle",
            "region": "Southeast",
            "products": {
                "Fusion Biologics": { "all_time": 1906, "ytd": 1525, "90d": 762, "30d": 286, "15d": 133 },
                "PolyLock": { "all_time": 1084, "ytd": 867, "90d": 434, "30d": 163, "15d": 76 },
                "FuzeFix": { "all_time": 12093, "ytd": 9674, "90d": 4837, "30d": 1814, "15d": 847 },
                "Metalogix": { "all_time": 7540, "ytd": 6032, "90d": 3016, "30d": 1131, "15d": 528 },
                "TopLock": { "all_time": 16134, "ytd": 12907, "90d": 6454, "30d": 2420, "15d": 1129 }
            }
        },
        {
            "id": "DIST006",
            "name": "NC - Minneapolis Foot & Ankle",
            "region": "Northwest",
            "products": {
                "Fusion Biologics": { "all_time": 8612, "ytd": 6890, "90d": 3445, "30d": 1292, "15d": 603 },
                "PolyLock": { "all_time": 13274, "ytd": 10619, "90d": 5310, "30d": 1991, "15d": 929 },
                "FuzeFix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 13569, "ytd": 10855, "90d": 5428, "30d": 2035, "15d": 950 }
            }
        },
        {
            "id": "DIST007",
            "name": "CA - Chicago Foot & Ankle",
            "region": "Southeast",
            "products": {
                "Fusion Biologics": { "all_time": 20194, "ytd": 16155, "90d": 8078, "30d": 3029, "15d": 1414 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 43291, "ytd": 34633, "90d": 17316, "30d": 6494, "15d": 3030 }
            }
        },
        {
            "id": "DIST008",
            "name": "FL - Atlanta Foot & Ankle",
            "region": "Midwest",
            "products": {
                "Fusion Biologics": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "Metalogix": { "all_time": 26218, "ytd": 20974, "90d": 10487, "30d": 3933, "15d": 1835 },
                "TopLock": { "all_time": 10589, "ytd": 8471, "90d": 4236, "30d": 1588, "15d": 741 }
            }
        },
        {
            "id": "DIST009",
            "name": "WA - Denver Foot & Ankle",
            "region": "Northwest",
            "products": {
                "Fusion Biologics": { "all_time": 20393, "ytd": 16314, "90d": 8157, "30d": 3059, "15d": 1428 },
                "PolyLock": { "all_time": 3041, "ytd": 2433, "90d": 1216, "30d": 456, "15d": 213 },
                "FuzeFix": { "all_time": 1520, "ytd": 1216, "90d": 608, "30d": 228, "15d": 106 },
                "Metalogix": { "all_time": 20361, "ytd": 16289, "90d": 8144, "30d": 3054, "15d": 1425 },
                "TopLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 }
            }
        },
        {
            "id": "DIST010",
            "name": "NC - Tampa Foot & Ankle",
            "region": "Great Lakes",
            "products": {
                "Fusion Biologics": { "all_time": 6420, "ytd": 5136, "90d": 2568, "30d": 963, "15d": 449 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 15206, "ytd": 12165, "90d": 6082, "30d": 2281, "15d": 1064 },
                "Metalogix": { "all_time": 20310, "ytd": 16248, "90d": 8124, "30d": 3047, "15d": 1422 },
                "TopLock": { "all_time": 22232, "ytd": 17786, "90d": 8893, "30d": 3335, "15d": 1556 }
            }
        },
        {
            "id": "DIST011",
            "name": "TX - Phoenix Medical Supply",
            "region": "South Central",
            "products": {
                "Fusion Biologics": { "all_time": 5500, "ytd": 5500, "90d": 5500, "30d": 5500, "15d": 5500 },
                "PolyLock": { "all_time": 18000, "ytd": 18000, "90d": 18000, "30d": 12000, "15d": 8000 },
                "FuzeFix": { "all_time": 25000, "ytd": 25000, "90d": 25000, "30d": 16000, "15d": 10500 },
                "Metalogix": { "all_time": 12000, "ytd": 12000, "90d": 12000, "30d": 8000, "15d": 5200 },
                "TopLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 }
            }
        }
    ],
    "product_usage_by_facility": [
        {
            "id": "FAC001",
            "name": "Mountain View Surgery Center",
            "region": "Midwest",
            "products": {
                "Fusion Biologics": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "PolyLock": { "all_time": 14973, "ytd": 11978, "90d": 5989, "30d": 2246, "15d": 1048 },
                "FuzeFix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 11791, "ytd": 9433, "90d": 4716, "30d": 1769, "15d": 825 }
            }
        },
        {
            "id": "FAC002",
            "name": "Horizon Care Center",
            "region": "Northwest",
            "products": {
                "Fusion Biologics": { "all_time": 33107, "ytd": 8000, "90d": 2000, "30d": 500, "15d": 120 },
                "PolyLock": { "all_time": 619, "ytd": 150, "90d": 40, "30d": 10, "15d": 0 },
                "FuzeFix": { "all_time": 28997, "ytd": 7000, "90d": 1800, "30d": 450, "15d": 100 },
                "Metalogix": { "all_time": 7550, "ytd": 1800, "90d": 450, "30d": 110, "15d": 25 },
                "TopLock": { "all_time": 5820, "ytd": 1400, "90d": 350, "30d": 90, "15d": 20 }
            }
        },
        {
            "id": "FAC003",
            "name": "Evergreen Medical Institute",
            "region": "Midwest",
            "products": {
                "Fusion Biologics": { "all_time": 14983, "ytd": 11986, "90d": 5993, "30d": 2247, "15d": 1049 },
                "PolyLock": { "all_time": 12073, "ytd": 9658, "90d": 4829, "30d": 1811, "15d": 845 },
                "FuzeFix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 23195, "ytd": 18556, "90d": 9278, "30d": 3479, "15d": 1624 }
            }
        },
        {
            "id": "FAC004",
            "name": "Bayview Regional Hospital",
            "region": "South Central",
            "products": {
                "Fusion Biologics": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 25679, "ytd": 20543, "90d": 10272, "30d": 3852, "15d": 1798 },
                "Metalogix": { "all_time": 13149, "ytd": 10519, "90d": 5260, "30d": 1972, "15d": 920 },
                "TopLock": { "all_time": 1188, "ytd": 950, "90d": 475, "30d": 178, "15d": 83 }
            }
        },
        {
            "id": "FAC005",
            "name": "Northview Medical Institute",
            "region": "Northwest",
            "products": {
                "Fusion Biologics": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "PolyLock": { "all_time": 17505, "ytd": 14004, "90d": 7002, "30d": 2626, "15d": 1225 },
                "FuzeFix": { "all_time": 10138, "ytd": 8110, "90d": 4055, "30d": 1521, "15d": 710 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 34021, "ytd": 27217, "90d": 13608, "30d": 5103, "15d": 2381 }
            }
        },
        {
            "id": "FAC006",
            "name": "Pinnacle Regional Hospital",
            "region": "Rocky Mountain",
            "products": {
                "Fusion Biologics": { "all_time": 10008, "ytd": 8006, "90d": 4003, "30d": 1501, "15d": 701 },
                "PolyLock": { "all_time": 1182, "ytd": 946, "90d": 473, "30d": 177, "15d": 83 },
                "FuzeFix": { "all_time": 7649, "ytd": 6119, "90d": 3060, "30d": 1147, "15d": 535 },
                "Metalogix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "TopLock": { "all_time": 11725, "ytd": 9380, "90d": 4690, "30d": 1759, "15d": 821 }
            }
        },
        {
            "id": "FAC007",
            "name": "Summit Ortho Clinic",
            "region": "Northwest",
            "products": {
                "Fusion Biologics": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "PolyLock": { "all_time": 17749, "ytd": 14199, "90d": 7100, "30d": 2662, "15d": 1242 },
                "FuzeFix": { "all_time": 34034, "ytd": 27227, "90d": 13614, "30d": 5105, "15d": 2382 },
                "Metalogix": { "all_time": 7534, "ytd": 6027, "90d": 3014, "30d": 1130, "15d": 527 },
                "TopLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 }
            }
        },
        {
            "id": "FAC008",
            "name": "Pinnacle Health Center",
            "region": "North Central",
            "products": {
                "Fusion Biologics": { "all_time": 14422, "ytd": 11538, "90d": 5769, "30d": 2163, "15d": 1010 },
                "PolyLock": { "all_time": 10522, "ytd": 8418, "90d": 4209, "30d": 1578, "15d": 737 },
                "FuzeFix": { "all_time": 4078, "ytd": 3262, "90d": 1631, "30d": 612, "15d": 285 },
                "Metalogix": { "all_time": 5028, "ytd": 4022, "90d": 2011, "30d": 754, "15d": 352 },
                "TopLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 }
            }
        },
        {
            "id": "FAC009",
            "name": "Horizon Medical Center",
            "region": "Midwest",
            "products": {
                "Fusion Biologics": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "PolyLock": { "all_time": 16435, "ytd": 13148, "90d": 6574, "30d": 2465, "15d": 1150 },
                "FuzeFix": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "Metalogix": { "all_time": 18721, "ytd": 14977, "90d": 7488, "30d": 2808, "15d": 1310 },
                "TopLock": { "all_time": 14313, "ytd": 11450, "90d": 5725, "30d": 2147, "15d": 1002 }
            }
        },
        {
            "id": "FAC010",
            "name": "Bayview Health Center",
            "region": "Northwest",
            "products": {
                "Fusion Biologics": { "all_time": 22543, "ytd": 18034, "90d": 9017, "30d": 3381, "15d": 1578 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 3732, "ytd": 2986, "90d": 1493, "30d": 560, "15d": 261 },
                "Metalogix": { "all_time": 17093, "ytd": 13674, "90d": 6837, "30d": 2564, "15d": 1197 },
                "TopLock": { "all_time": 1669, "ytd": 1335, "90d": 668, "30d": 250, "15d": 117 }
            }
        },
        {
            "id": "FAC011",
            "name": "Pacific Coast Surgical",
            "region": "Northwest",
            "products": {
                "Fusion Biologics": { "all_time": 4200, "ytd": 4200, "90d": 4200, "30d": 4200, "15d": 4200 },
                "PolyLock": { "all_time": 9800, "ytd": 9800, "90d": 9800, "30d": 9800, "15d": 9500 },
                "FuzeFix": { "all_time": 28000, "ytd": 28000, "90d": 28000, "30d": 18000, "15d": 12000 },
                "Metalogix": { "all_time": 15500, "ytd": 15500, "90d": 15500, "30d": 10000, "15d": 6500 },
                "TopLock": { "all_time": 21000, "ytd": 21000, "90d": 21000, "30d": 13500, "15d": 9000 }
            }
        },
        {
            "id": "FAC012",
            "name": "Central Valley Orthopedics",
            "region": "South Central",
            "products": {
                "Fusion Biologics": { "all_time": 11000, "ytd": 11000, "90d": 11000, "30d": 11000, "15d": 11000 },
                "PolyLock": { "all_time": 0, "ytd": 0, "90d": 0, "30d": 0, "15d": 0 },
                "FuzeFix": { "all_time": 35000, "ytd": 35000, "90d": 35000, "30d": 22000, "15d": 14500 },
                "Metalogix": { "all_time": 8500, "ytd": 8500, "90d": 8500, "30d": 8500, "15d": 8500 },
                "TopLock": { "all_time": 19000, "ytd": 19000, "90d": 19000, "30d": 12000, "15d": 7800 }
            }
        }
    ]
}



const PRODUCTS = [
    { name: 'Fusion Biologics', color: '#fdb615' },
    { name: 'PolyLock', color: '#008FFB' },
    { name: 'FuzeFix', color: '#00E396' },
    { name: 'Metalogix', color: '#FF4560' },
    { name: 'TopLock', color: '#775DD0' }
]// feel free to use the default colors for the chart
const DATE_OPTIONS = ['All-Time', 'Year-to-date', '90 Days', '30 Days', '15 Days']

const DATE_KEY_MAP = {
    'All-Time': 'all_time',
    'Year-to-date': 'ytd',
    '90 Days': '90d',
    '30 Days': '30d',
    '15 Days': '15d'
}

const REGIONS = [
    'South Central', 'Rocky Mountain', 'Northwest', 'Midwest',
    'Great Lakes', 'Southeast', 'North Central'
]

const VIEWS = {
    doctor: { title: 'Top 10 Product Usage by Doctor', allLabel: 'All Doctors' },
    distributor: { title: 'Top 10 Product Usage by Distributor', allLabel: 'All Distributors' },
    rep: { title: 'Top 10 Product Usage by Rep', allLabel: 'All Reps' },
    facility: { title: 'Top 10 Product Usage by Facility', allLabel: 'All Facilities' },
    region: { title: 'Regions by Top Product Usage', allLabel: 'All Regions' }
}

const index = () => {
    const theme = useTheme()
    const isMobile = useMediaQuery(theme.breakpoints.down('md'))

    const [view, setView] = useState('doctor')
    const [entity, setEntity] = useState('All Doctors')
    const [dateRange, setDateRange] = useState('Year-to-date')

    const [appliedView, setAppliedView] = useState('doctor')
    const [appliedEntity, setAppliedEntity] = useState('All Doctors')
    const [appliedDateRange, setAppliedDateRange] = useState('Year-to-date')

    const entityOptions = useMemo(() => {
        if (view === 'region') {
            return [VIEWS.region.allLabel, ...REGIONS]
        }
        const data = mockData[`product_usage_by_${view}`] || []
        return [VIEWS[view].allLabel, ...data.map(d => d.name)]
    }, [view])

    useEffect(() => {
        setEntity(VIEWS[view].allLabel)
    }, [view])

    const handleApply = () => {
        setAppliedView(view)
        setAppliedEntity(entity)
        setAppliedDateRange(dateRange)
    }

    const { categories, series } = useMemo(() => {
        const dateKey = DATE_KEY_MAP[appliedDateRange]

        const getProductValue = (products, productName) => {
            const product = products[productName]
            return product ? (product[dateKey] || 0) : 0
        }

        const calcTotal = (products) => {
            return PRODUCTS.reduce((sum, p) => sum + getProductValue(products, p.name), 0)
        }

        let rawData

        if (appliedView === 'region') {
            rawData = REGIONS.map(region => {
                const all = [
                    ...mockData.product_usage_by_doctor,
                    ...mockData.product_usage_by_rep,
                    ...mockData.product_usage_by_distributor,
                    ...mockData.product_usage_by_facility
                ].filter(e => e.region === region)
                console.log(all, "allallall")
                const products = {}
                PRODUCTS.forEach(p => {
                    products[p.name] = all.reduce((sum, e) => sum + getProductValue(e.products, p.name), 0)
                })
                return { name: region, products, total_sales: Object.values(products).reduce((a, b) => a + b, 0) }
            })
        } else {
            rawData = (mockData[`product_usage_by_${appliedView}`] || []).map(item => ({
                ...item,
                total_sales: calcTotal(item.products)
            }))

            console.log(rawData, "rawDatarawData")
        }

        const isAll = appliedEntity === VIEWS[appliedView].allLabel
        const filtered = isAll
            ? [...rawData].sort((a, b) => b.total_sales - a.total_sales).slice(0, 10)
            : rawData.filter(d => d.name === appliedEntity)

        return {
            categories: filtered.map(d => d.name),
            series: PRODUCTS.map(p => ({
                name: p.name,
                data: filtered.map(d => {
                    if (appliedView === 'region') {
                        return d.products[p.name] || 0
                    }
                    return getProductValue(d.products, p.name)
                })
            }))
        }
    }, [appliedView, appliedEntity, appliedDateRange])

    const chartOptions = useMemo(() => ({
        chart: {
            type: 'bar',
            stacked: true,
            parentHeightOffset: 0,
            toolbar: { show: false },
            zoom: { enabled: false }
        },
        plotOptions: {
            bar: {
                horizontal: true,
                borderRadius: 4,
                barHeight: '70%',
                dataLabels: {
                    total: {
                        enabled: true,
                        offsetX: 8,
                        style: { fontSize: '13px', fontWeight: 600 },
                        formatter: val => `$${Math.round(val / 1000)}K`
                    }
                }
            }
        },
        colors: PRODUCTS.map(p => p.color),
        dataLabels: {
            enabled: true,
            formatter: val => val >= 1000 ? `$${Math.round(val / 1000)}K` : '',
            style: { fontSize: '11px', fontWeight: 600, colors: ['#fff'] }
        },
        xaxis: {
            categories,
            labels: {
                formatter: val => `$${Math.round(val / 1000)}K`,
                style: { colors: '#9e9e9e', fontSize: '12px' }
            },
            title: { text: 'Sales ($)', style: { color: '#666', fontSize: '12px' } },
            axisBorder: { show: false },
            axisTicks: { show: false }
        },
        yaxis: {
            labels: { style: { colors: '#666', fontSize: '13px', fontWeight: 500 } }
        },
        legend: {
            position: isMobile ? 'bottom' : 'right',
            width: isMobile ? undefined : 140,
            fontSize: '13px',
            fontWeight: 500,
            markers: { width: 12, height: 12, radius: 2 },
            itemMargin: { horizontal: 12, vertical: 8 }
        },
        grid: {
            borderColor: '#e0e0e0',
            padding: { right: 50 },
            xaxis: { lines: { show: true } },
            yaxis: { lines: { show: false } }
        },
        tooltip: {
            y: { formatter: val => `$${val.toLocaleString()}` }
        },
        states: {
            hover: { filter: { type: 'none' } },
            active: { filter: { type: 'none' } }
        }
    }), [categories, isMobile])

    return (
        <Box className="chart-page">
            <Card className="chart-card">
                <Box className="chart-header">
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {VIEWS[appliedView].title}
                    </Typography>

                    <Box className="chart-controls">
                        <FormControl size="small" className="chart-select">
                            <Select value={view} onChange={e => setView(e.target.value)}>
                                <MenuItem value="doctor">Product usage by Doctor</MenuItem>
                                <MenuItem value="distributor">Product usage by Distributor</MenuItem>
                                <MenuItem value="rep">Product usage by Rep</MenuItem>
                                <MenuItem value="facility">Product usage by Facility</MenuItem>
                                <MenuItem value="region">Product usage by Region</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControl size="small" className="chart-select entity-filter">
                            <Select value={entity} onChange={e => setEntity(e.target.value)}>
                                {entityOptions.map(opt => (
                                    <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl size="small" className="chart-select date-range">
                            <Select value={dateRange} onChange={e => setDateRange(e.target.value)}>
                                {DATE_OPTIONS.map(opt => (
                                    <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <Button variant="contained" className="apply-button" onClick={handleApply}>
                            Apply
                        </Button>
                    </Box>
                </Box>

                <Box className="responsive-chart">
                    <Chart
                        options={chartOptions}
                        series={series}
                        type="bar"
                        height={isMobile ? 520 : 450}
                    />
                </Box>
            </Card>
        </Box>
    )
}

export default index