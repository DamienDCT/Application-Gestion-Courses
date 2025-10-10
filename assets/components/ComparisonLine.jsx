import React from "react";
import "../styles/comparisonLine.css"

export default function ComparisonLine({ dataComparison }){

    const tempsAMs      = dataComparison["bestTimeUser1"] ?? 0;
    const tempsBMs      = dataComparison["bestTimeUser2"] ?? 0;

    const tempsA        = formatTime(tempsAMs);
    const tempsB        = formatTime(tempsBMs);
    const trackName     = dataComparison["trackName"] ?? "Nom du circuit introuvable.";

    let classLeft   = "";
    let classRight  = "";

    if(tempsA > tempsB){
        // Rouge gauche | vert droite
        classLeft   = "compared-time compared-time-loose";
        classRight  = "compared-time compared-time-win";
    } else if(tempsA < tempsB) {
        // Vert gauche | rouge droite
        classLeft   = "compared-time compared-time-win";
        classRight  = "compared-time compared-time-loose";
    } else {
        // Tie
        classLeft   = "compared-time border-gradient";
        classRight  = "compared-time border-gradient";
    }

    return (
        <div className="comparison-line">
            <div className={classLeft}>
                {tempsA}
            </div>
            <div className="comparison-track-sprite border-gradient">
                <img src="/uploads/sprites/trackExample.png" />
                <span className="comparison-track-name">
                    {trackName}
                </span>
            </div>
            <div className={classRight}>
                {tempsB}
            </div>
        </div>
    )

    function formatTime(temps) {
        const totalMs = temps;

        const minutes = Math.floor(totalMs / 60000);
        const seconds = Math.floor((totalMs % 60000) / 1000);
        const milliseconds = totalMs % 1000;

        const paddedMinutes = String(minutes).padStart(2, '0');
        const paddedSeconds = String(seconds).padStart(2, '0');
        const paddedMilliseconds = String(milliseconds).padStart(3, '0');

        return `${paddedMinutes}:${paddedSeconds}.${paddedMilliseconds}`;
    }
}