import React, { memo } from 'react';
import Tippy from '@tippyjs/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBan, faHourglassHalf, faXmark } from '@fortawesome/free-solid-svg-icons';
import '../../styles/utils/pbRank.css';
// faXmark = FA6. En FA5, utilise faTimes.

const PODIUM_SUFFIX = { 1: 'er', 2: 'ème', 3: 'ème' };

const STATUS_DISPLAY = {
  pending:  { icon: faHourglassHalf, label: 'En attente' },
  refused:  { icon: faXmark,         label: 'Refusé' },
  obsolete: { icon: faBan,           label: 'Obsolète' },
};

function PBRank({ rank, statut }) {
  if (rank == null) {
    const { icon, label } = STATUS_DISPLAY[statut] ?? STATUS_DISPLAY.obsolete;
    return (
      <Tippy content={label}>
        <span role="img" aria-label={label}>
          <FontAwesomeIcon icon={icon} color="white" size="lg" />
        </span>
      </Tippy>
    );
  }

  const suffix = PODIUM_SUFFIX[rank];
  if (suffix) {
    return (
      <span className={`mk-rank mk-rank--${rank}`}>
        {rank}<sup>{suffix}</sup>
      </span>
    );
  }

  return <>#{rank}</>;
}

export default memo(PBRank);