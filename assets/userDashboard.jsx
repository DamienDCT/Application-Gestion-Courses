import React from 'react';
import { createRoot } from 'react-dom/client';
import UserDashboard from './components/UserDashboard.jsx';
import App from './components/App.jsx';
import { PageTitleProvider } from './context/PageTitleContext';


const root = createRoot(document.getElementById('root'));
root.render(
    <PageTitleProvider>
        <App component={<UserDashboard />} />
    </PageTitleProvider>
);