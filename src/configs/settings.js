import { get } from "immutable";

export default {
    // Announcement URLs
    getAnnouncement: '/settings/announcement/',
    updateAnnouncement: '/settings/announcement/',
    getGeneralInfo: '/general-info/',


    // Fusion Address URLs
    getFusionAddress: '/settings/fusion-address/',
    saveFusionAddress: '/settings/fusion-address/',


    // Notification URLs
    getNotification: '/settings/notifications/',
    saveNotification: '/settings/notifications/',


    // Featured Products URLs
    getFeaturedProducts: '/settings/featured-products/',
    saveFeaturedProducts: '/settings/featured-products/',
    // syncProductTree: '/settings/products-sync/',
    syncProductTree: '/sync-product-tree/',

    getProducts: '/products/',
    getProductsWithPartNumbers: '/products/',
    getProductInfo: '/products/info/',
    getCapCodeProductInfo: '/bill-facility/cap-code-rule/',
    getCapCodeImplantInfo: '/bill-facility/cap-code-rule/implant-info/',
    getSterileProductInfo: '/sterile-rules/',

    addToCartProduct: '/add-to-cart/',
    addToCartLapiLockProduct: '/bill-facility/update-lapilock-items/',
    addToCartCapCodeProduct: '/bill-facility/update-capcode-items/',
    addToCartSterileProduct: '/sterile-items-to-cart/',


    // Pricing Rule URLs
    getHospitalGroups: '/settings/hospital-group/',
    saveHospitalGroup: '/settings/hospital-group/',
    updateHospitalGroup: '/settings/hospital-group/',
    uploadPricingRule: '/settings/pricing-rule/',
    deleteHospitalGroup: '/settings/hospital-group/',
    foSyncFacilityPricing: '/fo-sync-facility-pricing/',



    // Pricing Rule urls
    foPriceTypeList:             '/fo-price-types/',
    createFoPriceType:           '/fo-price-types/',
    getFoPriceTypeDetail:        (id) => `/fo-price-types/${id}/`,
    renameFoPriceType:           (id) => `/fo-price-types/${id}/`,
    assignFacilitiesToPriceType: (id) => `/fo-price-types/${id}/assign-facilities/`,
    foFacilitiesSearch:          (search) => `/fo-facilities/?search=${search}`,
    foFacilitiesList:            '/fo-facilities/',
    getFoFacilityPriceType:      (id) => `/fo-facilities/${id}/price-type/`,
    foLockFacilityPricing:       (id) => `/fo-facilities/${id}/lock-pricing/`,
    foPricingReport:             '/fo-pricing-report/',
    foDownloadPricing:           '/fo-download-pricing/',
    foUploadPricing:             '/fo-upload-pricing/',
    foSyncFacilityPricing: '/fo-sync-facility-pricing/',



    // Pricing Rule urls
    foPriceTypeList:             '/fo-price-types/',
    createFoPriceType:           '/fo-price-types/',
    getFoPriceTypeDetail:        (id) => `/fo-price-types/${id}/`,
    renameFoPriceType:           (id) => `/fo-price-types/${id}/`,
    assignFacilitiesToPriceType: (id) => `/fo-price-types/${id}/assign-facilities/`,
    foFacilitiesSearch: (search) => `/fo-facilities/?search=${search}`,
    foFacilitiesList:            '/fo-facilities/',
    getFoFacilityPriceType:      (id) => `/fo-facilities/${id}/price-type/`,
    foLockFacilityPricing:       (id) => `/fo-facilities/${id}/lock-pricing/`,
    foPricingReport:             '/fo-pricing-report/',
    foDownloadPricing:           '/fo-download-pricing/',
    foUploadPricing:             '/fo-upload-pricing/',


    // Royalty Report URLs
    royaltyReport: '/settings/update-royalty-report/',


    // Tray Minder URLs
    trayMinderList: '/settings/tray-minders/',
    trayMinderSerialDetails: '/tray-minder/serial-details/',
    saveTrayMinderImage: '/tray-minder/tray-details/add-image/',
    saveTrayMinderNote: '/tray-minder/tray-details/add-sn-note/',
    deleteTrayMinderNote: '/tray-minder/tray-details/add-sn-note/',
    deleteTrayMinderImage: '/tray-minder/tray-details/add-image/',


    // Region URLs
    getRegion: '/settings/add-region/',
    addRegion: '/settings/add-region/',
    updateRegion: '/settings/add-region/',
    deleteRegion: '/settings/add-region/',
    validateRegionLocationGroup: '/settings/region/validate-region-location-group/',


    // Division URLS
    getDivision: '/divisions/',


    // ResourceCenter URLs
    getRoleAndIndividual: '/settings/roles-individual-list/',
    getResourceCenterFolders: '/settings/add-dcumentation-folder/',
    saveResourceCenterFolder: '/settings/add-dcumentation-folder/',
    updateResourceCenterFolder: '/settings/add-dcumentation-folder/',
    deleteFolder: '/settings/add-dcumentation-folder/',

    getDocuments: '/settings/add-document/',
    saveAndUpdateDocument: '/settings/add-document/',
    deleteDocument: '/settings/add-document/',


    // SMS URLs
    fetchSms: '/settings/sms/',
    sendSms: '/settings/sms/',


    // Forms URLs
    getFormCategoryRolesAndIndividuals: '/settings/roles-individual-forms-list/',
    getFormCategory: '/settings/add-form-category/',
    saveFormCategory: '/settings/add-form-category/',
    updateFormCategory: '/settings/add-form-category/',
    deleteFormCategory: '/settings/add-form-category/',

    getForms: '/settings/add-form/',
    saveAndUpdateForm: '/settings/add-form/',
    deleteForm: '/settings/add-form/',
    getMyForms: '/my-forms/',


    // LMR Feedback URLs
    getLmrFeedback: '/settings/lmr-feedback/',
    deleteLMRFeedback: '/settings/lmr-feedback/',
    exportLMRFeedback: '/settings/export-lmr-feedback/',


    // User Role URLs
    getRoles: '/settings/add-role/',
    getRoleMenu: '/settings/role-menu/',
    widgetPermissions: '/role-page-permissions/',
    // widgetPermissions: '/widget-permissions/',
    saveAndUpdateRole: '/settings/add-role/',
    getUserRolePermissions: '/user-role-page-permissions/',
    uncheckedPermissions: '/role-unchecked-permissions/',
    // User URLs
    getUsersForApproval: '/settings/user-approval/',
    submiteUserApproval: '/settings/user-approval/',

    getApprovedUsers: '/settings/approved-user-list/',
    inviteUser: '/settings/check-user-invitation/',

    resetPassword: '/settings/reset-password/',
    activeAndDeactivate: '/settings/user-action/',
    loginAsUser: '/settings/user-action/login-as/',
    updateUser: '/settings/user-action/edit-user/',
    downloadUserActivity: '/settings/user-action/edit-user/download-user-activity/',
    exportAllUsers: '/settings/users/export-all-user/',
    syncLocationGroups: '/sync-user-location-group/',

    // National Map
    saveMapRegions: '/settings/national-account-region/',


    // CAP CODE URLs
    updateCapCodes: '/settings/update-cap-code-rules/',
    getCapCodes: '/settings/cap-code-sheet/',


    // Sterile Kits URLs
    getSterileKit: '/sterile-rules-sheet/',


    // Distributors/LocationGroups URLs
    getLocationGroups: '/settings/location-groups/',



    // MY TEAM URLs
    getFacilityDetail: '/myteam/facility-detail/',
    getMyFacilities: '/myteam/myfacilities/',
    saveFacility: '/myteam/myfacilities/',
    getMyDistributors: '/myteam/mydistributors/',
    deleteDistributor: '/myteam/mydistributors/',
    getMyFacilitiesByQbClass: '/myteam/filter-facility/',
    closedLocationRepor: '/myteam/close-facility/',
    getFacility: '/myteam/edit-facilities/',
    getFacilityLive: '/myteam/fb-facility-live/',
    updateFacility: '/myteam/edit-facilities/',
    getMyDoctors: '/my-doctors/',
    saveDoctorNotes: '/my-doctors/notes/',
    lockUnlockPricing: '/myteam/edit-facility/lock-unlock-pricing/',
    getFacilityAddress: '/request-inventory-confirmation/facility-shipTo-address/',
    getContractRegionalFacilities: '/myteam/myfacilities/contracts-regional/',
    getContractNationalFacilities: '/myteam/myfacilities/contracts-national/',


    // BILL FACILITY URLs
    getBillFacility: '/bill-facility/',
    getSalesWithoutPo: '/orders-without-po/',
    getSalesWithPo: '/orders-with-po/',
    deleteSalesOrderWithoutPo: '/orders-without-po/delete-order/',
    billFacilityConfirm: '/bill-facility-confirm/',
    saveOrderInBillFacilityConfirm: '/bill-facility-confirm/save-progress/',
    createOrderInBillFacilityConfirm: '/create-order/',
    getProductBestPrice: '/bill-facility/product-best-price/',
    getOrderPreview: '/order-preview/',
    createDuplicateOrder: '/orders-with-po/duplicate-order/',
    getSingleProductPdf: '/fusion-so-estimate',
    getMetalogixProductPdf: '/metalogix-so-estimate',
    getLapilockProductPdf: '/lapilock-so-estimate',
    getacuityDoctors: '/bill-facility-confirm/search-acuity-doctors/',
    updateCartItem: '/updatecartitem/',
    sendEmailOrder: '/email-order/',
    getAddPO: '/orders-without-po/add-po/',
    exportCsv: '/orders-with-po/export-sales-order/',
    getOverrideRequest: '/override-requests/',
    getOverrideRequestDetails: '/override-requests/order-info/',
    approvedOverrideRequest: '/override-requests/approve-pending-order/',
    deniedOverrideRequest: '/override-requests/denied-pending-order/',
    getLapiLockProductDetails: '/lapilock-products-details/',
    getFacilityPricingStatus: 'bill-facility/facility-pricing-status/',
    getFacilityAlternateEmail: '/orders-without-po/alternate-email/',
    getProductsByDivision: '/filter-products-by-division/',
    getRequestRestockSalesOrder: '/request-restock-sales-order/',
    getSearchMyFacilities: '/bill-facility/search-facility/',


    // Inventory Orders URLs
    getSavedOrders: '/inventory/saved-orders/',
    getSubmittedOrders: '/inventory/submitted-orders/',
    getRequestInventory: '/request-inventory/',
    saveProgress: '/request-inventory/save-progress/',
    requestInventoryConfirmation: '/request-inventory-confirmation/',
    placeInventoryOrder: '/request-inventory-confirmation/place-order/',
    saveProgressInventoryOrder: '/request-inventory-confirmation/save-progress/',
    getShipTracking: '/inventory/submitted-orders/ship-tracking/',
    deleteInventorySavedOrder: '/inventory/saved-orders/delete/',
    getEditOrderID: '/inventory/edit-order/',
    getRestockRequestInfo: '/restock-request-inventory/',
    restockRequestInventoryNotNeeded: '/restock-request-inventory/restock-not-needed/',
    restockRequestInventoryPlaceOrder: '/restock-request-inventory/place-order/',


    // Sync Crons URLS
    getSyncCrons: '/fishbowl-to-local-sync/',
    resetSyncCrons: '/reset-cron-sync-group/',


    // Cycle Count URLS
    getFrozenDistributors: '/frozen-distributors/',
}
