import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import Student from './Student.jsx';
import Host from './Host.jsx';

const isHost = /^\/(host|results)/.test(window.location.pathname);
createRoot(document.getElementById('root')).render(isHost ? <Host /> : <Student />);
