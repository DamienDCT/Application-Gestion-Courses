import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState, useRef, useEffect } from 'react';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons';
import '../styles/dropdown.css';

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function DropdownButton({ onSortChange, selectedSort, filters = [] }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSortChange = (newValue) => {
    if (newValue !== selectedSort) {
      onSortChange(newValue); // valeur brute, sans toLowerCase
    }
    setIsOpen(false);
  };

  // Le label affiché vient de l'objet sélectionné
  const selectedFilter = filters.find(f => f.dropdownValue === selectedSort);
  const buttonLabel = selectedFilter
    ? (selectedFilter.dropdownLabel ?? capitalize(String(selectedFilter.dropdownValue)))
    : capitalize(String(selectedSort));

  return (
    <div className="dropdown-wrapper" ref={ref}>
      <div className="dropdown-button border-gradient" onClick={() => setIsOpen(open => !open)}>
        {buttonLabel}
        <span className={`chevron ${isOpen ? 'chevron-up' : 'chevron-down'}`}>
          <FontAwesomeIcon icon={faChevronDown} color="white" />
        </span>
      </div>
      {isOpen && (
        <div className="dropdown-floating">
          {filters.map(value => (
            <div
              key={value.dropdownValue}
              onClick={() => handleSortChange(value.dropdownValue)}
            >
              {value.dropdownLabel ?? capitalize(String(value.dropdownValue))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DropdownButton;