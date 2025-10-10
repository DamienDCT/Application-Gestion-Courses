import React from "react";
import '../styles/cupWidget.css';
import Tippy from "@tippyjs/react";

function CupWidget({ cupSprite = "/uploads/sprites/cups/shroom_cup.png", cupName="Coupe Champignon" }){
    return(
        <div className="cup-container border-gradient">
            <Tippy content={cupName}>
                <img src={cupSprite} alt="Cup sprite" className="cup-sprite" />
            </Tippy>
        </div>
    );
}

export default CupWidget;