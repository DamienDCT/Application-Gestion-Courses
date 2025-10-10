import React, { useContext, useState } from "react";
import AskCompare from "./AskCompare";
import TrackComparison from "./TrackComparison";
import { PageTitleContext } from '../context/PageTitleContext';
import Swal from "sweetalert2";

export default function CompareDashboard(){

    const { setPageTitle } = useContext(PageTitleContext);

    setPageTitle("compare");

    const [usernameToCompare, setUsernameToCompare] = useState("");
    const [comparisonTrigger, setComparisonTrigger] = useState(false);

    const handleStartComparison = (value) => {
        if(value === "")
        {
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'warning',
                title: "Vous devez sélectionner un utilisateur pour pouvoir comparer !",
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true,
            });
            return;
        }

        setUsernameToCompare(value);
        setComparisonTrigger(!comparisonTrigger);
    }

    return (
        <>
            <AskCompare onStartComparison={handleStartComparison}/>
            <TrackComparison usernameToCompare={usernameToCompare} comparisonTrigger={comparisonTrigger}/>
        </>
    )
}