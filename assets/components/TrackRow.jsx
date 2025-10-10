import React from 'react';
import Tippy from '@tippyjs/react';
import '../styles/trackRow.css'; // Ajoute les styles séparés ici si tu préfères
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';


function TrackRow({ track, isOdd  }) {
  const rowClass = `track-row border-gradient`;

  return (
    <div className={rowClass}>
        <div className="track-image">
            <img src={track.trackSprite || '/uploads/sprites/trackExample.png'} alt="Track sprite" />
            <div className="track-name">{track.trackName}</div>
        </div>
        <div className="track-detail">05:12:152</div>
        <div className="track-detail">05:12:152</div>
        <div className="track-cup">
            <img src={'/uploads/sprites/cups/shroom_cup.png'} alt="Cup sprite" />
        </div>
        <div className="track-detail">
            <Tippy content="Voir les temps de cette course">
                <a href={`/dashboard/track/${track.id}`} className="track-forward border-gradient">
                    <FontAwesomeIcon icon={faArrowRight} color="white" size="2x" />
                </a>
            </Tippy>
        </div>
    </div>
    );
}

export default TrackRow;