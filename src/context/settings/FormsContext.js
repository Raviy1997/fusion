// ** React Imports
import { createContext, useState } from 'react'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast'

// ** Defaults
const defaultProvider = {
    loading: false,
    rolesAndIndividuals: [],
    formsCategory: [],
    forms: [],
    myforms: [],
    documentRolesAndIndividuals: [],
    myFormIndividual: null,
    fetchRolesAndIndividuals: () => Promise.resolve(),
    fetchFormsCategory: () => Promise.resolve(),
    createFormCategory: () => Promise.resolve(),
    updateFormCategory: () => Promise.resolve(),
    fetchForms: () => Promise.resolve(),
    createForm: () => Promise.resolve(),
    updateForm: () => Promise.resolve(),
    deleteFormCategory: () => Promise.resolve(),
    deleteForm: () => Promise.resolve(),
    fetchMyForms: () => Promise.resolve(),
    fetchMyFormIndividual: () => Promise.resolve(),

    setLoading: () => { }
}

const FormsContext = createContext(defaultProvider)

const FormsProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [rolesAndIndividuals, setRolesAndIndividuals] = useState([])
    const [documentRolesAndIndividuals, setDocumentRolesAndIndividuals] = useState([])
    const [formsCategory, setFormsCategory] = useState([])
    const [forms, setForms] = useState([])
    const [myforms, setMyForms] = useState([])
    const [myFormIndividual, setMyFormIndividual] = useState(null)

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchRolesAndIndividuals = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getFormCategoryRolesAndIndividuals,
                method: 'GET',
                token
            })
            setRolesAndIndividuals(response || [])
            return response
        } catch (error) {
            console.error('Error fetching resource center:', error)
            toast.error(error.response?.data?.message || 'An error occurred while fetching resource center.')
        } finally {
            setLoading(false)
        }
    }


    const fetchFormsCategory = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getFormCategory,
                method: 'GET',
                token
            })
            setFormsCategory(response || [])
            return response
        } catch (error) {
            console.error('Error fetching resource center:', error)
            toast.error(error.response?.data?.message || 'An error occurred while fetching resource center.')
        } finally {
            setLoading(false)
        }
    }

    const createFormCategory = async ({ name, toRoles, includeIndividuals }) => {

        setLoading(true)
        try {
            const formData = new URLSearchParams()

            formData.append('form-name', name)
            formData.append('doc_cat_user_roles_id', JSON.stringify(toRoles))
            formData.append('individualList', JSON.stringify(includeIndividuals))

            const response = await apiRequest({
                url: settingsConfig.saveFormCategory,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            if (response?.message == "This Form category is already added, Please add another.") {
                toast.error(response?.message)
            } else {
                toast.success(response?.message || 'Folder created successfully!')
            }
            fetchFormsCategory()
            return response
        } catch (error) {
            console.error('Error creating folder:', error)
            toast.error(error.response?.data?.message || 'An error occurred while creating folder.')
        } finally {
            setLoading(false)
        }
    }


    const updateFormCategory = async ({ name, toRoles, includeIndividuals, formCategoryId }) => {

        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('form-name', name)
            formData.append('doc_cat_user_roles_id', JSON.stringify(toRoles))
            formData.append('individualList', JSON.stringify(includeIndividuals))
            formData.append('form_cat_id', formCategoryId)

            const response = await apiRequest({
                url: settingsConfig.updateFormCategory,
                method: 'PUT',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })

            toast.success(response?.message || 'Folder created successfully!')
            fetchFormsCategory()
            return response
        } catch (error) {
            console.error('Error creating folder:', error)
            toast.error(error.response?.data?.message || 'An error occurred while creating folder.')
        } finally {
            setLoading(false)
        }
    }


    const fetchForms = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getForms,
                method: 'GET',
                token
            })
            setForms(response || [])
            return response
        } catch (error) {
            console.error('Error fetching resource center:', error)
            toast.error(error.response?.data?.message || 'An error occurred while fetching resource center.')
        } finally {
            setLoading(false)
        }
    }


    const fetchMyForms = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getMyForms,
                method: 'GET',
                token
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setMyForms(response || [])
            } else {
                setMyForms([])
            }
            return response
        } catch (error) {
            console.error('Error fetching resource center:', error)
            toast.error(error.response?.data?.message || 'An error occurred while fetching resource center.')
        } finally {
            setLoading(false)
        }
    }

    const fetchMyFormIndividual = async (id) => {

        setLoading(true)
        try {
            const formData = new URLSearchParams()

            formData.append('form_category_id', id)

            const response = await apiRequest({
                url: settingsConfig.getMyForms,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setMyFormIndividual(response?.data?.typeformList || [])
            } else { }
            return response
        } catch (error) {
            console.error('Error creating folder:', error)
            toast.error(error.response?.data?.message || 'An error occurred while creating folder.')
        } finally {
            setLoading(false)
        }
    }


    const createForm = async ({ name, radioValue, url, embedCode, category, toRoles, includeIndividuals }) => {
        setLoading(true);
        try {
            const formData = new URLSearchParams();

            formData.append('form_name', name);
            formData.append('add_submission_url_type', radioValue === 'url' ? 'URL' : 'embed_code');
            // formData.append('url', radioValue === 'url' ? url : embedCode);
            // if (radioValue === 'url') {
            //     formData.append('form_url', url);
            // } else {
            //     formData.append('embed_code', embedCode);
            // }
            formData.append('form_url', radioValue === 'url' ? url : null);
            formData.append('embed_code', radioValue === 'embed_code' ? embedCode : null);

            formData.append('form_categoryID', category);
            formData.append('form_cat_user_roles_id', JSON.stringify(toRoles));
            formData.append('individualList', JSON.stringify(includeIndividuals));


            const response = await apiRequest({
                url: settingsConfig.saveAndUpdateForm,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            toast.success(response?.message || 'Document created successfully!');
            fetchForms();
            return response;
        } catch (error) {
            console.error('Error creating document:', error);
            toast.error(error.response?.data?.message || 'An error occurred while creating document.');
        } finally {
            setLoading(false);
        }
    };


    const updateForm = async ({ formID, name, radioValue, url, embedCode, category, toRoles, includeIndividuals }) => {
        setLoading(true);
        try {
            const formData = new URLSearchParams();

            formData.append('form_name', name);
            formData.append('add_submission_url_type', radioValue === 'url' ? 'URL' : 'EMBED');

            // if (radioValue === 'url') {
            //     formData.append('form_url', url);
            // } else {
            //     formData.append('embed_code', embedCode);
            // }

            formData.append('form_url', radioValue === 'url' ? url : null);
            formData.append('embed_code', radioValue === 'embedCode' ? embedCode : null);

            // formData.append('icon', icon || '');
            formData.append('form_categoryID', category);
            formData.append('form_cat_user_roles_id', JSON.stringify(toRoles));
            formData.append('individualList', JSON.stringify(includeIndividuals));
            formData.append('formID', formID);


            const response = await apiRequest({
                url: settingsConfig.saveAndUpdateForm,
                method: 'PUT',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            toast.success(response?.message || 'Document updated successfully!');
            fetchForms();
            return response;
        } catch (error) {
            console.error('Error updating document:', error);
            toast.error(error.response?.data?.message || 'An error occurred while updating document.');
        } finally {
            setLoading(false);
        }
    };

    const deleteFormCategory = async (formCategoryID) => {
        setLoading(true);
        const formBody = new URLSearchParams();
        formBody.append('form_categoryID', formCategoryID);

        try {
            const response = await apiRequest({
                url: settingsConfig.deleteFormCategory,
                method: 'DELETE',
                token,
                data: formBody,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            if (response?.messageType === 'warning') {
                toast.error(response?.message)
            }
            else {
                toast.success(response?.message)
            }
            fetchFormsCategory()
            return response
        } catch (error) {
            console.error('Error deleting region:', error)
            toast.error(error?.response?.data?.message)
        } finally {
            setLoading(false)
        }
    }

    const deleteForm = async (formID) => {
        setLoading(true)
        const formBody = new URLSearchParams();
        formBody.append('formID', formID);


        try {
            const response = await apiRequest({
                url: settingsConfig.deleteForm,
                method: 'DELETE',
                token,
                data: formBody,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            toast.success(response?.message)
            fetchForms()
            return response
        } catch (error) {
            console.error('Error deleting region:', error)
            toast.error(error?.response?.data?.message)
        } finally {
            setLoading(false)
        }
    }



    const values = {
        loading,
        rolesAndIndividuals,
        formsCategory,
        forms,
        myforms,
        documentRolesAndIndividuals,
        myFormIndividual,
        fetchRolesAndIndividuals,
        fetchFormsCategory,
        createFormCategory,
        updateFormCategory,
        fetchForms,
        createForm,
        updateForm,
        deleteFormCategory,
        deleteForm,
        fetchMyForms,
        fetchMyFormIndividual,
        // fetchDocumentRolesAndIndividuals,
        setLoading
    }

    return <FormsContext.Provider value={values}>{children}</FormsContext.Provider>
}

export { FormsContext, FormsProvider }
