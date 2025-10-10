import React, { useEffect, useState, useContext } from 'react';
import { fetchTrack } from '../api/ApiTrack.js';
import { checkUserConnected } from '../api/ApiUser.js';
import TrackPBHistory from './TrackPBHistory.jsx';
import TrackChart from './TrackChart.jsx';
import { PageTitleContext } from '../context/PageTitleContext.js';
import TrackSpriteWide from './TrackSpriteWide.jsx';
import WRWidget from './WRWidget.jsx';
import CupWidget from './CupWidget.jsx';

function TrackDashboard() {
  const [track, setTrack] = useState(null);
  const [userConnected, setUserConnected] = useState(false);
  const [error, setError] = useState(null);

  const id = document.getElementById('root')?.dataset.id;

    const { setPageTitle } = useContext(PageTitleContext);

    useEffect(() => {
        fetchTrack(id)
          .then(track => {
            
              setTrack(track);
              setPageTitle(track.trackName);
          })
          .catch(err => setError(err.message));
    }, [id]);

    useEffect(() => {
      checkUserConnected().then(data => {
        setUserConnected(data);
      }).catch(err => setError(err.message));
    }, []);


  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!track) return <p>Chargement...</p>;


  return (
    <>
      {/* Affiche d’autres infos du dashboard ici */}
      <TrackSpriteWide />
      <WRWidget />
      <CupWidget />
      <TrackChart weeklyPBs={track.personalBests} trackName={track.trackName} />
      <TrackPBHistory id={id} track={track} />
    </>
  );
}

export default TrackDashboard;