import React, { useState } from 'react';
import Tippy from '@tippyjs/react';
import '../../styles/admin/userRow.css'; // Ajoute les styles séparés ici si tu préfères
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faPencil } from '@fortawesome/free-solid-svg-icons';
import Modal from '../Modal';
import UserEdit from './UserEdit';


function UserRow({ user, isOdd, onUserEdited = {}  }) {
  const rowClass = `user-row border-gradient-reverse-${isOdd ? 'odd' : 'even'}`;
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className={rowClass}>
        <div className="user-image">
            { user.id }
        </div>
        <div className="user-detail">{ user.username }</div>
        <div className="user-detail">{ user.email }</div>
        <div className="user-preferences">
            <div className="img-gradient user-character">
                {user.preferredCharacter !== null && (
                    <Tippy content={user.preferredCharacter.name}>
                        <img src={user.preferredCharacter.spritePath} alt="Character sprite" />
                    </Tippy>
                )}            
                

                {/* TODO mettre un default.png */}
            </div>
            <div className="img-gradient user-kart">
                {user.preferredKart !== null && (
                    <Tippy content={user.preferredKart.name}>
                        <img src={user.preferredKart.spritePath} alt="Kart sprite" />
                    </Tippy>
                )}
            </div>
        </div>
        <div className="user-link">
            <Tippy content="Modifier un utilisateur">
                <div className="user-edit border-gradient" onClick={() => setModalOpen(true)}>
                    <FontAwesomeIcon icon={faPencil} color="white" size="lg" />
                </div>

            </Tippy>
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
                {/* <PersonalBestAjouter tracks={tracks} onSuccess={() => { setModalOpen(false); reloadPBs(); } } /> */}
                <UserEdit user={user} onSuccess={() => { setModalOpen(false); onUserEdited();} }/>
            </Modal>
        </div>
    </div>
    );
}

export default UserRow;