import React, { useState, useRef, useEffect } from 'react';
import '../styles/input-dropdown.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClose } from '@fortawesome/free-solid-svg-icons';

function InputDropdown({ onSortChange, 
                    onInputChanged, 
                    selectedSort, 
                    filters,
                    openOnClick = true, 
                    showGradient = true, 
                    placeholder = "",
                    maxLength = 18
                }) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasFilterTrack, setHasFilterTrack] = useState(false);

  const ref = useRef(null);


  
  const timeoutId = useRef(null); // persiste entre les renders

  const targetInput = document.getElementById("input-dropdown");


  const handleInputChange = (e) => {
      const value = e.target.value;

      if(!openOnClick)
      {
        setIsOpen(value !== "");
      }

      clearTimeout(timeoutId.current);
      timeoutId.current = setTimeout(() => {
          onInputChanged(value);
      }, 500);
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Quand on clic sur un filtre dans le dropdown
  const handleSortChange = (newSort, label) => {
    // Si on a cliqué sur un dropdown déjà existant, on ferme juste
    if (newSort === selectedSort) {
      setIsOpen(false);
      return;
    }
    // Sinon on met à jour le label
    targetInput.value = label;
    // On met à jour le parent pour qu'il puisse effecteur la recherche
    onSortChange(newSort);
    // On ferme la croix et le dropdown
    setHasFilterTrack(true);
    setIsOpen(false);
  };

  // Au clic sur l'input
  const openDropdown = () => {
    // On ouvre le dropdown
    if(openOnClick)
    {
      setIsOpen(!isOpen);
    }
  };

  // Au clic du bouton reset
  const handleResetFilter = () => {
    // On remet le filtre à 0
    targetInput.value = "";
    // On retire la croix
    setHasFilterTrack(false);
    // On envoie au parent les données pour mettre à jour les filtres et regénérer la liste proprement
    onInputChanged("");
    onSortChange("");
    // On ferme le dropdown
    setIsOpen(false);
  }

  
  return (
    <div className="dropdown-wrapper" ref={ref}>
      {/* Border-gradient pour les inputs */}
      <div className="input-dropdown-container">
        { showGradient && (
          <div className="background-linear-container">
            
          </div>
        )}
        <input onFocus={openDropdown} 
          onChange={handleInputChange}
          className="input-dropdown-button" 
          type="text" 
          name="input-dropdown" 
          id="input-dropdown"
          placeholder={placeholder}
          autoComplete="off" 
        />
        { hasFilterTrack && 
          <div className="empty-input-cross" onClick={handleResetFilter}>
            <FontAwesomeIcon icon={faClose} color="white" />
          </div>
        }
        { showGradient && (
          <div className="border-linear-container">
            
          </div>
        )}
      </div>
      {isOpen && (
        <div className="input-dropdown-floating">
          { filters && filters.map((value, index) => {
            let shortenedLabel = value.dropdownLabel;
            if(shortenedLabel !== null && shortenedLabel.length > maxLength)
            {
              shortenedLabel = value.dropdownLabel.slice(0, 18) + "...";
            }

            return(
              <div key={index} onClick={() => handleSortChange(value.dropdownValue, value.dropdownLabel)}>
                { shortenedLabel === null ? value.dropdownValue.charAt(0).toUpperCase() + value.dropdownValue.slice(1) : shortenedLabel }
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default InputDropdown;
