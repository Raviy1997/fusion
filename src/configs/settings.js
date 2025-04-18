import { get } from "immutable";

export default {
    // Announcement URLs
    getAnnouncement: '/settings/announcement/',
    updateAnnouncement: '/settings/announcement/',


    // Fusion Address URLs
    getFusionAddress: '/settings/fusion-address/',
    saveFusionAddress: '/settings/fusion-address/',


    // Notification URLs
    getNotification: '/settings/notifications/',
    saveNotification: '/settings/notifications/',


    // Featured Products URLs
    getFeaturedProducts: '/settings/featured-products/',
    saveFeaturedProducts: '/settings/featured-products/',


    // Pricing Rule URLs
    getHospitalGroups: '/settings/hospital-group/',
    saveHospitalGroup: '/settings/hospital-group/',
    updateHospitalGroup: '/settings/hospital-group/',
    uploadPricingRule: '/settings/pricing-rule/',
    deleteHospitalGroup: '/settings/hospital-group/',


    // Royalty Report URLs
    royaltyReport: '/settings/update-royalty-report/',


    // Tray Minder URLs
    trayMinderList: '/settings/tray-minders/',


    // Region URLs
    getRegion: '/settings/add-region/',
    addRegion: '/settings/add-region/',
    updateRegion: '/settings/add-region/',
    deleteRegion: '/settings/add-region/',


    // ResourceCenter URLs
    getRoleAndIndividual: '/settings/roles-individual-list/',
    getResourceCenterFolders: '/settings/add-dcumentation-folder/',
    saveResourceCenterFolder: '/settings/add-dcumentation-folder/',
    updateResourceCenterFolder: '/settings/add-dcumentation-folder/',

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

    getForms: '/settings/add-form/',
    saveAndUpdateForm: '/settings/add-form/',


    // LMR Feedback URLs
    getLmrFeedback: '/settings/lmr-feedback/',

}