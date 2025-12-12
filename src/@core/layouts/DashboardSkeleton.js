import { Box, Card, Grid, Skeleton } from "@mui/material";

const { useRouter } = require("next/router");
const { useDashboardLoading } = require("src/context/DashboardLoadingContext");

export const DashboardSkeleton = () => {
    const router = useRouter();
    const { dashboardLoading } = useDashboardLoading();
    const skeletonLoader =
        router.asPath.startsWith('/dashboards/') ||
        router.asPath.startsWith('/national-account-dashboard') ||
        router.asPath.startsWith('/product-category-dashboard') ||
        router.asPath.startsWith('/dashboards/nationalAccountDashboard') ||
        router.asPath.startsWith('/dashboards/productCategoryDashboard');

    if (!skeletonLoader || !dashboardLoading) return null;

    return (
        <Box className="dashboard_skelton" sx={{ p: 5 }} >
            <Skeleton variant="text" width="30%" height={40} sx={{ mb: 4 }} />

            <Grid container spacing={2} sx={{ mb: 4 }}>
                {[...Array(4)].map((_, i) => (
                    <Grid key={i} item xs={12} sm={6} md={3}>
                        <Card sx={{ p: 3 }}>
                            <Skeleton variant="circular" width={50} height={50} sx={{ mb: 2 }} />
                            <Skeleton variant="text" width="60%" height={30} />
                            <Skeleton variant="text" width="40%" height={25} />
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <Grid container spacing={2} sx={{ mb: 6 }}>
                {[...Array(4)].map((_, i) => (
                    <Grid key={i} item xs={12} sm={6} md={3}>
                        <Skeleton variant="rectangular" height={55} sx={{ borderRadius: 2 }} />
                    </Grid>
                ))}
            </Grid>

            <Skeleton variant="rectangular" height={250} sx={{ borderRadius: 2 }} />
            <Skeleton variant="text" width="30%" height={40} sx={{ mb: 4 }} />

            <Grid container spacing={2} sx={{ mb: 4 }}>
                {[...Array(4)].map((_, i) => (
                    <Grid key={i} item xs={12} sm={6} md={3}>
                        <Card sx={{ p: 3 }}>
                            <Skeleton variant="circular" width={50} height={50} sx={{ mb: 2 }} />
                            <Skeleton variant="text" width="60%" height={30} />
                            <Skeleton variant="text" width="40%" height={25} />
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <Grid container spacing={2} sx={{ mb: 6 }}>
                {[...Array(4)].map((_, i) => (
                    <Grid key={i} item xs={12} sm={6} md={3}>
                        <Skeleton variant="rectangular" height={55} sx={{ borderRadius: 2 }} />
                    </Grid>
                ))}
            </Grid>

            <Skeleton variant="rectangular" height={250} sx={{ borderRadius: 2 }} />
        </Box>
    );
};
