// src/context/AppProvider.js

import React from 'react'
import { AuthProvider } from './authentication/AuthContext'
import { AnnouncementProvider } from './settings/AnnouncementContext'
import { FusionAddressProvider } from './settings/FusionAddressContext'
import { NotificationProvider } from './settings/NotificationContext'

const AppProvider = ({ children }) => {
    return (
        <AuthProvider>
            <AnnouncementProvider>
                <FusionAddressProvider>
                    <NotificationProvider>
                        {children}
                    </NotificationProvider>
                </FusionAddressProvider>
            </AnnouncementProvider>
        </AuthProvider >
    )
}

export default AppProvider
