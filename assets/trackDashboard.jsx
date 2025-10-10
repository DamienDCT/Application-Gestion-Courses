import React from 'react';
import { createRoot } from 'react-dom/client';
import TrackDashboard from './components/TrackDashboard.jsx';
import { PageTitleProvider } from './context/PageTitleContext.js';
import App from './components/App.jsx';

const root = createRoot(document.getElementById('root'));
root.render(
    <PageTitleProvider>
        <App component={<TrackDashboard />} />
    </PageTitleProvider>
);