import React from 'react';
import Tippy from '@tippyjs/react';
import '../../styles/admin/PBRowAdmin.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight, faBan } from '@fortawesome/free-solid-svg-icons';
import PBRank from '../utils/PBRank';

function PBRowAdmin({ pb, isOdd, openEditModal, isSelected = false, onToggleSelect = () => {} }) {
  const rowClass = `pb-admin-row border-gradient-reverse-${isOdd ? 'odd' : 'even'}`;

  const rowStatutClass = `row-statut ${pb.statut}`

  const getPbStatut = (statut) => {
    switch (statut) {
      case "approved":
        return "Validé";
      case "pending":
        return "En attente";
      case "refused":
        return "Refusé";
      default:
        return "Non défini";
    }
  }


  return (
    <div className={rowClass}>
      <div className="pb-admin-select">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onToggleSelect(pb.id)}
          aria-label="Sélectionner ce temps"
        />
      </div>
      <div className="pb-admin-image">
        <div className="pb-admin-track-name">{pb.track.name}</div>
      </div>
      <div className="pb-admin-user">
        <div className="pb-admin-detail">{pb.username || pb.user?.username || 'Inconnu'}</div>
      </div>
      <div className="pb-admin-detail">
        <PBRank rank={pb.rank} statut={pb.statut} />
      </div>
      <div className="pb-admin-detail">{pb.formatTime()}</div>
      <div className="pb-admin-detail">
        <div className={rowStatutClass}>
          {getPbStatut(pb.statut)}
        </div>
      </div>
      <div className="pb-admin-forward-container">
        <Tippy content="Modifier ce temps">
          <a onClick={openEditModal} className="pb-admin-track-forward">
            <FontAwesomeIcon icon={faChevronRight} color="white" size="2x" />
          </a>
        </Tippy>
      </div>
    </div>
  );
}

export default PBRowAdmin;