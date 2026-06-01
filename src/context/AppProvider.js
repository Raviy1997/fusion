// src/context/AppProvider.js

import React from 'react'
import { AuthProvider } from './authentication/AuthContext'
import { AnnouncementProvider } from './settings/AnnouncementContext'
import { FusionAddressProvider } from './settings/FusionAddressContext'
import { NotificationProvider } from './settings/NotificationContext'
import { FeaturedProductsProvider } from './settings/FeatureProductsContext'
import { HospitalGroupProvider } from './settings/HospitalGroupContext'
import { PricingRuleProvider } from './settings/PricingRuleContext'
import { SpinnerProvider } from './SpinnerContext'
import { RoyaltyReportProvider } from './settings/RoyaltyReportContext'
import { TrayMinderProvider } from './trayMinder/TrayMinderContext'
import { RegionProvider } from './settings/RegionContext'
import { ResourceCenterProvider } from './settings/ResourceCenterContext'
import { SmsProvider } from './settings/SmsContext'
import { FormsProvider } from './settings/FormsContext'
import { LMRFeedbackProvider } from './settings/LMRFeedbackContext'
import { UserRoleProvider } from './settings/UserRoleContext'
import { UsersProvider } from './settings/UsersContext'
import { MyFacilitiesProvider } from './myTeam/MyFacilities'
import { CartProvider } from './CartContext'
import { SalesOrdersProvider } from './orders/salesOrders/salesOrdersContext'
import { InventoryOrdersProvider } from './orders/inventoryOrders/inventoryOrdersContext'
import { SalesReportProvider } from './reports/sales/salesReportsContext'
import { CapCodesProvider } from './settings/CapCodesContext'
import { MyDistributorProvider } from './myTeam/MyDistributor'
import { MyDoctorsProvider } from './myTeam/MyDoctorsContext'
import { DistributorsProvider } from './settings/DistributorsContext'
import { ProductCategoryDashboardProvider } from './dashboards/ProductCategoryDashboard'
import { NationalAccountsMapProvider } from './settings/NationalAccountsMapContext'
import { NationalAccountDashboardProvider } from './dashboards/NationalAccountDashboardContext'
import { DashboardAnalyticsProvider } from './dashboards/dashboardAnalyticsContext'
import { DashboardLoadingProvider } from './DashboardLoadingContext'
import { DivisionProvider } from './settings/DivisionContext'
import { SyncCronsProvider } from './settings/SyncCronsContext'
import { SterileKitsProvider } from './settings/SterileKitsContext'
import { CycleCountProvider } from './settings/CycleCountContext'
import { PermissionsProvider } from './permissions/PermissionsContext'

const AppProvider = ({ children }) => {
    return (
        <DashboardLoadingProvider>
            <SpinnerProvider>
                <AuthProvider>
                    <AnnouncementProvider>
                        <FusionAddressProvider>
                            <NotificationProvider>
                                <FeaturedProductsProvider>
                                    <HospitalGroupProvider>
                                        <PricingRuleProvider>
                                            <RoyaltyReportProvider>
                                                <TrayMinderProvider>
                                                    <RegionProvider>
                                                        <ResourceCenterProvider>
                                                            <SmsProvider>
                                                                <FormsProvider>
                                                                    <LMRFeedbackProvider>
                                                                        <UserRoleProvider>
                                                                            <UsersProvider>
                                                                                <MyFacilitiesProvider>
                                                                                    <CartProvider>
                                                                                        <SalesOrdersProvider>
                                                                                            <InventoryOrdersProvider>
                                                                                                <SalesReportProvider>
                                                                                                    <CapCodesProvider>
                                                                                                        <MyDistributorProvider>
                                                                                                            <MyDoctorsProvider>
                                                                                                                <DistributorsProvider>
                                                                                                                    <ProductCategoryDashboardProvider>
                                                                                                                        <NationalAccountsMapProvider>
                                                                                                                            <NationalAccountDashboardProvider>
                                                                                                                                <DashboardAnalyticsProvider>
                                                                                                                                    <DivisionProvider>
                                                                                                                                        <SyncCronsProvider>
                                                                                                                                            <SterileKitsProvider>
                                                                                                                                                <CycleCountProvider>
                                                                                                                                                    <PermissionsProvider>
                                                                                                                                                        {children}
                                                                                                                                                    </PermissionsProvider>
                                                                                                                                                </CycleCountProvider>
                                                                                                                                            </SterileKitsProvider>
                                                                                                                                        </SyncCronsProvider>
                                                                                                                                    </DivisionProvider>
                                                                                                                                </DashboardAnalyticsProvider>
                                                                                                                            </NationalAccountDashboardProvider>
                                                                                                                        </NationalAccountsMapProvider>
                                                                                                                    </ProductCategoryDashboardProvider>
                                                                                                                </DistributorsProvider>
                                                                                                            </MyDoctorsProvider>
                                                                                                        </MyDistributorProvider>
                                                                                                    </CapCodesProvider>
                                                                                                </SalesReportProvider>
                                                                                            </InventoryOrdersProvider>
                                                                                        </SalesOrdersProvider>
                                                                                    </CartProvider>
                                                                                </MyFacilitiesProvider>
                                                                            </UsersProvider>
                                                                        </UserRoleProvider>
                                                                    </LMRFeedbackProvider>
                                                                </FormsProvider>
                                                            </SmsProvider>
                                                        </ResourceCenterProvider>
                                                    </RegionProvider>
                                                </TrayMinderProvider>
                                            </RoyaltyReportProvider>
                                        </PricingRuleProvider>
                                    </HospitalGroupProvider>
                                </FeaturedProductsProvider>
                            </NotificationProvider>
                        </FusionAddressProvider>
                    </AnnouncementProvider>
                </AuthProvider >
            </SpinnerProvider >
        </DashboardLoadingProvider >
    )
}

export default AppProvider