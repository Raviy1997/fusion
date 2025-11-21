import { createContext, useContext, useState } from 'react';

const DashboardLoadingContext = createContext({
    dashboardLoading: false,
    setDashboardLoading: () => { }
});

export const DashboardLoadingProvider = ({ children }) => {
    const [dashboardLoading, setDashboardLoading] = useState(false);

    return (
        <DashboardLoadingContext.Provider value={{ dashboardLoading, setDashboardLoading }}>
            {children}
        </DashboardLoadingContext.Provider>
    );
};

export const useDashboardLoading = () => useContext(DashboardLoadingContext);
