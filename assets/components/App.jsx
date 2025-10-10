import React, { useContext, useEffect, useState } from 'react';
import Navbar from './Navbar.jsx';
import { PageTitleContext } from '../context/PageTitleContext';
import '../styles/app.css';
import '../styles/fonts.css';
import 'tippy.js/dist/tippy.css';


function App({ component }) {
  const { pageTitle } = useContext(PageTitleContext);
  
  const [isUserAdmin, setIsUserAdmin] = useState(false);

  useEffect(() => {
    fetch('/api/verify-connection/user/')
     .then(res => {
        if (!res.ok) throw new Error('Utilisateur non trouvé');
        return res.json();
      })
    .then((data) => {
      setIsUserAdmin(data.isUserAdmin);
      console.log(data);
    }).catch((err) => console.error(err.message));
  },[]);

  return (
    <div className="app-wrapper border-gradient-base">
      <Navbar isUserAdmin={isUserAdmin}/>
      <div className="app-content">
        <div className="page-title-wrapper">
          {pageTitle && <span className="page-title">./{pageTitle}</span>}
        </div>
        <div className="content-area">
          {component}
        </div>
      </div>
    </div>
  );
}

export default App;