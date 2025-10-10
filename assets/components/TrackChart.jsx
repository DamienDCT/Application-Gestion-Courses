import React, { useState, useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import 'chart.js/auto'; // important pour le registre global
import '../styles/trackChart.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons/faChevronRight';

function formatTime(ms) {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const milliseconds = ms % 1000;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}:${String(milliseconds).padStart(3, '0')}`;
}

function getYBounds(data) {
  const allTimes = data.flatMap(day => [day.averageTime, day.bestTime]);
  if (allTimes.length === 0) return { min: 0, max: 10000 };

  const min = Math.min(...allTimes);
  const max = Math.max(...allTimes);

  return {
    min: Math.max(0, min - 5000), // On ne descend pas sous 0
    max: max + 5000
  };
}




function TrackChart({ weeklyPBs, trackName }) {
  const [currentWeek, setCurrentWeek] = useState(getISOWeekString(new Date()));

    const currentWeekAverages = useMemo(() => {
        return (weeklyPBs[currentWeek] || []).sort((a, b) => new Date(a.date) - new Date(b.date));
    }, [weeklyPBs, currentWeek]);

    const chartData = useMemo(() => {
        return {
            labels: currentWeekAverages.map(day => new Date(day.date).toLocaleDateString()),
            datasets: [ 
                {
                    label: 'Temps moyen',
                    data: currentWeekAverages.map(day => day.averageTime),
                    borderColor: 'blue',
                    backgroundColor: 'rgba(0, 0, 255, 0.2)',
                },
                {
                    label: 'Meilleur temps',
                    data: currentWeekAverages.map(day => ({
                        x: new Date(day.date).toLocaleDateString(),
                        y: day.bestTime,
                        user: day.bestUser, // <-- ajoute ici le nom du joueur
                    })),
                    borderColor: 'green',
                    backgroundColor: 'rgba(0, 255, 0, 0.2)',
                }
            ],
        };
    }, [currentWeekAverages]);
const { min, max } = getYBounds(currentWeekAverages);
  const options = {
    scales: {
      y: {
        min,
        max,
        ticks: {
          color: '#ffffff', // blanc
          callback: value => formatTime(value),
        },
        title: {
          display: true,
          text: 'Temps (MM:SS:MS)',
          color: '#ffffff', // blanc
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)', // grille fine blanche
        },
      },
      x: {
        ticks: {
          color: '#ffffff', // blanc
        },
        title: {
          display: true,
          text: 'Joueur (date)',
          color: '#ffffff', // blanc
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      },
    },
    maintainAspectRatio: false, // Permet d’avoir un conteneur flexible
    plugins: {
      legend: {
        labels: {
          color: '#ffffff', // blanc
        },
      },
      tooltip: {
        backgroundColor: '#333333', // fond tooltip sombre
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        callbacks: {
          label: (ctx) => {
            const dataset = ctx.dataset.label;
            const raw = ctx.raw;

            if (typeof raw === 'object' && raw !== null && raw.user) {
              return `${dataset} : ${formatTime(raw.y)} (${raw.user})`;
            }

            return `${dataset} : ${formatTime(ctx.raw)}`;
          },
        },
      },
    },
    backgroundColor: '#000000', // Chart.js ne gère pas directement le fond ici
  };

    const nextWeek = getNextWeek(currentWeek);
    const isNextWeekDisabled = isWeekInFuture(nextWeek);

    const handleNextWeek = () => {
      const nextWeek = getNextWeek(currentWeek);
      if (isWeekInFuture(nextWeek)) return;
      setCurrentWeek(nextWeek);
    };

  return (
    <div className="track-chart-container border-gradient">
      <div className="graphic-wrapper">
        <p className="widget-title">Statistiques de {trackName}</p>
        <div className="graphic-controls-wrapper">
          <div className="change-week-button" onClick={() => setCurrentWeek(getPreviousWeek(currentWeek))}>
            <FontAwesomeIcon icon={faChevronRight} rotation="180" color="white" size="2x"/>
          </div>
          <span className="current-week">{formatWeekRange(currentWeek)}</span>
          <div
            className={`change-week-button ${isNextWeekDisabled ? 'disabled' : ''}`}
            onClick={() => {
              if (!isNextWeekDisabled) handleNextWeek();
            }}
          >
            <FontAwesomeIcon icon={faChevronRight} color="white" size="2x" />
          </div>
        </div>
  
          <div className="chart-wrapper">
            {currentWeekAverages.length === 0 ? (
              <p>Aucun temps enregistré cette semaine</p>
            ) : (
            <Line data={chartData} options={options} />
            )}
          </div>
      </div>
    </div>
  );
}

function getISOWeekString(date) {
  const tempDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = tempDate.getUTCDay() || 7;
  tempDate.setUTCDate(tempDate.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tempDate.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((tempDate - yearStart) / 86400000) + 1) / 7);

  const year = tempDate.getUTCFullYear();
  const week = weekNo.toString().padStart(2, '0');

  //console.log(`${year}-${week}`);

  return `${year}-${week}`;
}

/**
 * Convertit un identifiant de semaine ISO (ex : année = 2025, semaine = 27)
 * en un objet Date représentant le LUNDI de cette semaine.
 */
function getDateFromISOWeek(year, week) {
  // On commence par approximer la date du début de la semaine :
  const simple = new Date(Date.UTC(year, 0, 1 + (week - 1) * 7)); // UTC = pas de fuseau horaire
  const dow = simple.getUTCDay(); // getUTCDay() : 0 (dimanche) à 6 (samedi)
  
  // On calcule le décalage pour tomber sur un lundi
  const ISOweekStart = simple;
  if (dow <= 4) {
    // Si on est dimanche-lundi-mardi-mercredi-jeudi : on recule jusqu’au lundi
    ISOweekStart.setUTCDate(simple.getUTCDate() - dow + 1);
  } else {
    // Sinon (vendredi-samedi-dimanche), on avance jusqu’au prochain lundi
    ISOweekStart.setUTCDate(simple.getUTCDate() + 8 - dow);
  }

  return ISOweekStart;
}

/**
 * À partir d’un identifiant "2025-27", retourne un label lisible :
 * ex : "du 30 juin au 6 juillet 2025"
 */
function formatWeekRange(weekId) {
  const [yearStr, weekStr] = weekId.split("-"); // Extrait "2025" et "27"
  const year = parseInt(yearStr, 10);
  const week = parseInt(weekStr, 10);

  const startDate = getDateFromISOWeek(year, week); // Lundi
  const endDate = new Date(startDate);              // Copie
  endDate.setDate(startDate.getDate() + 6);         // Dimanche de la semaine

  const formatOptions = { day: 'numeric', month: 'long' };
  const startStr = startDate.toLocaleDateString('fr-FR', formatOptions);
  const endStr = endDate.toLocaleDateString('fr-FR', formatOptions);

  return `du ${startStr} au ${endStr} ${year}`;
}

function getNextWeek(weekString) {
  const [yearStr, weekStr] = weekString.split("-");
  const year = parseInt(yearStr);
  const week = parseInt(weekStr);

  const date = getDateFromISOWeek(year, week);
  date.setUTCDate(date.getUTCDate() + 7);

  return getISOWeekString(date);
}


function getPreviousWeek(weekString) {
  const [yearStr, weekStr] = weekString.split("-");
  const year = parseInt(yearStr);
  const week = parseInt(weekStr);

  const date = getDateFromISOWeek(year, week);
  date.setUTCDate(date.getUTCDate() - 7);

  return getISOWeekString(date);
}

function isWeekInFuture(weekString) {
  const [yearStr, weekStr] = weekString.split("-");
  const year = parseInt(yearStr);
  const week = parseInt(weekStr);

  const weekStartDate = getDateFromISOWeek(year, week);
  const weekEndDate = new Date(weekStartDate);
  weekEndDate.setDate(weekStartDate.getDate() + 6);
  weekStartDate.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0); // nettoie l'heure

  // La semaine est dans le futur seulement si elle commence **après** aujourd’hui
  console.log(weekStartDate);
  console.log(today);
  return weekStartDate > today;
}

export default TrackChart;