import React, { useContext, useEffect, useState } from 'react';
import PBList from './PBList';
import UserMainStats from './UserMainStats.jsx';
import MultipleStats from './MultipleStats.jsx';
import { PageTitleContext } from '../context/PageTitleContext';
import { API_BASE, getPathParts } from '../context.js';
import '../styles/UserDashboard.css';

function UserDashboard() {
  const [dashboard, setDashboard] = useState(null); // { user, isCurrentUser }
  const [error, setError] = useState(null);
  const { setPageTitle } = useContext(PageTitleContext);

  // "/dashboard" -> pas de pseudo | "/dashboard/zerkoys" -> "zerkoys"
  const username = getPathParts()[1] || null;

  useEffect(() => {
    const controller = new AbortController();
    setError(null);

    fetch(`${API_BASE}/api/dashboard/${username || ''}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(res.status === 404 ? 'Utilisateur non trouvé' : 'Erreur de chargement du tableau de bord');
        }
        return res.json();
      })
      .then((data) => {
        setDashboard({ user: data.user, isCurrentUser: data.isCurrentUser });
        setPageTitle(data.user.username);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      });

    return () => controller.abort();
    // setPageTitle volontairement hors deps (voir répercussions)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!dashboard) return <p>Chargement...</p>;

  const { user, isCurrentUser } = dashboard;
  const { preferences, statistics } = user;

  return (
    <>
      <UserMainStats userPreferences={preferences} bestTrack={statistics?.bestTrack} />
      <PBList username={user.username} isCurrentUser={isCurrentUser} />
      <MultipleStats userPreferences={preferences} statistics={statistics} />
      {/* <AmountPBSubscribed /> : à réactiver en laissant le composant charger son compteur lui-même */}
    </>
  );
}

export default UserDashboard;