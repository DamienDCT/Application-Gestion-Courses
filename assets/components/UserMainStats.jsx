    import React from 'react';
    import '../styles/userMainStats.css';

    function UserMainStats() {
        return (
            <div className="user-main-stats border-gradient">
                <div className="user-stats-best-image-wrapper">
                    <div className="user-stats-best-image">
                        <img src="/uploads/sprites/trackExample.png" alt="Meilleur temps" />
                    </div>
                </div>
                <div className="user-stats-container">
                    <div className="user-stats">
                        <div className="user-stat">
                            <span className="stat-value">46</span>
                            <span className="stat-label">temps</span>
                        </div>
                        <div className="user-stat">
                            <span className="stat-value">46</span>
                            <span className="stat-label">temps</span>
                        </div>
                        <div className="user-stat">
                            <span className="stat-value">46</span>
                            <span className="stat-label">temps</span>
                        </div>
                    </div>
                    {/* <div className="user-preferences"> */}
                        <div className="preference">
                            Course préférée : Course très longue et très difficile
                        </div>
                        <div className="preference">
                            Meilleur classement : Course très longue et très difficile
                        </div>
                    {/* </div> */}
                </div>
            </div>
        );
    }

    export default UserMainStats;