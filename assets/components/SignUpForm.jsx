import React, { useState } from "react";
import "../styles/app.css";
import "../styles/homepage.css";
import "../styles/fonts.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEyeSlash, faEye, faCircle, faCheck } from "@fortawesome/free-solid-svg-icons";
import Swal from "sweetalert2";
import withReactContent from 'sweetalert2-react-content';
import RegistrationSuccess from "./RegistrationSuccess";


export default function SignUpForm()
{
    const [isFirstPasswordRevealed, setIsFirstPasswordRevealed] = useState(false);
    const [isSecondPasswordRevealed, setIsSecondPasswordRevealed] = useState(false);

    const [passwordRules, setPasswordRules] = useState(checkPasswordSecurity(""));
    const [usernameRules, setUsernameRules] = useState(checkUsernameSecurity(""));

    const handleSwitchEye = (index) => {
        if(index === 1)
        {
            setIsFirstPasswordRevealed(!isFirstPasswordRevealed);
        } else if(index === 2){
            setIsSecondPasswordRevealed(!isSecondPasswordRevealed);
        }
    }

    const handleSubmit = (e) => {
        e.preventDefault();

        const email = document.getElementById("inputEmail").value;

        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if(!emailRegex.test(email))
        {
            handleFormErrorFront("Vous devez saisir un email valide.");
            return;
        }

        const usernameInput = document.getElementById("inputUsername");
        const username = usernameInput.value;

        let usernameSecurity = checkUsernameSecurity(username);
        let isUsernameSecured = true;
        usernameSecurity.forEach((item) => {
            isUsernameSecured = isUsernameSecured && item.isChecked;
        });
        
        if(!isUsernameSecured)
        {
            handleFormErrorFront("Le pseudo doit faire au minimum 5 caractères");
            return;
        }

        const passwordInput = document.getElementById("inputPassword");
        const password = passwordInput.value;

        const confirmedPasswordInput = document.getElementById("inputPasswordConfirm");
        const confirmedPassword = confirmedPasswordInput.value;

        if(password !== confirmedPassword)
        {
            handleFormErrorFront("Les deux mots des passe ne correspondent pas.");
            return;
        }

        let passwordSecurity = checkPasswordSecurity(password);
        let isPasswordSecured = true;
        passwordSecurity.forEach((item) => {
            isPasswordSecured = isPasswordSecured && item.isChecked;
        });
        if(!isPasswordSecured)
        {
            handleFormErrorFront("Le mot de passe ne respecte pas les conventions.");
            return;
        }

        const payload = {
            email: email,
            pseudo: username,
            password: password,
            confirmedPassword: confirmedPassword
        };

        fetch('/api/register/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        })
        .then(async res => {
    
            const text = await res.text();
    
            let data = JSON.parse(text);
    
            if (!res.ok) {
                throw new Error(data.message || 'Erreur inconnue');
            }
       
            if (data['statut'] === 'success') {
                withReactContent(Swal).fire({
                    html: <RegistrationSuccess />,
                    icon: 'success',
                    background: '#1f2937',
                    color: '#fff',
                    iconColor: '#10b981',
                    confirmButtonText: 'OK',
                    customClass: {
                        popup: 'rounded-xl',
                        confirmButton: 'swal-confirm-btn'
                    }
                });
            } else {
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: data['statut'],
                    title: data['message'],
                    showConfirmButton: false,
                    timer: 4000,
                    timerProgressBar: true,
                });
            }
    
            return;
        })
        .catch(error => {
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'error',
                title: "Une erreur est survenue lors de l'inscription",
                showConfirmButton: false,
                timer: 4000,
                timerProgressBar: true,
            });
        });
    }

    const handleFormErrorFront = (message) => {
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'error',
            title: message,
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
        });
    }

    const handlePasswordChange = (e) => {
        const password = e.target.value;
        setPasswordRules(checkPasswordSecurity(password));
    }

    const handleUsernameChange = (e) => {
        const username = e.target.value;
        setUsernameRules(checkUsernameSecurity(username));
    }

    function checkPasswordSecurity(password)
    {
        const rules = [];

        rules.push({
            label: "Doit contenir au moins 8 caractères",
            isChecked: password.length >= 8
        });

        const regexMajuscule = /[A-Z]+/;

        rules.push({
            label: "Doit contenir au moins une majuscule",
            isChecked: regexMajuscule.test(password)
        });

        const regexSpecialChar = /[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/`~';]/;

        rules.push({
            label: "Doit contenir au moins un caractère spécial",
            isChecked: regexSpecialChar.test(password)
        });

        return rules;
    }
    
    function checkUsernameSecurity(password)
    {
        const rules = [];

        rules.push({
            label: "Doit contenir au moins 5 caractères",
            isChecked: password.length >= 5
        });

        return rules;
    }

    return (
        <div className="main-container">
            <div className="app-wrapper border-gradient-base">
                <div className="form-content">
                    <form method="post" onSubmit={handleSubmit}>
                        <div className="form-title">
                            <span>Créer un compte</span>
                        </div>
                        <div className="form-fields signup">
                            <div className="form-item">
                                <label htmlFor="inputEmail">Email</label>
                                <div className="input-password-container">
                                    <input
                                    type="email"
                                    name="email"
                                    id="inputEmail"
                                    className="form-control"
                                    autoComplete="email"
                                    required
                                    />
                                </div>
                            </div>
                            <div className="form-item">
                                <label htmlFor="inputUsername">Pseudo</label>
                                <div className="input-password-container">
                                    <input type="text" name="username" id="inputUsername" onChange={handleUsernameChange} className="form-control" autoComplete="username" required />
                                </div>
                                <div className="password-check-container">
                                    { usernameRules.length > 0 && usernameRules.map((value, index) => {
                                        const iconClass = value.isChecked ? "fa-password-icon fa-icon-checked" : "fa-password-icon";
                                        return (
                                            <div className="password-check-item" key={index}>
                                                <FontAwesomeIcon 
                                                    className={iconClass}
                                                    icon={value.isChecked ? faCheck : faCircle} 
                                                    color="white" 
                                                    size="xs"
                                                />
                                                    { value.label }
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                            
                            <div className="form-item">
                                <label htmlFor="inputPassword">Mot de passe</label>
                                <div className="input-password-container">
                                    <input type={isFirstPasswordRevealed ? "text" : "password"} onChange={handlePasswordChange} name="password" id="inputPassword" className="form-control" required />
                                    <span className="faIconReact" onClick={() => handleSwitchEye(1) }>
                                        <FontAwesomeIcon icon={isFirstPasswordRevealed ? faEye : faEyeSlash} size="lg" />
                                    </span>
                                </div>
                                <div className="password-check-container">
                                    { passwordRules.length > 0 && passwordRules.map((value, index) => {
                                        const iconClass = value.isChecked ? "fa-password-icon fa-icon-checked" : "fa-password-icon";
                                        return (
                                            <div className="password-check-item" key={index}>
                                                <FontAwesomeIcon 
                                                    className={iconClass}
                                                    icon={value.isChecked ? faCheck : faCircle} 
                                                    color="white" 
                                                    size="xs"
                                                />
                                                 { value.label }
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                            <div className="form-item">
                                <label htmlFor="inputPasswordConfirm">Répéter le mot de passe</label>
                                <div className="input-password-container">
                                    <input type={isSecondPasswordRevealed ? "text" : "password"} name="passwordConfirm" id="inputPasswordConfirm" className="form-control" required />
                                    <span className="faIconReact" onClick={() => handleSwitchEye(2) }>
                                         <FontAwesomeIcon icon={isSecondPasswordRevealed ? faEye : faEyeSlash} size="lg"/>
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="form-submit-part">
                            <button className="" type="submit">
                                S'inscrire
                            </button>
                        </div>
                    </form>
                    <div class="register-link">
                        Déjà un compte ? <a href="/login"> Se connecter</a>
                    </div>
                </div>
            </div>
        </div>
    );
}