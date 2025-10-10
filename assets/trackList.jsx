import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './components/App.jsx';
import { PageTitleProvider } from './context/PageTitleContext';
import TrackList from './components/TrackList.jsx';


const root = createRoot(document.getElementById('root'));
root.render(
    <PageTitleProvider>
        <App component={<TrackList />} />
    </PageTitleProvider>
);