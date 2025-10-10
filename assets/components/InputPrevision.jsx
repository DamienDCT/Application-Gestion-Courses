import React, { useRef, useState } from "react";
import '../styles/inputPrevision.css';

function InputPrevision({ onInputChanged, onUserFilterChanged, suggestions = null }){
    // const [isOpen, setIsOpen] = useState(false);
    // const timeoutId = useRef(null); // persiste entre les renders

    // const ref = useRef(null);

    // const handleInputChange = (e) => {
    //     const value = e.target.value;

    //     setIsOpen(value !== "");

    //     clearTimeout(timeoutId.current);
    //     timeoutId.current = setTimeout(() => {
    //         onInputChanged(value);
    //     }, 500);
    // };

    // const handleSuggestionClick = (username) => {
    //     onUserFilterChanged(username);
    //     setIsOpen(false);
    // };

    // return(
    //     <div className="input-suggestion-wrapper" ref={ref}>
    //         {/* Border-gradient pour les inputs */}
    //         <div className="input-prevision-container">
    //             <div className="background-linear-container">
                
    //             </div>
    //             <input onChange={handleInputChange}
    //             className="input-prevision-button" 
    //             type="text" 
    //             name="input-prevision" 
    //             id="input-prevision"
    //             placeholder="Choisir la track..." 
    //             autocomplete="off" 
    //             />
    //             { hasFilterTrack && 
    //             <div className="empty-input-cross" onClick={handleResetFilter}>
    //                 <FontAwesomeIcon icon={faClose} color="white" />
    //             </div>
    //             }
    //             <div className="border-linear-container">
                
    //             </div>
    //         </div>
    //         { isOpen && suggestions && (               
    //             <div className="input-suggestion-floating">
    //                 { suggestions && suggestions.map((value, index) => {
    //                     return(
    //                         <div key={index} onClick={() => handleSuggestionClick(value.username) }>
    //                             {value.username}
    //                         </div>  
    //                     );
    //                 })}
    //             </div>
    //         )}   
    //     </div>
    // );
}

export default InputPrevision;