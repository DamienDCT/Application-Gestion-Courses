import React, { useEffect, useState, useContext } from 'react';
import PBList from './PBList';
import AmountPBSubscribed from './AmountPBSubscribed';
import { fetchAmountPB } from '../api/ApiPersonalBest.js';
import '../styles/UserDashboard.css'; // Assurez-vous d'avoir ce fichier CSS pour les styles
import UserMainStats from './UserMainStats.jsx';
import MultipleStats from './MultipleStats.jsx';
import { PageTitleContext } from '../context/PageTitleContext';
import { API_BASE, getPathParts } from '../context.js';

function UserDashboard() {
  const [userData, setUserData] = useState(null);
  const [error, setError] = useState(null);
  const [amountPB, setAmountPB] = useState(null);
  const [isCurrentUser, setIsCurrentUser] = useState(null);
  const [userPreferences, setUserPreferences] = useState(null);
  const [statistics, setStatistics] = useState(null);

  const { setPageTitle } = useContext(PageTitleContext);


  // "/dashboard"          -> ['dashboard']            -> pas de pseudo
  // "/dashboard/zerkoys"  -> ['dashboard', 'zerkoys'] -> "zerkoys"
  const parts = getPathParts();
  const username = parts[1] || null;

  // Obtenir le pseudo depuis l'URL actuelle
  useEffect(() => {
    fetch(`${API_BASE}/api/dashboard/${username || ''}`)
      .then(res => {
        if (!res.ok) throw new Error('Utilisateur non trouvé');
        return res.json();
      })
      .then(data => {
        setUserData(data.user);
        setIsCurrentUser(data.isCurrentUser);
        setPageTitle(data.user.username);
        setUserPreferences(data.user.preferences);
        setStatistics(data.user.statistics);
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
      <UserMainStats userPreferences={userPreferences} bestTrack={statistics.bestTrack} />

      <PBList username={userData.username} userId={parseInt(userData.id)} isCurrentUser={isCurrentUser}/>
      <MultipleStats userPreferences={userPreferences} statistics={statistics} />
      {/* <AmountPBSubscribed amountPB={amountPB} /> */}
    </>
  );
}

export default UserDashboard;