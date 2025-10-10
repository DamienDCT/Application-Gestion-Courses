import React, { useEffect, useState, useContext } from 'react';
import PBList from './PBList';
import AmountPBSubscribed from './AmountPBSubscribed';
import { fetchAmountPB } from '../api/ApiPersonalBest.js';
import '../styles/UserDashboard.css'; // Assurez-vous d'avoir ce fichier CSS pour les styles
import UserMainStats from './UserMainStats.jsx';
import MultipleStats from './MultipleStats.jsx';
import { PageTitleContext } from '../context/PageTitleContext';

function UserDashboard() {
  const [userData, setUserData] = useState(null);
  const [error, setError] = useState(null);
  const [amountPB, setAmountPB] = useState(null);
  const [isCurrentUser, setIsCurrentUser] = useState(null);

  const { setPageTitle } = useContext(PageTitleContext);

  const path = window.location.pathname; 
  const parts = path.split('/');        
  const username = parts[2] || null;

  // Obtenir le pseudo depuis l'URL actuelle
  useEffect(() => {
    fetch(`/api/dashboard/${username || ''}`)
      .then(res => {
        if (!res.ok) throw new Error('Utilisateur non trouvé');
        return res.json();
      })
      .then(data => {
        setUserData(data.user);
        setIsCurrentUser(data.isCurrentUser);
        setPageTitle(data.user.username);
      })
      .catch(err => setError(err.message));
  }, []);

  useEffect(() => {
    fetchAmountPB(username)
      .then(data => {
        setAmountPB(data.amountPB);
      })
      .catch(err => setError(err.message + " dans UserDashboard.jsx"));
  }, []);

  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!userData) return <p>Chargement...</p>;

  return (
    <>
      <UserMainStats />

      <PBList username={userData.username} userId={parseInt(userData.id)} isCurrentUser={isCurrentUser}/>
      <MultipleStats />
      {/* <AmountPBSubscribed amountPB={amountPB} /> */}
    </>
  );
}

export default UserDashboard;