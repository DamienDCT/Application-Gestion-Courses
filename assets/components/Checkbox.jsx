import React from "react";
import "../styles/checkbox.css";

function Checkbox({ onCheckboxChanged }) {
  return (
    <label className="form-item-checkbox" htmlFor="checkbox-old-pb">
      Afficher tous les PBs
      <input
        id="checkbox-old-pb"
        name="checkbox-old-pb"
        className="input-checkbox"
        type="checkbox"
        onChange={onCheckboxChanged}
      />
      <span className="toggle-switch" />
    </label>
  );
}

export default Checkbox;
