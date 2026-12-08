import React from 'react';
import '../styles/navbar.css';
import Tippy from '@tippyjs/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faFlag, faUser, faArrowRightArrowLeft, faClock, faUsers, faSignsPost } from '@fortawesome/free-solid-svg-icons';

function Navbar({ isUserAdmin }) {
  return (
    <div className="nav-bar">
      <div className="nav-content">
        <div className="nav-items-container">
          <Tippy content="Tableau de bord" placement='right'>
            <a href="/dashboard" className="navbar-logo-grow">
              <FontAwesomeIcon icon={faHome} color="white" size="lg"/>
            </a>
          </Tippy>
          <Tippy content="Courses" placement='right'>
            <a href="/tracks" className="navbar-logo-grow">
              <FontAwesomeIcon icon={faFlag} color="white" size="lg"/>
            </a>
          </Tippy>
          <Tippy content="Comparer" placement='right'>
            <a href="/compare" className="navbar-logo-rotate">
              <FontAwesomeIcon icon={faArrowRightArrowLeft} color="white" size="lg"/>
            </a>
          </Tippy>
          <Tippy content="Profil" placement='right'>
            <a href="/profile" className="navbar-logo-grow">
              <FontAwesomeIcon icon={faUser} color="white" size="lg"/>
            </a>
          </Tippy>
          { isUserAdmin && (
            <div className="nav-items-admin">
              <Tippy content="Liste des temps" placement='right'>
                <a href="/admin/list/personal-best" className="navbar-logo-grow">
                  <FontAwesomeIcon icon={faClock} color="white" size="lg"/>
                </a>
              </Tippy>
              <Tippy content="Liste des utilisateurs" placement='right'>
                <a href="/admin/list/users" className="navbar-logo-grow">
                  <FontAwesomeIcon icon={faUsers} color="white" size="lg"/>
                </a>
              </Tippy>
              <Tippy content="Liste des courses" placement='right'>
                <a href="/" className="navbar-logo-grow">
                  <FontAwesomeIcon icon={faSignsPost} color="white" size="lg"/>
                </a>
              </Tippy>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Navbar;
