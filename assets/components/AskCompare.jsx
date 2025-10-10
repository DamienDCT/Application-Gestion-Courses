import React, { useState } from "react";
import InputDropdown from "./InputDropdown.jsx";
import "../styles/askCompare.css";
import { fetchMatchingUsers } from "../api/ApiUser.js";

export default function AskCompare({ onStartComparison })
{
    const [usernameFilter, setUsernameFilter]   = useState("");
    const [userSuggestions, setUserSuggestions] = useState(null);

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

    const handleStartComparison = () => {
        onUserFilterChanged(usernameFilter);
        onStartComparison(usernameFilter);
    }

    return (
        <div className="ask-compare-wrapper border-gradient">
            <div className="input-wrapper">
                <span className="input-dropdown-label">
                    Pseudo de la personne avec laquelle vous voulez vous comparer
                </span>
                <InputDropdown 
                    onInputChanged={handleInputChange} 
                    onSortChange={onUserFilterChanged} 
                    filters={userSuggestions} 
                    openOnClick={false} 
                    showGradient={false}
                    placeholder='Chercher un utilisateur...'
                />
            </div>
            <div className="start-compare-button funky-gradient" onClick={handleStartComparison}>
                Entamer la comparaison
            </div>
        </div>
    );
}