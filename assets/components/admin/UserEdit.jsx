import React, { useEffect, useState } from "react";
import "../../styles/form.css";
import { fetchKarts } from "../../api/ApiKart";
import { fetchCharacters } from "../../api/ApiCharacter";
import { fetchTracks } from "../../api/ApiTrack";
import Swal from "sweetalert2";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";

export default function UserEdit({ user, onSuccess = () => {} }) {
  const [username, setUsername] = useState(user.username || "");
  const [email, setEmail] = useState(user.email || "");
  const [kartId, setKartId] = useState(user.preferredKart?.id || "");
  const [characterId, setCharacterId] = useState(user.preferredCharacter?.id || "");
  const [trackId, setTrackId] = useState(user.preferredTrack?.id || "");

  const [karts, setKarts] = useState([]);
  const [characters, setCharacters] = useState([]);
  const [tracks, setTracks] = useState([]);

  useEffect(() => {
    fetchKarts().then(setKarts);
    fetchCharacters().then(setCharacters);
    fetchTracks().then(setTracks);
  }, []);

  // useEffect(() => {
  //   console.log(tracks);
  // }, [tracks]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      username,
      email,
      kartId,
      characterId,
      trackId,
    };

    fetch(`/api/admin/user/${user.id}/edit`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Erreur inconnue");

        Swal.fire({
          toast: true,
          position: "top-end",
          icon: data.statut,
          title: data.message,
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
        });

        onSuccess(); // pour fermer la modal ou recharger la liste
      })
      .catch((err) => {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "error",
          title: err.message || "Erreur lors de la modification",
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
        });
      });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-content">
        <div className="form-title">Modifier un User</div>

        <div className="form-item">
            <div className="form-item-select-wrapper">
                <label>Pseudo</label>
                <input
                    className="form-input form-input-constrained"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                />
            </div>
        </div>

        <div className="form-item">
            <div className="form-item-select-wrapper">
                <label>Email</label>
                <input
                    className="form-input form-input-constrained"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
            </div>
        </div>

        <div className="form-items">
          <div className="form-item-wrapper">
            <label>Kart préféré</label>
            <div className="select-container">
              <select
                className="form-select"
                value={kartId}
                onChange={(e) => setKartId(e.target.value)}
              >
                <option value="">Aucun</option>
                {karts.map((kart) => (
                  <option key={kart.id} value={kart.id}>
                    {kart.name}
                  </option>
                ))}
              </select>
              <FontAwesomeIcon icon={faChevronDown} className="chevron-icon" />
            </div>
          </div>

          <div className="form-item-wrapper">
            <label>Perso préféré</label>
            <div className="select-container">
              <select
                className="form-select"
                value={characterId}
                onChange={(e) => setCharacterId(e.target.value)}
              >
                <option value="">Aucun</option>
                {characters.map((char) => (
                  <option key={char.id} value={char.id}>
                    {char.name}
                  </option>
                ))}
              </select>
              <FontAwesomeIcon icon={faChevronDown} className="chevron-icon" />
            </div>
          </div>
        </div>

        <div className="form-item">
            <div className="form-item-select-wrapper">
                <label>Map préférée</label>
                <div className="select-container">
                    <select
                        className="form-track"
                        value={trackId}
                        onChange={(e) => setTrackId(e.target.value)}
                    >
                    <option value="">Aucun</option>
                    {tracks.map((track) => (
                        <option key={track.id} value={track.id}>
                        {track.trackName}
                        </option>
                    ))}
                    </select>
                    <FontAwesomeIcon icon={faChevronDown} className="chevron-icon" />
                </div>
            </div>
        </div>

        <div className="form-submit">
          <button type="submit">Enregistrer les modifications</button>
        </div>
      </div>
    </form>
  );
}
