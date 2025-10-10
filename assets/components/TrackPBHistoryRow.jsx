import React from 'react';
import Tippy from '@tippyjs/react';
import '../styles/trackPbHistoryRow.css'; // Ajoute les styles séparés ici si tu préfères
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';


function TrackPBHistoryRow({ personalBest, nbLaps  }) {
  const rowClass = `track-pb-history-row border-gradient`;

  return (
    <div className={rowClass} style={{ gridTemplateColumns: `0.5fr 0.5fr repeat(${nbLaps}, 0.5fr)` }}>
      <div className="track-pb-item">
        <a href={`/dashboard/${personalBest.user.username}`}>{personalBest.user.username}</a>
      </div>
      <div className="track-pb-item track-time">
        {formatTime(personalBest.time, false)}
      </div>
      {personalBest.splits.map((split, index) => (
        <div key={index} className="track-pb-item">
          {formatTime(split.time, true)}
        </div>
      ))}
        
    </div>
    );
}

export default TrackPBHistoryRow;

function formatTime(totalMs, isASplit) {
    const minutes = Math.floor(totalMs / 60000);
    const seconds = Math.floor((totalMs % 60000) / 1000);
    const milliseconds = totalMs % 1000;

    const paddedMinutes = String(minutes).padStart(2, '0');
    const paddedSeconds = String(seconds).padStart(2, '0');
    const paddedMilliseconds = String(milliseconds).padStart(3, '0');

    if(isASplit)
    {
      return `${paddedSeconds}.${paddedMilliseconds}`;
    } else {
      return `${paddedMinutes}:${paddedSeconds}.${paddedMilliseconds}`;
    }
}