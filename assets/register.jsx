import React from 'react';
import { createRoot } from 'react-dom/client';
import SignUpForm from './components/SignUpForm';

const root = createRoot(document.getElementById('root'));
root.render(<SignUpForm />);