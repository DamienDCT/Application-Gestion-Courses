import React from 'react';
import { createRoot } from 'react-dom/client';
import { PageTitleProvider } from './context/PageTitleContext.js';
import App from './components/App.jsx';
import CompareDashboard from './components/CompareDashboard.jsx';

const root = createRoot(document.getElementById('root'));
root.render(
    <PageTitleProvider>
        <App component={<CompareDashboard />} />
    </PageTitleProvider>
);