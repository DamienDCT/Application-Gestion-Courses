import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState, useRef, useEffect } from 'react';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons';
import '../styles/dropdown.css';

function DropdownButton({ onSortChange, selectedSort, filters = [] }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  // console.log("filters = " + Object.values(filters[0]) + " " + Object.values(filters[1]));

  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSortChange = (newSort) => {
    if (newSort.toLowerCase() === selectedSort.toLowerCase()) {
      setIsOpen(false);
      document.getElementsByClassName("chevron")[0].classList.remove("chevron-up");
      document.getElementsByClassName("chevron")[0].classList.add("chevron-down");
      return;
    }

    onSortChange(newSort.toLowerCase());
    setIsOpen(false);
    document.getElementsByClassName("chevron")[0].classList.remove("chevron-up");
    document.getElementsByClassName("chevron")[0].classList.add("chevron-down");
  };

  const openDropdown = () => {
    setIsOpen(!isOpen);
    if(isOpen)
    {
      document.getElementsByClassName("chevron")[0].classList.add("chevron-up");
      document.getElementsByClassName("chevron")[0].classList.remove("chevron-down");
    }
  };

  return (
    <div className="dropdown-wrapper" ref={ref}>
      <div className="dropdown-button border-gradient" onClick={() => openDropdown()}>
        {selectedSort.charAt(0).toUpperCase() + selectedSort.slice(1)} 
        <span className={`chevron ${isOpen ? "chevron-up" : "chevron-down"}`}>
          <FontAwesomeIcon icon={faChevronDown} color="white" />
        </span>
      </div>
      {isOpen && (
        <div className="dropdown-floating">
          { filters.length > 0 && filters.map((value, index) => {
            // if(dropdownLabel.length > 15)
            // {
              
            // }

            return(
              <div key={index} onClick={() => handleSortChange(value.dropdownValue)}>
                { value.dropdownLabel === null ? value.dropdownValue.charAt(0).toUpperCase() + value.dropdownValue.slice(1) : value.dropdownLabel }
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default DropdownButton;
