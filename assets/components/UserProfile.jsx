import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faPen, faLock } from '@fortawesome/free-solid-svg-icons';
import { fetchKarts } from '../api/ApiKart.js';
import { fetchCharacters } from '../api/ApiCharacter.js';
import { fetchTracks } from '../api/ApiTrack.js';
import Swal from 'sweetalert2';
import '../styles/userProfile.css';
import { getConnectedUser, savePreferences } from '../api/ApiUser.js';
import { toPayload } from '../api/ApiHelper.js';

const MIN_PASSWORD_LENGTH = 8;

const FAVORITE_FIELDS = [
  { key: 'kartId',      label: 'Kart préféré',       optionsKey: 'karts',      getLabel: (kart) => kart.name },
  { key: 'characterId', label: 'Personnage préféré', optionsKey: 'characters', getLabel: (character) => character.name },
  { key: 'mapId',       label: 'Map préférée',       optionsKey: 'tracks',     getLabel: (track) => track.trackName },
];

const EMPTY_PASSWORD_FORM = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

const PASSWORD_FIELDS = [
  { name: 'currentPassword', label: 'Mot de passe actuel',               autoComplete: 'current-password' },
  { name: 'newPassword',     label: 'Nouveau mot de passe',              autoComplete: 'new-password' },
  { name: 'confirmPassword', label: 'Confirmer le nouveau mot de passe', autoComplete: 'new-password' },
];

const getFavorites = (user) => ({
  kartId:      user?.preferences?.kartId ?? '',
  characterId: user?.preferences?.characterId ?? '',
  mapId:       user?.preferences?.trackId ?? '',
});

function validatePassword({ currentPassword, newPassword, confirmPassword }) {
  if (!currentPassword || !newPassword || !confirmPassword) return 'Tous les champs sont requis.';
  if (newPassword.length < MIN_PASSWORD_LENGTH) return `Le nouveau mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`;
  if (newPassword !== confirmPassword) return 'Les mots de passe ne correspondent pas.';
  if (newPassword === currentPassword) return "Le nouveau mot de passe doit être différent de l'actuel.";
  return null;
}

/** Un favori : affichage simple, ou select en mode édition */
function FavoriteField({ label, options, getLabel, value, isEditing, onChange }) {
  const selected = options.find((option) => String(option.id) === String(value));

  return (
    <div className="favorite-field">
      <span className="favorite-label">{label}</span>
      {isEditing ? (
        <div className="profile-select-container">
          <select className="profile-select" value={value} onChange={(e) => onChange(e.target.value)}>
            <option value="">Aucun</option>
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {getLabel(option)}
              </option>
            ))}
          </select>
          <FontAwesomeIcon icon={faChevronDown} className="profile-select-chevron" />
        </div>
      ) : (
        <span className="favorite-value">{selected ? getLabel(selected) : 'Aucun'}</span>
      )}
    </div>
  );
}

/** Formulaire de changement de mot de passe */
function PasswordForm({ onSubmit, onCancel }) {
  const [form, setForm]   = useState(EMPTY_PASSWORD_FORM);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const validationError = validatePassword(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    onSubmit(form);
    setForm(EMPTY_PASSWORD_FORM);
  };

  return (
    <form className="password-form" onSubmit={handleSubmit} noValidate>
      {PASSWORD_FIELDS.map(({ name, label, autoComplete }) => (
        <label key={name} className="password-field">
          <span className="favorite-label">{label}</span>
          <input
            className="profile-input"
            type="password"
            name={name}
            value={form[name]}
            onChange={handleChange}
            autoComplete={autoComplete}
          />
        </label>
      ))}

      {error && <p className="profile-error">{error}</p>}

      <div className="profile-actions">
        <button type="button" className="profile-button profile-button--ghost" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="profile-button border-gradient">
          Enregistrer
        </button>
      </div>
    </form>
  );
}

function UserProfile({ isCurrentUser = true }) {
  const [options, setOptions]               = useState({ karts: [], characters: [], tracks: [] });
  const [favorites, setFavorites]           = useState(null);
  const [draftFavorites, setDraftFavorites] = useState(favorites);
  const [isEditing, setIsEditing]           = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState(null);
  const [user, setUser]                     = useState(null);



  const showToast = (icon, title) =>
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon,
      title,
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
    });

    useEffect(() => {
    Promise.all([fetchKarts(), fetchCharacters(), fetchTracks()])
      .then(([karts, characters, tracks]) => setOptions({ karts, characters, tracks }))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Initialisation : on affiche les favoris, SANS sauvegarder
  useEffect(() => {
    getConnectedUser()
      .then((data) => {
        setUser(data);
        setFavorites(getFavorites(data));
      })
      .catch((err) => setError(err.message));
  }, []);

  const startEditing = () => {
    setDraftFavorites(favorites);
    setIsEditing(true);
  };

  const handleFavoriteChange = (key, value) => {
    setDraftFavorites((prev) => ({ ...prev, [key]: value }));
  };

  const hasChanges = (a, b) =>
    Object.keys(a).some((key) => String(a[key]) !== String(b[key]));

  // Seul endroit où savePreferences est appelé : le clic sur "Enregistrer"
  const saveFavorites = async () => {
    if (!hasChanges(draftFavorites, favorites)) {
      setIsEditing(false);
      return;
    }

    try {
      await savePreferences(toPayload(draftFavorites));
      setFavorites(draftFavorites);
      setIsEditing(false);
      showToast('success', 'Vos favoris ont bien été enregistrés');
    } catch (err) {
      showToast('error', err.message || "Une erreur est survenue lors de l'enregistrement des favoris");
    }
  };

  const handlePasswordSubmit = () => {
    setIsPasswordOpen(false);
  };

  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!user || !favorites || loading) return <p>Chargement...</p>;

  const displayedFavorites = isEditing ? draftFavorites : favorites;

  // return (
  //   <>
  //     coucou c moi
  //   </>
  // )
  return (
    <div className="profile-container border-gradient">
      <div className="profile-identity">
        <div>
          <p className="profile-username">Profil de {user.username}</p>
        </div>
      </div>

      <section className="profile-section">
        <div className="profile-section-header">
          <p className="profile-title">Mes favoris</p>
          {isCurrentUser && !isEditing && (
            <button type="button" className="profile-button border-gradient" onClick={startEditing}>
              Modifier <FontAwesomeIcon icon={faPen} />
            </button>
          )}
        </div>

        <div className="favorites-list">
          {FAVORITE_FIELDS.map(({ key, label, optionsKey, getLabel }) => (
            <FavoriteField
              key={key}
              label={label}
              options={options[optionsKey]}
              getLabel={getLabel}
              value={displayedFavorites[key]}
              isEditing={isEditing}
              onChange={(value) => handleFavoriteChange(key, value)}
            />
          ))}
        </div>

        {isEditing && (
          <div className="profile-actions">
            <button type="button" className="profile-button profile-button--ghost" onClick={() => setIsEditing(false)}>
              Annuler
            </button>
            <button type="button" className="profile-button border-gradient" onClick={saveFavorites}>
              Enregistrer
            </button>
          </div>
        )}
      </section>

      {isCurrentUser && (
        <section className="profile-section">
          <div className="profile-section-header">
            <p className="profile-title">Sécurité</p>
            {!isPasswordOpen && (
              <button type="button" className="profile-button border-gradient" onClick={() => setIsPasswordOpen(true)}>
                Changer le mot de passe <FontAwesomeIcon icon={faLock} />
              </button>
            )}
          </div>

          {isPasswordOpen && (
            <PasswordForm onSubmit={handlePasswordSubmit} onCancel={() => setIsPasswordOpen(false)} />
          )}
        </section>
      )}
    </div>
  );
}

export default UserProfile;