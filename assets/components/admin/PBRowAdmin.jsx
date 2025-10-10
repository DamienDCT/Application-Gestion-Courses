import React from 'react';
import Tippy from '@tippyjs/react';
import '../../styles/admin/PBRowAdmin.css'; // Ajoute les styles séparés ici si tu préfères
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight, faBan } from '@fortawesome/free-solid-svg-icons';

function PBRowAdmin({ pb, isOdd  }) {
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
      <div className="pb-admin-image">
        {/* <img src={pb.track.trackSprite || '/uploads/sprites/trackExample.png'} alt="Track sprite" /> */}
        <div className="pb-admin-track-name">{pb.track.name}</div>
      </div>
      <div class="pb-admin-user">
        <div className="pb-admin-detail">{pb.username || pb.user?.username || 'Inconnu'}</div>
      </div>
      <div className="pb-admin-detail">
        {pb.rank === null ? 
          <Tippy content="Obsolète">  
            <FontAwesomeIcon icon={faBan} color="white" size="lg" />
          </Tippy>
          : 
          '#' + pb.rank
          }
      </div>
      <div className="pb-admin-detail">{pb.formatTime()}</div>
      <div className="pb-admin-detail">
        <div className={rowStatutClass}>
          {getPbStatut(pb.statut)}
        </div>
      </div>
      <div className="pb-admin-forward-container">
        <Tippy content="Modifier ce temps">
          <a href={`/dashboard/track/${pb.track.id}`} className="pb-admin-track-forward">
            <FontAwesomeIcon icon={faChevronRight} color="white" size="2x" />
          </a>
        </Tippy>
      </div>
    </div>
  );
}

export default PBRowAdmin;