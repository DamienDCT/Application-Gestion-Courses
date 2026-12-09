import React, { memo } from 'react';
import Tippy from '@tippyjs/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import PBRank from './utils/PBRank';
import '../styles/PBRow.css';

const DEFAULT_TRACK_SPRITE = '/uploads/sprites/trackExample.png';

function PBRow({ pb, isOdd }) {
  const rowClass = `pb-row border-gradient-reverse-${isOdd ? 'odd' : 'even'}`;

  return (
    <div className={rowClass}>
      <div className="pb-image">
        <img
          src={pb.track.trackSprite || DEFAULT_TRACK_SPRITE}
          alt="Track sprite"
          loading="lazy"
          decoding="async"
        />
        <div className="pb-track-name">{pb.track.name}</div>
      </div>

      <div className="pb-user">
        <div className="pb-img-wrapper">
          <Tippy content={pb.characterName || 'Inconnu'}>
            <img src={pb.characterSprite} alt="Character sprite" className="pb-character-sprite" />
          </Tippy>
        </div>
        <Tippy content={pb.kartName || 'Inconnu'}>
          <div className="pb-img-wrapper pb-kart-img-wrapper">
            <img src={pb.kartSprite} alt="Kart sprite" className="pb-kart-sprite" />
          </div>
        </Tippy>
        <div className="pb-detail">{pb.username || pb.user?.username || 'Inconnu'}</div>
      </div>

      <div className="pb-detail">
        <PBRank rank={pb.rank} statut={pb.statut} />
      </div>
      <div className="pb-detail">{pb.formatTime()}</div>
      <div className="pb-detail">
        <Tippy content="Voir les temps de cette course">
          <a href={`/dashboard/track/${pb.track.id}`} className="pb-track-forward border-gradient">
            <FontAwesomeIcon icon={faArrowRight} color="white" size="lg" />
          </a>
        </Tippy>
      </div>
    </div>
  );
}

export default memo(PBRow);