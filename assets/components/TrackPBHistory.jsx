import React, { useEffect, useState } from 'react';
import { fetchPersonalBestsHistoryByTrack } from '../api/ApiPersonalBest.js';
import '../styles/trackPBHistory.css';
import TrackPBHistoryRow from './TrackPBHistoryRow.jsx';
import Pagination from './Pagination.jsx';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCirclePlus } from '@fortawesome/free-solid-svg-icons';
import Modal from './Modal.jsx';
import PersonalBestAjouter from './PersonalBestAjouter.jsx';
import DropdownButton from './DropdownButton.jsx';
import { fetchMatchingUsers } from '../api/ApiUser.js';
import Checkbox from './Checkbox.jsx';
import InputDropdown from './InputDropdown.jsx';

function TrackPBHistory({ id, track }) {
  const [personalBests, setPersonalBests]     = useState(null);
  const [loading, setLoading]                 = useState(true);
  const [currentPage, setCurrentPage]         = useState(1);
  const [totalPages, setTotalPages]           = useState(1);
  const [flagOldPb, setFlagOldPb]             = useState(false);
  const [sortBy, setSortBy]                   = useState('temps');
  const [modalOpen, setModalOpen]             = useState(false);

  const [usernameFilter, setUsernameFilter]   = useState("");
  const [userSuggestions, setUserSuggestions] = useState(null);

  const limitByPage = 12;

  const filters = [
    {
      'dropdownValue': 'temps',
      'dropdownLabel' : null,
    },
    {
      'dropdownValue': 'utilisateur',
      'dropdownLabel' : null,
    }
  ]

  const handleSortChange = (newSort) => {
    setSortBy(newSort);
  };
  
  const handleOldPbChange = (e) => {
    setFlagOldPb(e.target.checked);
  }

  const onUserFilterChanged = (usernameValue) => {
    setUsernameFilter(usernameValue);
  }

  function updateTrackFilters(data) {
    return data.map(value => ({
      dropdownValue: value.username,
      dropdownLabel: value.username
    }));
  }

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

  useEffect(() => {
    reloadPBs();
  }, [id, currentPage, sortBy, flagOldPb, usernameFilter]);

  const reloadPBs = () => {
    setLoading(true);
    fetchPersonalBestsHistoryByTrack(id, currentPage, sortBy, limitByPage, flagOldPb, usernameFilter)
      .then(data => {
        setPersonalBests(data.results);
        setTotalPages(data.totalPages);
      })
      .catch(err => {
        console.error("Erreur lors du chargement des PB:", err);
      }).finally(() => {
        setLoading(false);
      });
  };

  if (!personalBests) return (<><p>Loading...</p></>);


  return (
    <div className="pb-history-list-container border-gradient">
      <div className="top-bar">
        <p className="pb-history-title">Liste des derniers temps de {track.trackName}</p>
        <div className="pb-history-filters">
          <>
            <Checkbox onCheckboxChanged={handleOldPbChange}/>
            <div className="pb-history-button border-gradient" onClick={() => setModalOpen(true)}>
              Ajouter un temps <FontAwesomeIcon icon={faCirclePlus} color="white" />
            </div>
            
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
              <PersonalBestAjouter currentTrackSelected={track.id} onSuccess={() => { setModalOpen(false); reloadPBs(); } } />
            </Modal>
          </>
          <DropdownButton onSortChange={handleSortChange} selectedSort={sortBy} filters={filters}/>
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

      <div className="pb-history-list-header" style={{ gridTemplateColumns: `0.5fr 0.5fr repeat(${track.laps}, 0.5fr)` }}>
        <span className="pb-history-column-title">Player</span>
        <span className="pb-history-column-title">Temps total</span>
        {Array.from({ length: track.laps }).map((_, index) => (
          <span key={index} className="pb-history-column-title">
            Split {index + 1}
          </span>
        ))}
      </div>

      <div className="pb-history-list-section">
         <div className={`pb-history-list ${loading ? 'loading-placeholder' : ''}`}>
          {loading && (
            <div className="pb-history-loading-overlay">
              <div className="loader" />
            </div>
          )}
          {personalBests.map((pb, index) => (
            <TrackPBHistoryRow key={index} personalBest={pb} nbLaps={track.laps} />
          ))}
        </div>

        <div className="pagination-wrapper bottom-pagination">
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

export default TrackPBHistory;