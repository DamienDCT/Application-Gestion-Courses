import { useState, useEffect } from 'react';
import React from 'react';
import { fetchTrackDataOnly, fetchTracks } from '../api/ApiTrack.js';
import { fetchKarts } from '../api/ApiKart.js';
import { fetchCharacters } from '../api/ApiCharacter.js';
import Swal from 'sweetalert2';
import '../styles/form.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons';

function PersonalBestAjouter({ tracks, currentTrackSelected = null, onSuccess = () => {} }) {
  const [time, setTime] = useState('');
  const [splits, setSplits] = useState([]);
  const [track, setTrack] = useState(null);
  const [trackId, setTrackId] = useState(null);
  const [karts, setKarts] = useState(null);
  const [characters, setCharacters] = useState(null);
  const [splitErrors, setSplitErrors] = useState([]);

  // const trackId = document.getElementById('root').dataset.id;
  useEffect(() => {
    if (currentTrackSelected) {
      setTrackId(currentTrackSelected);
    }
  }, [currentTrackSelected]);

  const timerRegex = /^\d{2}:\d{2}:\d{3}$/;

  useEffect(() => {
    if(trackId === null)
      return;
    fetchTrackDataOnly(trackId)
      .then(data => {
        setTrack(data); // Ne te fie pas à "track" ici
        setSplits(Array(data.laps).fill(''));
      })
      .catch(err => {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'error',
          title: 'Une erreur est survenue lors de la récupération du circuit',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
        });
      });
  }, [trackId]);

  useEffect(() => {
    fetchKarts()
      .then(data => {
        setKarts(data);
      })
  }, []);

  useEffect(() => {
    fetchCharacters()
      .then(data => {
        setCharacters(data);
      })
  }, []);





  const handleTrackSelectorChange = (event) => {
    setTrackId(event.target.value);
  }

  const handleSplitChange = (index, value) => {
    const newSplits = [...splits];
    newSplits[index] = value; // Toujours set, même si c'est incomplet
    setSplits(newSplits);
  };

  const handleSplitBlur = (index, value) => {
    const newErrors = [...splitErrors];

    if (!timerRegex.test(value)) {
      newErrors[index] = 'Format invalide. Attendu : MM:SS:ms (ex. 01:23:456)';
    } else {
      newErrors[index] = null;
    }

    setSplitErrors(newErrors);
  };

  const handleSetTimeBlur = (value) => {
    if (timerRegex.test(value)) {
      // setFullTimeError(null);
    } else {
      // setFullTimeError('Format invalide. Attendu : MM:SS:ms (ex. 01:23:456)');
    }
  }
    

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = splits.map((value) => {
      return timerRegex.test(value)
        ? null
        : 'Format invalide. Attendu : MM:SS:ms (ex. 01:23:456)';
    });

    const hasErrors = newErrors.some((err) => err !== null);
    setSplitErrors(newErrors);

    if (hasErrors) {
      return;
    }

    const payload = {
      time: convertToMilliseconds(time),
      track: parseInt(trackId),
      splits: splits.map(s => ({ time: convertToMilliseconds(s) })),
      kart: document.getElementById('form-input-kart').value,
      character: document.getElementById('form-input-character').value,
    };

  fetch('/api/personal-best/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
    .then(async res => {

      const text = await res.text();

      let data;
      data = JSON.parse(text);

      if (!res.ok) {
        throw new Error(data.message || 'Erreur inconnue');
      }

      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: data['statut'],
        title: data['message'],
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });

      if (data['statut'] === 'success') {
        setTime('');
        setSplits(Array(track.laps).fill(''));
        setSplitErrors(Array(track.laps).fill(null));
        // setSubmitError(null);
        onSuccess();
      }

      return;
    })
    .catch(error => {
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'error',
        title: "Une erreur est survenue lors de l'enregistrement du temps",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });
    });
  }


  return (
    <form onSubmit={handleSubmit}>
      <div class="form-content">
        <div className="form-title">Ajouter un temps</div>

        { !currentTrackSelected && (
          <div className="form-item">
            <div className="form-item-select-wrapper">
              <label htmlFor="form-track">Course</label>
              <div className="select-container">
                <select className="form-track" id="form-track" onChange={handleTrackSelectorChange}>
                  <option key="-1" onClick={(e) => e.preventDefault()}>Choisir</option>
                    {tracks && tracks.map((track) => (
                      <option key={track.getId()} value={track.getId()}>
                        {track.getTrackName()}
                      </option>
                    ))}
                </select>
                <FontAwesomeIcon icon={faChevronDown} className="chevron-icon" />
              </div>
            </div>
          </div>        
        )}
        <div className="form-item">
          <div className="form-item-select-wrapper">
              <label>Temps total</label> 
              <div className="select-container">
                <input
                  type="text"
                  value={time}
                  className="form-input form-input-constrained"
                  onChange={(e) => setTime(e.target.value)}
                  onBlur={(e) => handleSetTimeBlur(e.target.value)}
                  required
                />
              </div>
          </div>
        </div>
        <div className="form-items">
          {splits.map((value, index) => (
            <div key={index} className="form-input-wrapper">
              <label for="form-input-container">Split {index + 1}</label>
              <input
                type="text"
                className="form-input"
                value={value}
                onChange={(e) => handleSplitChange(index, e.target.value)}
                onBlur={(e) => handleSplitBlur(index, e.target.value)}
                required
              />
                {/* {splitErrors[index] && (
                  <span style={{ color: 'red', fontSize: '0.9em' }}>{splitErrors[index]}</span>
                )} */}
            </div>
          ))}
         
        </div>

        <div className="form-items">
          <div className="form-item-wrapper">
            <label htmlFor="form-input-kart">Kart</label>
            <div className="select-container">  
              <select className="form-select" id="form-input-kart">
                <option value="">Choisir</option>
                {karts && karts.map((kart) => (
                  <option key={kart.getId()} value={kart.getId()}>
                    {kart.getName()}
                  </option>
                ))}
              </select>
              <FontAwesomeIcon icon={faChevronDown} className="chevron-icon" />
            </div>
          </div>          
          <div class="form-item-wrapper">
            <label htmlFor="form-input-character">Personnage</label>
            <div className="select-container">
              <select className="form-select" id="form-input-character">
                <option value="">Choisir</option>
                {characters && characters.map((character) => (
                  <option key={character.getId()} value={character.getId()}>
                    {character.getName()}
                  </option>
                ))}
              </select>
              <FontAwesomeIcon icon={faChevronDown} className="chevron-icon" />
            </div>
          </div>
        </div>
        <div className="form-submit">
          <button type="submit" 
            disabled={
                !splits.length > 0
              }
          >
              Enregistrer le temps
          </button>
        </div>
      </div>
      {/* { submitError && (
        <span style={{ color: 'red', fontSize: '0.9em' }}>{submitError}</span>
      )} */}

      {/* <label>Temps total (ms)</label>
      <input
        type="text"
        value={time}
        onChange={(e) => setTime(e.target.value)}
        onBlur={(e) => handleSetTimeBlur(e.target.value)}
        required
      />
      {fullTimeError && (
        <span style={{ color: 'red', fontSize: '0.9em' }}>{fullTimeError}</span>
      )}

      <h3>Splits par tour</h3>
      {splits.map((value, index) => (
        <div key={index}>
          <label>Tour {index + 1} (ms)</label>
          <input
            type="text"
            value={value}
            onChange={(e) => handleSplitChange(index, e.target.value)}
            onBlur={(e) => handleSplitBlur(index, e.target.value)}
            required
          />
          {splitErrors[index] && (
            <span style={{ color: 'red', fontSize: '0.9em' }}>{splitErrors[index]}</span>
          )}
        </div>
      ))}

      <select>
        <option value="">Sélectionnez un kart</option>
        {karts && karts.map((kart) => (
          <option key={kart.getId()} value={kart.getId()}>
            {kart.getName()}
          </option>
        ))}
      </select>

      <select>
        <option value="">Sélectionnez un personnage</option>
        {characters && characters.map((character) => (
          <option key={character.getId()} value={character.getId()}>
            {character.getName()}
          </option>
        ))}
      </select> */}

    </form>
  );
}

function convertToMilliseconds(timeStr) {
  const [min, sec, ms] = timeStr.split(':').map(Number);
  return min * 60000 + sec * 1000 + ms;
}

export default PersonalBestAjouter;