import React, { useEffect, useState, useContext } from 'react';
import { fetchTracks } from '../api/ApiTrack.js';
import '../styles/trackList.css'; // Assurez-vous d'avoir ce fichier CSS pour les styles
import TrackRow from './TrackRow.jsx';
import { PageTitleContext } from '../context/PageTitleContext.js';

function TrackList() {
  const [tracks, setTracks] = useState([]);

  const { setPageTitle } = useContext(PageTitleContext);

  setPageTitle("liste_des_courses")

  useEffect(() => {
    fetchTracks().then(setTracks);
  }, []);

  return (
    <div className="track-list-container border-gradient">
      <div className="top-bar">
        <div className="pb-filters">

        </div>
      </div>

      <div className="track-list-header">
        <span className="track-column-title">Track</span>
        <span className="track-column-title">Temps personnel</span>
        <span className="track-column-title">Meilleur temps</span>
        <span className="track-column-title">Coupe</span>
        <span className="track-column-title"></span>
      </div>

      <div className="track-list">

        <div className="track-list">
          {tracks && tracks.map((track, index) => (
            <TrackRow key={track.id} track={track} isOdd={index % 2 === 1} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default TrackList;