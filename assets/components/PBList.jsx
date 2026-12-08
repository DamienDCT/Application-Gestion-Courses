import React, { useEffect, useState } from 'react';
import { fetchPersonalBestsByUser } from '../api/ApiPersonalBest.js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCirclePlus, faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { fetchMatchingTracks, fetchTracks } from '../api/ApiTrack.js';
import PBRow from './PBRow.jsx';
import DropdownButton from './DropdownButton.jsx';
import InputDropdown from './InputDropdown.jsx';
import Modal from './Modal.jsx';
import PersonalBestAjouter from './PersonalBestAjouter.jsx';
import Pagination from './Pagination.jsx';
import '../styles/PBList.css';
import Checkbox from './Checkbox.jsx';

function PBList({ username, userId, isCurrentUser }) {
  const [personalBests, setPersonalBests]               = useState(null);
  const [error, setError]                               = useState(null);
  const [sortBy, setSortBy]                             = useState('temps');
  const [statutSortBy, setStatutSortBy]                 = useState('approved');
  const [loading, setLoading]                           = useState(true);
  const [flagOldPb, setFlagOldPb]                       = useState(false);
  const [tracks, setTracks]                             = useState(null);
  const [trackFilters, setTrackFilters]                 = useState([]);
  const [trackFilterSelection, setTrackFilterSelection] = useState("");

  const [trackFilterMatch, setTrackFilterMatch]         = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  //  Gestion de la popup
  const [modalOpen, setModalOpen] = useState(false);

  const limitByPage = 14;

  const filters = [
    {
      dropdownValue: 'temps',
      dropdownLabel : "Temps",
    },
    {
      dropdownValue: 'nom',
      dropdownLabel : 'Nom de la course',
    },
    {
      dropdownValue: 'rank',
      dropdownLabel: "Rang",
    }
  ]

  const statutFilters = [
    {
      dropdownValue: "approved",
      dropdownLabel: "Approuvé",
    },
    {
      dropdownValue: "refused",
      dropdownLabel: "Refusé",
    },
    {
      dropdownValue: "pending",
      dropdownLabel: "En attente",
    }
  ]
  const handleSortChange = (newSort) => {
    setSortBy(newSort);
  };

  const handleStatutSortChange = (newStatut) => {
    setStatutSortBy(newStatut);
  }

  const reloadPBs = () => {
    setLoading(true);
    setError(null);
    fetchPersonalBestsByUser(username || '', sortBy, flagOldPb, currentPage, limitByPage, trackFilterSelection, statutSortBy)
      .then(data => {
        setPersonalBests(data.results);
        setTotalPages(data.totalPages);
      })
      .catch(err => setError(err.message + "test"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    reloadPBs();
  }, [sortBy, flagOldPb, currentPage, trackFilterSelection, statutSortBy]);

  useEffect(() => {
    fetchTracks()
      .then(data => {
        setTracks(data);
        setTrackFilters(updateTrackFilters(data));
      })
  }, []);
  
  const handleOldPbChange = (e) => {
    setFlagOldPb(e.target.checked);
    setCurrentPage(1);
  }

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

  if (error) return <p style={{ color: 'red' }}>{error}</p>;


  return (
    <div className="pb-list-container border-gradient">
      <div className="top-bar">
        <p className="pb-title">Liste des derniers temps de {username}</p>
        <div className="pb-filters">
          <Checkbox onCheckboxChanged={handleOldPbChange}/>
          {isCurrentUser && (
            <>
              {/* <input className="input-checkbox" type="checkbox" onChange={handleOldPbChange} /> */}
              
              <div className="pb-button border-gradient" onClick={() => setModalOpen(true)}>
                Ajouter un temps <FontAwesomeIcon icon={faCirclePlus} color="white" />
              </div>
              
              <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
                <PersonalBestAjouter tracks={tracks} onSuccess={() => { setModalOpen(false); reloadPBs(); } } />
              </Modal>

              {/* Filtrer pour avoir ses temps refusés */}
              <DropdownButton onSortChange={handleStatutSortChange} selectedSort={statutSortBy} filters={statutFilters} />
              
            </>
          )}
          <DropdownButton onSortChange={handleSortChange} selectedSort={sortBy} filters={filters} />
          <InputDropdown 
            onSortChange={handleTrackFilterChange} 
            onInputChanged={handleTrackFilterMatch} 
            selectedSort={trackFilterSelection} 
            filters={trackFilters} 
            placeholder='Choisir la course...'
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

      <div className="pb-list-header">
        <span className="pb-column-title">Track</span>
        <span className="pb-column-title">Player</span>
        <span className="pb-column-title">Rank</span>
        <span className="pb-column-title">Time</span>
        <span className="pb-column-title"></span>
      </div>

      <div
        className={`pb-list-wrapper ${loading && personalBests && personalBests.length === 0 ? 'loading-placeholder' : ''}`}
      >
        {loading && (
          <div className="pb-loading-overlay">
            <div className="loader" />
          </div>
        )}

        {/* Liste des temps (pb-list uniquement ici) */}
        <div className="pb-list">
          {personalBests && personalBests.map((pb, index) => (
            <PBRow key={pb.id} pb={pb} isOdd={index % 2 === 1} />
          ))}
        </div>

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

export default PBList;