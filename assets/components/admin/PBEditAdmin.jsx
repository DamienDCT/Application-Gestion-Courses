import React, { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import '../../styles/form.css';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';


function PBEditAdmin({ pb, onSuccess = () => {} })
{
    const [refused, setRefused] = useState(false);

    useEffect(() => {
        console.log(pb);
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
    }

    const handleSelectChange = (e) => {
        var selectedValue = e.target.value;

        setRefused(selectedValue === "refused");
    }


    return (
        <form onSubmit={handleSubmit}>
            <div class="form-content">
                <div className="form-title">Valider un temps</div>

                <div className="form-item">
                    <div class="form-item-wrapper">
                        <label htmlFor="form-select-statut">Statut :</label>
                        <div className="select-container">
                            <select className="form-select" id="form-select-statut" onChange={handleSelectChange}>
                                <option value="">Choisir</option>
                                <option value="approved">Validé</option>
                                <option value="refused">Refusé</option>
                            </select>
                            <FontAwesomeIcon icon={faChevronDown} className="chevron-icon" />
                        </div>
                    </div>
                </div>
                { refused == true && 
                    (
                        <div className="form-item">
                            <div className="form-textarea-wrapper">
                                <label htmlFor="form-select-statut">Raison :</label>
                                <div className="select-container">
                                    <textarea 
                                        className="form-input form-textarea" 
                                        placeholder='Raison du refus'
                                        maxLength={500}
                                    >
                                    </textarea>
                                </div>
                            </div>
                        </div>
                    )
                }
                <div className="form-submit">
                    <button type="submit">
                        Valider le temps
                    </button>
                </div>
            </div>

        </form>
    )
}

export default PBEditAdmin