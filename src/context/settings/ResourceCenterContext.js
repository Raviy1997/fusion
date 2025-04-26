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
    folders: [],
    documents: [],
    documentRolesAndIndividuals: [],
    fetchRolesAndIndividuals: () => Promise.resolve(),
    fetchFolders: () => Promise.resolve(),
    createFolder: () => Promise.resolve(),
    updateFolder: () => Promise.resolve(),
    fetchDocumemts: () => Promise.resolve(),
    createDocument: () => Promise.resolve(),
    updateDocument: () => Promise.resolve(),
    deleteFolder: () => Promise.resolve(),
    deleteDocument: () => Promise.resolve(),

    // fetchDocumentRolesAndIndividuals: () => Promise.resolve(),

    setLoading: () => { }
}

const ResourceCenterContext = createContext(defaultProvider)

const ResourceCenterProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [rolesAndIndividuals, setRolesAndIndividuals] = useState([])
    const [documentRolesAndIndividuals, setDocumentRolesAndIndividuals] = useState([])
    const [folders, setFolders] = useState([])
    const [documents, setDocuments] = useState([])

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchRolesAndIndividuals = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getRoleAndIndividual,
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


    const fetchFolders = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getResourceCenterFolders,
                method: 'GET',
                token
            })
            setFolders(response || [])
            return response
        } catch (error) {
            console.error('Error fetching resource center:', error)
            toast.error(error.response?.data?.message || 'An error occurred while fetching resource center.')
        } finally {
            setLoading(false)
        }
    }

    const createFolder = async ({ name, toRoles, includeIndividuals }) => {

        setLoading(true)
        try {
            const formData = new URLSearchParams()

            formData.append('folder-name', name)
            formData.append('doc_cat_user_roles_id', JSON.stringify(toRoles))
            formData.append('individualList', JSON.stringify(includeIndividuals))

            const response = await apiRequest({
                url: settingsConfig.saveResourceCenterFolder,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })

            toast.success(response?.message || 'Folder created successfully!')
            fetchFolders()
            return response
        } catch (error) {
            console.error('Error creating folder:', error)
            toast.error(error.response?.data?.message || 'An error occurred while creating folder.')
        } finally {
            setLoading(false)
        }
    }


    const updateFolder = async ({ name, toRoles, includeIndividuals, categoryId }) => {

        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('folder-name', name)
            formData.append('doc_cat_user_roles_id', JSON.stringify(toRoles))
            formData.append('individualList', JSON.stringify(includeIndividuals))
            formData.append('doc_cat_id', categoryId)

            const response = await apiRequest({
                url: settingsConfig.updateResourceCenterFolder,
                method: 'PUT',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })

            toast.success(response?.message || 'Folder created successfully!')
            fetchFolders()
            return response
        } catch (error) {
            console.error('Error creating folder:', error)
            toast.error(error.response?.data?.message || 'An error occurred while creating folder.')
        } finally {
            setLoading(false)
        }
    }


    const fetchDocumemts = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getDocuments,
                method: 'GET',
                token
            })
            setDocuments(response || [])
            return response
        } catch (error) {
            console.error('Error fetching resource center:', error)
            toast.error(error.response?.data?.message || 'An error occurred while fetching resource center.')
        } finally {
            setLoading(false)
        }
    }

    // const fetchDocumentRolesAndIndividuals = async () => {
    //     setLoading(true)
    //     try {
    //         const response = await apiRequest({
    //             url: settingsConfig.getDocumentRolesAndIndividuals,
    //             method: 'GET',
    //             token
    //         })
    //         setDocumentRolesAndIndividuals(response || [])
    //         return response
    //     } catch (error) {
    //         console.error('Error fetching resource center:', error)
    //         toast.error(error.response?.data?.message || 'An error occurred while fetching resource center.')
    //     } finally {
    //         setLoading(false)
    //     }
    // }


    const createDocument = async ({ name, radioValue, url, embedCode, icon, folder, toRoles, includeIndividuals }) => {
        setLoading(true);
        try {
            const formData = new URLSearchParams();

            formData.append('documentName', name);
            formData.append('add_doc_url_type', radioValue === 'url' ? 'URL' : 'EMBED');
            // formData.append('url', radioValue === 'url' ? url : embedCode);
            if (radioValue === 'url') {
                formData.append('url', url);
            } else {
                formData.append('embed_code', embedCode);
            }

            formData.append('icon', icon || '');
            formData.append('documenation_folder_category_ID', folder);
            formData.append('doc_cat_user_roles_id', JSON.stringify(toRoles));
            formData.append('individualList', JSON.stringify(includeIndividuals));
            const response = await apiRequest({
                url: settingsConfig.saveAndUpdateDocument,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            toast.success(response?.message || 'Document created successfully!');
            fetchDocumemts();
            return response;
        } catch (error) {
            console.error('Error creating document:', error);
            toast.error(error.response?.data?.message || 'An error occurred while creating document.');
        } finally {
            setLoading(false);
        }
    };


    const updateDocument = async ({ documentID, name, radioValue, url, embedCode, icon, folder, toRoles, includeIndividuals }) => {
        setLoading(true);
        try {
            const formData = new URLSearchParams();

            formData.append('documentName', name);
            formData.append('add_doc_url_type', radioValue === 'url' ? 'URL' : 'EMBED');

            if (radioValue === 'url') {
                formData.append('url', url);
            } else {
                formData.append('embed_code', embedCode);
            }

            formData.append('icon', icon || '');
            formData.append('documenation_folder_category_ID', folder);
            formData.append('doc_cat_user_roles_id', JSON.stringify(toRoles));
            formData.append('individualList', JSON.stringify(includeIndividuals));
            formData.append('documentID', documentID);


            const response = await apiRequest({
                url: settingsConfig.saveAndUpdateDocument,
                method: 'PUT',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            toast.success(response?.message || 'Document updated successfully!');
            fetchDocumemts();
            return response;
        } catch (error) {
            console.error('Error updating document:', error);
            toast.error(error.response?.data?.message || 'An error occurred while updating document.');
        } finally {
            setLoading(false);
        }
    };


    const deleteFolder = async (docCategoryID) => {
        setLoading(true);
        const formBody = new URLSearchParams();
        formBody.append('doc_cat_id', docCategoryID);

        try {
            const response = await apiRequest({
                url: settingsConfig.deleteFolder,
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
            fetchFolders()
            return response
        } catch (error) {
            console.error('Error deleting region:', error)
            toast.error(error?.response?.data?.message)
        } finally {
            setLoading(false)
        }
    }

    const deleteDocument = async (documentID) => {
        setLoading(true)
        const formBody = new URLSearchParams();
        formBody.append('documentID', documentID);


        try {
            const response = await apiRequest({
                url: settingsConfig.deleteDocument,
                method: 'DELETE',
                token,
                data: formBody,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            toast.success(response?.message)
            fetchDocumemts()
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
        folders,
        documents,
        documentRolesAndIndividuals,
        fetchRolesAndIndividuals,
        fetchFolders,
        createFolder,
        updateFolder,
        fetchDocumemts,
        createDocument,
        updateDocument,
        deleteFolder,
        deleteDocument,

        // fetchDocumentRolesAndIndividuals,
        setLoading
    }

    return <ResourceCenterContext.Provider value={values}>{children}</ResourceCenterContext.Provider>
}

export { ResourceCenterContext, ResourceCenterProvider }
