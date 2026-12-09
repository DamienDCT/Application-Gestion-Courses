import React, { memo, useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCirclePlus } from '@fortawesome/free-solid-svg-icons';
import { fetchPersonalBestsByUser } from '../api/ApiPersonalBest.js';
import { fetchMatchingTracks, fetchTracks } from '../api/ApiTrack.js';
import PBRow from './PBRow.jsx';
import DropdownButton from './DropdownButton.jsx';
import InputDropdown from './InputDropdown.jsx';
import Modal from './Modal.jsx';
import PersonalBestAjouter from './PersonalBestAjouter.jsx';
import Pagination from './Pagination.jsx';
import Checkbox from './Checkbox.jsx';
import '../styles/PBList.css';

const LIMIT_BY_PAGE = 14;
const TRACK_MATCH_DEBOUNCE_MS = 300;

const SORT_FILTERS = [
  { dropdownValue: 'temps', dropdownLabel: 'Temps' },
  { dropdownValue: 'nom',   dropdownLabel: 'Nom de la course' },
  { dropdownValue: 'rank',  dropdownLabel: 'Rang' },
];

const STATUT_FILTERS = [
  { dropdownValue: 'approved', dropdownLabel: 'Approuvé' },
  { dropdownValue: 'refused',  dropdownLabel: 'Refusé' },
  { dropdownValue: 'pending',  dropdownLabel: 'En attente' },
];

const toTrackFilters = (tracks) =>
  tracks.map((t) => ({
    dropdownValue: t.id ?? t.trackId,
    dropdownLabel: t.trackName,
  }));

function PBList({ username, isCurrentUser }) {
  // Données
  const [personalBests, setPersonalBests] = useState(null);
  const [totalPages, setTotalPages]       = useState(1);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(null);
  const [reloadKey, setReloadKey]         = useState(0);

  // Filtres / tri / pagination
  const [sortBy, setSortBy]                             = useState('temps');
  const [statutSortBy, setStatutSortBy]                 = useState('approved');
  const [flagOldPb, setFlagOldPb]                       = useState(false);
  const [trackFilterSelection, setTrackFilterSelection] = useState('');
  const [currentPage, setCurrentPage]                   = useState(1);

  // Courses (pour la popup et le filtre)
  const [tracks, setTracks]                           = useState(null);
  const [trackFilterMatch, setTrackFilterMatch]       = useState('');
  const [matchedTrackFilters, setMatchedTrackFilters] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);

  // --- Chargement des PBs (annule la requête précédente si les filtres changent)
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchPersonalBestsByUser(
      username || '', sortBy, flagOldPb, currentPage, LIMIT_BY_PAGE,
      trackFilterSelection, statutSortBy, controller.signal
    )
      .then((data) => {
        setPersonalBests(data.results);
        setTotalPages(data.totalPages);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return; // requête remplacée : on ne touche à rien
        setError(err.message);
        setLoading(false);
      });

    return () => controller.abort();
  }, [username, sortBy, flagOldPb, currentPage, trackFilterSelection, statutSortBy, reloadKey]);

  // --- Toutes les courses : une seule requête au montage
  useEffect(() => {
    let ignore = false;
    fetchTracks()
      .then((data) => { if (!ignore) setTracks(data); })
      .catch((err) => console.error(err.message));
    return () => { ignore = true; };
  }, []);

  // --- Recherche de courses : debounce + on ignore les réponses périmées
  useEffect(() => {
    if (trackFilterMatch === '') return;
    let ignore = false;
    const timer = setTimeout(() => {
      fetchMatchingTracks(trackFilterMatch)
        .then((data) => { if (!ignore) setMatchedTrackFilters(toTrackFilters(data)); })
        .catch((err) => console.error(err.message));
    }, TRACK_MATCH_DEBOUNCE_MS);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [trackFilterMatch]);

  // Dérivé, plus besoin de state ni de 2e requête
  const trackFilters = useMemo(
    () => (trackFilterMatch === '' ? toTrackFilters(tracks ?? []) : matchedTrackFilters),
    [trackFilterMatch, tracks, matchedTrackFilters]
  );

  // Tout changement de filtre/tri revient à la page 1
  const handleSortChange        = (value) => { setSortBy(value);               setCurrentPage(1); };
  const handleStatutSortChange  = (value) => { setStatutSortBy(value);         setCurrentPage(1); };
  const handleTrackFilterChange = (value) => { setTrackFilterSelection(value); setCurrentPage(1); };
  const handleOldPbChange       = (e)     => { setFlagOldPb(e.target.checked); setCurrentPage(1); };

  const handleAddSuccess = () => {
    setModalOpen(false);
    setReloadKey((k) => k + 1);
  };

  const pagination = (
    <div className="pagination-wrapper top-pagination">
      <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
    </div>
  );

  return (
    <div className="pb-list-container border-gradient">
      <div className="top-bar">
        <p className="pb-title">Liste des derniers temps de {username}</p>
        <div className="pb-filters">
          <Checkbox onCheckboxChanged={handleOldPbChange} />
          {isCurrentUser && (
            <>
              <div className="pb-button border-gradient" onClick={() => setModalOpen(true)}>
                Ajouter un temps <FontAwesomeIcon icon={faCirclePlus} color="white" />
              </div>

              <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
                <PersonalBestAjouter tracks={tracks} onSuccess={handleAddSuccess} />
              </Modal>

              {/* Filtrer pour avoir ses temps refusés / en attente */}
              <DropdownButton
                onSortChange={handleStatutSortChange}
                selectedSort={statutSortBy}
                filters={STATUT_FILTERS}
              />
            </>
          )}
          <DropdownButton onSortChange={handleSortChange} selectedSort={sortBy} filters={SORT_FILTERS} />
          <InputDropdown
            onSortChange={handleTrackFilterChange}
            onInputChanged={setTrackFilterMatch}
            selectedSort={trackFilterSelection}
            filters={trackFilters}
            placeholder="Choisir la course..."
            maxLength={25}
          />
        </div>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {pagination}

      <div className="pb-list-header">
        <span className="pb-column-title">Track</span>
        <span className="pb-column-title">Player</span>
        <span className="pb-column-title">Rank</span>
        <span className="pb-column-title">Time</span>
        <span className="pb-column-title"></span>
      </div>

      <div className={`pb-list-wrapper ${loading && personalBests?.length === 0 ? 'loading-placeholder' : ''}`}>
        {loading && (
          <div className="pb-loading-overlay">
            <div className="loader" />
          </div>
        )}

        <div className="pb-list">
          {personalBests?.map((pb, index) => (
            <PBRow key={pb.id} pb={pb} isOdd={index % 2 === 1} />
          ))}
        </div>

        {pagination}
      </div>
    </div>
  );
}

export default memo(PBList);