import React, { useEffect, useState } from 'react';
import { fetchPersonalBestsAdmin, fetchPersonalBestsByUser } from '../../api/ApiPersonalBest.js';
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

  // Sort by change
  const handleSortChange = (newSort) => {
    setSortBy(newSort);
  };

  // User suggestions filter
  const handleInputChange = (value) => {
    if(value === "")
    {
      setUsernameFilter("");
      setUserSuggestions(null);
    } else {
      fetchMatchingUsers(value).then((data) => {
        const updated = updateTrackFilters(data);
        setUserSuggestions(updated);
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
      <div className="pagination-wrapper top-pagination">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
      </div>

      <div className="pb-admin-list-header">
        <span className="pb-admin-column-title">Track</span>
        <span className="pb-admin-column-title">Player</span>
        <span className="pb-admin-column-title">Rank</span>
        <span className="pb-admin-column-title">Time</span>
        <span className="pb-admin-column-title"></span>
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
            <PBRowAdmin key={pb.id} pb={pb} isOdd={index % 2 === 1} openEditModal={() => setEditingPb(pb)} />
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