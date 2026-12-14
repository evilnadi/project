import { useEffect, useState } from "react";

import Button from "../../components/Button/Button.jsx";
import Label from "../../components/Label/Label.jsx";
import { equipmentTypes, failureSymptoms } from "../../utils/api/dictionaries.js";

const FaultFilters = ({ onApply, onClear }) => {
  const [equipmentId, setEquipmentId] = useState("");
  const [symptomId, setSymptomId] = useState("");
  const [options, setOptions] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    Promise.all([equipmentTypes.api.list(signal), failureSymptoms.api.list(signal)])
      .then(([equipment, symptoms]) => {
        if (!signal.aborted) {
          setOptions({ equipment, symptoms });
        }
      })
      .catch((loadError) => {
        if (!signal.aborted) {
          setError(loadError.message);
        }
      });
    return () => controller.abort();
  }, []);

  const clear = () => {
    setEquipmentId("");
    setSymptomId("");
    onClear();
  };

  return (
    <form
      className="table-filters"
      onSubmit={(event) => {
        event.preventDefault();

        if (equipmentId && symptomId) {
          onApply({ equipmentId, symptomId });
        }
      }}
    >
      <div>
        <Label htmlFor="filter-equipment" text="Тип оборудования" />
        <select
          id="filter-equipment"
          required
          disabled={!options}
          value={equipmentId}
          onChange={(event) => setEquipmentId(event.target.value)}
        >
          <option value="">Выберите тип оборудования</option>
          {options?.equipment.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="filter-symptom" text="Признак неисправности" />
        <select
          id="filter-symptom"
          required
          disabled={!options}
          value={symptomId}
          onChange={(event) => setSymptomId(event.target.value)}
        >
          <option value="">Выберите признак</option>
          {options?.symptoms.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <div className="filter-actions">
        <Button buttonType="submit" disabled={!options}>
          Найти причины
        </Button>
        <Button type="secondary" onClick={clear} disabled={!equipmentId && !symptomId}>
          Сбросить
        </Button>
      </div>
      {error && (
        <p role="alert" className="save-error">
          {error}
        </p>
      )}
    </form>
  );
};

export default FaultFilters;
