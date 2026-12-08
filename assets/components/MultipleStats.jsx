import React, { useEffect } from 'react';
import Tippy from '@tippyjs/react';
import '../styles/multipleStats.css';
import 'tippy.js/dist/tippy.css'; 

function MultipleStats({ userPreferences, statistics }) {

    useEffect(() => {
        console.log(userPreferences);
    }, []);


    return <>
        <div className="multiple-stats-container border-gradient">
            <div className="stat-item">
                <div className='stat-item-image border-gradient'>
                    <Tippy content="Personnage préféré">
                        <img src={userPreferences.character} alt="Mario"/>
                        {/* <p>Personnage préféré</p> */}
                    </Tippy>
                </div>
            </div>
            <div className="stat-item">
                <div className='stat-item-image border-gradient'>
                    <Tippy content="Kart préféré">
                        <img src={userPreferences.kart} alt="8-dasher"/>
                        {/* <p>Kart/Moto préféré</p> */}
                    </Tippy>
                </div>
            </div>
            <div className="stat-item">
                <h3>{statistics.coverage.covered}/{statistics.coverage.total}</h3>
                <p>Courses réalisées</p>
            </div>
            <div className="stat-item">
                <h3>{statistics.totalPbCount}</h3>
                <p>Temps enregistrés</p>
            </div>
            <div className="stat-item">
                <h3>{statistics.approvedRate}%</h3>
                <p>Temps acceptés</p>
            </div>
            <div className="stat-item">
                <h3>{statistics.rankings.top3}</h3>
                <p>Temps en top 3</p>
            </div>
        </div>
    </>
}

export default MultipleStats;