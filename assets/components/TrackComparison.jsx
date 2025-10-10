import React, { useEffect, useState } from "react";
import '../styles/trackComparison.css'
import UserCompared from "./UserCompared";
import ComparisonLine from "./ComparisonLine";
import { compareTimesWith } from "../api/ApiPersonalBest";


export default function TrackComparison({ usernameToCompare = "", comparisonTrigger }){

    const [tracksCompared, setTracksCompared]               = useState([]);

    // Label de l'utilisateur déjà connecté
    const [currentUserConnected, setCurrentUserConnected]   = useState("");
    const [currentUserCompared, setCurrentUserCompared]   = useState("");

    useEffect(() => {
        if(usernameToCompare === "")
            return;
        compareTimesWith(usernameToCompare).then((data) => {
            setTracksCompared(data.comparedTracks);
            setCurrentUserConnected(data.currentUserConnected);
            setCurrentUserCompared(data.currentUserCompared);
        }).catch((err) => console.error(err.message));
    }, [usernameToCompare, comparisonTrigger])

    return (
        <div className="track-comparison-wrapper border-gradient">
            { (tracksCompared && tracksCompared.length > 0) ? (
                <>
                    <div className="comparison-header">
                        <>
                            <UserCompared username={currentUserConnected}/>
                            <span>VS</span>
                            <UserCompared username={currentUserCompared} />
                        </>
                    </div>
                    
                    <div className="comparison-list">
                        {/* {[...Array(10)].map((x, i) =>
                            <ComparisonLine key={i} />
                        )} */}
                        { tracksCompared && tracksCompared.map((value, index) => {
                            return <ComparisonLine key={index} dataComparison={value}/>
                        })}
                    </div>
                </>
                ) : (
                    <div className="tracks-empty-warning">
                        Veuillez sélectionner un utilisateur pour démarrer la comparaison
                    </div>
                )}


            <div className="loading">
                
            </div>
        </div>
    );
}