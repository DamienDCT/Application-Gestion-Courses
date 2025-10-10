import React from 'react';
import '../styles/trackSpriteWide.css';

function TrackSpriteWide(){
    return (
        <div className="track-sprite-container border-gradient">
            <div className="track-sprite-wrapper">
                <img className="track-sprite" src="/uploads/sprites/trackExample.png"></img>
            </div>
        </div>
    );
}

export default TrackSpriteWide;