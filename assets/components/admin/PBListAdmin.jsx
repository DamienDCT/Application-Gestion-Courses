import React, { useEffect, useState } from 'react';
import { fetchPersonalBestsAdmin, fetchPersonalBestsByUser, bulkUpdatePersonalBestsStatut } from '../../api/ApiPersonalBest.js';
import { fetchMatchingTracks, fetchTracks } from '../../api/ApiTrack.js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCirclePlus, faChevronDown } from '@fortawesome/free-solid-svg-icons';
import DropdownButton from '../DropdownButton.jsx';
import Modal from '../Modal.jsx';
import PersonalBestAjouter from '../PersonalBestAjouter.jsx';
import Pagination from '../Pagination.jsx';
import '../../styles/admin/pbListAdmin.css';
import PBRowAdmin from './PBRowAdmin.jsx';
import InputDropdown from '../InputDropdown.jsx';
import { fetchMatchingUsers } from '../../api/ApiUser.js';
import PBEditAdmin from './PBEditAdmin.jsx';
import Checkbox from '../Checkbox.jsx';
import Swal from 'sweetalert2';

function PBListAdmin({ username, userId, isCurrentUser }) {
  const [personalBests, setPersonalBests]               = useState(null);
  const [error, setError]                               = useState(null);
  const [sortBy, setSortBy]                             = useState('temps');
  const [loading, setLoading]                           = useState(false);

  const [userSuggestions, setUserSuggestions] = useState(null);
  const [usernameFilter, setUsernameFilter]   = useState("");

  // Filter tracks
  const [tracks, setTracks] = useState(null);
  const [trackFilters, setTrackFilters]                 = useState([]);
  const [trackFilterMatch, setTrackFilterMatch]         = useState("");
  const [trackFilterSelection, setTrackFilterSelection] = useState("");

  // Filter show pending
  const [showOnlyPending, setShowOnlyPending] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Gestion du pb à modifier (popup)
  const [editingPb, setEditingPb] = useState(null);

  // Sélection multiple
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkLoading, setBulkLoading] = useState(false);

  const allSelected  = !!personalBests && personalBests.length > 0 && selectedIds.length === personalBests.length;
  const someSelected = selectedIds.length > 0 && !allSelected;

  function updateTrackFilters(data) {
    return data.map(value => ({
      dropdownValue: value.username,
      dropdownLabel: value.username
    }));
  }
  
  const limitByPage = 14;

  const filters = [
    {
      'dropdownValue': 'temps',
      'dropdownLabel' : null,
    },
    {
      'dropdownValue': 'nom',
      'dropdownLabel' : 'Nom de la course',
    },
    {
      'dropdownValue': 'rank',
      'dropdownLabel': null,
    }
  ]



  const toggleOne = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(personalBests.map(pb => pb.id));
    }
  };

  const handleBulkStatut = async (statut) => {
    if (selectedIds.length === 0 || bulkLoading) return;

    const label = statut === 'approved' ? 'accepter' : 'refuser';

    const isRefuse = label === 'refuser'; // adapte selon la valeur réelle de ta variable `label`

    const confirm = await Swal.fire({
      title: 'Confirmation',
      text: `Voulez-vous vraiment ${label} ${selectedIds.length} temps ?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Oui',
      cancelButtonText: 'Annuler',
      reverseButtons: true,        // Annuler à gauche, Oui à droite
      buttonsStyling: false,       // indispensable pour appliquer nos styles
      background: 'transparent',   // le fond est géré par le CSS
      customClass: {
        container: 'pb-swal-container',
        popup: 'pb-swal-popup',
        title: 'pb-swal-title',
        htmlContainer: 'pb-swal-text',
        confirmButton: `pb-swal-btn pb-swal-confirm ${isRefuse ? 'refuse' : 'approve'}`,
        cancelButton: 'pb-swal-btn pb-swal-cancel',
      },
    });

    if (!confirm.isConfirmed) return;

    setBulkLoading(true);
    try {
      const result = await bulkUpdatePersonalBestsStatut(selectedIds, statut);
      await Swal.fire({ title: 'Succès', text: result.message, icon: 'success' });
      setSelectedIds([]);
      reloadPBs();
    } catch (err) {
      Swal.fire({ title: 'Erreur', text: err.message, icon: 'error' });
    } finally {
      setBulkLoading(false);
    }
  };

  // Sort by change
  const handleSortChange = (newSort) => {
    setSortBy(newSort);
  };

const updateUserFilters = (users) =>
  users.map((u) => ({
    dropdownLabel: u.username,
    dropdownValue: u.username, // ou u.userId, selon ce que ton filtre attend
  }));


  // User suggestions filter
  const handleInputChange = (value) => {
    if(value === "")
    {
      setUsernameFilter("");
      setUserSuggestions(null);
    } else {
      fetchMatchingUsers(value).then((data) => {
        const updated = updateTrackFilters(data);
        setUserSuggestions(updateUserFilters(data));  
      }).catch((err) => console.error(err.message));
    }
  }

  const onUserFilterChanged = (usernameValue) => {
    setUsernameFilter(usernameValue);
  }

  const reloadPBs = () => {
    setLoading(true);
    setError(null);
    
    fetchPersonalBestsAdmin(sortBy, currentPage, limitByPage, trackFilterSelection, usernameFilter, showOnlyPending)
      .then(data => {
        setPersonalBests(data.results);
        setTotalPages(data.totalPages);
        setSelectedIds([]);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    reloadPBs();
  }, [sortBy, currentPage, trackFilterSelection, usernameFilter, showOnlyPending]);

  const handleValidateTimeChange = (e) => {
    setShowOnlyPending(e.target.checked);
    setCurrentPage(1);
  }

  useEffect(() => {
    fetchTracks()
      .then(data => {
        setTracks(data);
        setTrackFilters(updateTrackFilters(data));
      })
  }, []);

  useEffect(() => {
      if (trackFilterMatch === "") {
        fetchTracks()
          .then((data) => {
            const updated = updateTrackFilters(data);
            setTrackFilters(updated);
            // console.log("TRACK FILTERS (all):", updated);
          })
          .catch((err) => console.error(err.message));
      } else {
        fetchMatchingTracks(trackFilterMatch)
          .then((data) => {
            const updated = updateTrackFilters(data);
            setTrackFilters(updated);
            // console.log("TRACK FILTERS (matched):", updated);
          })
          .catch((err) => console.error(err.message));
      }
    }, [trackFilterMatch]);

  const handleTrackFilterChange = (value) => {
    setTrackFilterSelection(value);
  }

  const handleTrackFilterMatch = (value) => {
    setTrackFilterMatch(value);
  }

  function updateTrackFilters(data) {
    return data.map(value => ({
      dropdownValue: value.id ?? value.trackId,
      dropdownLabel: value.trackName
    }));
  }

  return (
    <div className="pb-admin-list-container border-gradient">
      <div className="top-bar">
        <p className="pb-admin-title">Liste des derniers temps de {username}</p>
        <div className="pb-admin-filters">
          {/* {isCurrentUser && (
            <>
              
              <div className="pb-admin-button border-gradient" onClick={() => setModalOpen(true)}>
                Ajouter un temps <FontAwesomeIcon icon={faCirclePlus} color="white" />
              </div>
              
              <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
                <PersonalBestAjouter tracks={tracks} onSuccess={() => { setModalOpen(false); reloadPBs(); } } />
              </Modal>
            </>
          )} */}
          <Checkbox onCheckboxChanged={handleValidateTimeChange} label="Temps à valider" />
          <DropdownButton onSortChange={handleSortChange} selectedSort={sortBy} filters={filters} />
          <InputDropdown 
            onSortChange={handleTrackFilterChange} 
            onInputChanged={handleTrackFilterMatch} 
            selectedSort={trackFilterSelection} 
            filters={trackFilters} 
            placeholder='Choisir la course...'
            maxLength={25}
          />
          <InputDropdown 
            onInputChanged={handleInputChange} 
            onSortChange={onUserFilterChanged} 
            filters={userSuggestions} 
            openOnClick={false}
            placeholder='Chercher un utilisateur...'
            maxLength={25}
          />
        </div>
      </div>
      <div className="pagination-wrapper top-pagination pb-admin-pagination-row">
        {selectedIds.length > 0 && (
          <span className="pb-admin-bulk-count">
            {selectedIds.length} temps sélectionné{selectedIds.length > 1 ? 's' : ''}
          </span>
        )}

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />

        {selectedIds.length > 0 && (
          <div className="pb-admin-bulk-actions">
            <button
              type="button"
              className="pb-admin-bulk-btn approve"
              disabled={bulkLoading}
              onClick={() => handleBulkStatut('approved')}
            >
              Accepté
            </button>
            <button
              type="button"
              className="pb-admin-bulk-btn refuse"
              disabled={bulkLoading}
              onClick={() => handleBulkStatut('refused')}
            >
              Refusé
            </button>
          </div>
        )}
      </div>

      <div className="pb-admin-list-header">
        <span className="pb-admin-column-title pb-admin-select">
          <input
            type="checkbox"
            checked={allSelected}
            ref={el => { if (el) el.indeterminate = someSelected; }}
            onChange={toggleAll}
            aria-label="Tout sélectionner"
          />
        </span>
        <span className="pb-admin-column-title">Course</span>
        <span className="pb-admin-column-title">Joueur</span>
        <span className="pb-admin-column-title">Rang</span>
        <span className="pb-admin-column-title">Temps</span>
        <span className="pb-admin-column-title">Statut</span>
      </div>

      <div
        className={`pb-admin-list-wrapper ${loading && personalBests && personalBests.length === 0 ? 'loading-placeholder' : ''}`}
      >
        {loading && (
          <div className="pb-admin-loading-overlay">
            <div className="loader" />
          </div>
        )}

        {/* Liste des temps (pb-admin-list uniquement ici) */}
        <div className="pb-admin-list">
          {personalBests && personalBests.map((pb, index) => (
            <PBRowAdmin
              key={pb.id}
              pb={pb}
              isOdd={index % 2 === 1}
              openEditModal={() => setEditingPb(pb)}
              isSelected={selectedIds.includes(pb.id)}
              onToggleSelect={toggleOne}
            />
          ))}
        </div>
        <Modal isOpen={editingPb !== null} onClose={() => setEditingPb(null)}>
          <PBEditAdmin pb={editingPb} onSuccess={() => { setEditingPb(null);  /*reloadPBs(); */ } } />
        </Modal>

        {/* Pagination en bas */}
        <div className="pagination-wrapper top-pagination">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>
    </div>
  );
}

export default PBListAdmin;