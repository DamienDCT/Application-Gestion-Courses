import React from "react";
import '../styles/wrWidget.css';

function WRWidget({ time = "00:00.000" }){
    return(
        <div className="wr-container border-gradient">
            <span className="wr-title">WR</span>
            <span className="wr-time">{time}</span>
        </div>
    );
}

export default WRWidget;