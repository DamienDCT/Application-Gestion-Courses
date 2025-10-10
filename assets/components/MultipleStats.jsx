import React from 'react';
import Tippy from '@tippyjs/react';
import '../styles/multipleStats.css';
import 'tippy.js/dist/tippy.css'; 

function MultipleStats() {
    return <>
        <div className="multiple-stats-container border-gradient">
            <div className="stat-item">
                <div className='stat-item-image border-gradient'>
                    <Tippy content="Personnage préféré">
                        <img src="/uploads/sprites/characters/mario.png" alt="Mario"/>
                        {/* <p>Personnage préféré</p> */}
                    </Tippy>
                </div>
            </div>
            <div className="stat-item">
                <div className='stat-item-image border-gradient'>
                    <Tippy content="Kart préféré">
                        <img src="/uploads/sprites/karts/Baby_Blooper.png" alt="8-dasher"/>
                        {/* <p>Kart/Moto préféré</p> */}
                    </Tippy>
                </div>
            </div>
            <div className="stat-item">
                <h3>46</h3>
                <p>Courses</p>
            </div>
            <div className="stat-item">
                <h3>46</h3>
                <p>Courses</p>
            </div>
            <div className="stat-item">
                <h3>46</h3>
                <p>Courses</p>
            </div>
            <div className="stat-item">
                <h3>46</h3>
                <p>Courses</p>
            </div>
        </div>
    </>
}

export default MultipleStats;