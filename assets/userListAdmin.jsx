import React from 'react';
import { createRoot } from 'react-dom/client';
import { PageTitleProvider } from './context/PageTitleContext.js';
import App from './components/App.jsx';
import UserListAdmin from './components/admin/UserListAdmin.jsx';

const root = createRoot(document.getElementById('root'));
root.render(
    <PageTitleProvider>
        <App component={<UserListAdmin />} />
    </PageTitleProvider>
);