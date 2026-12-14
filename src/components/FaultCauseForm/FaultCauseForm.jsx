import { useId } from "react";

import Label from "../Label/Label.jsx";

import "./styles.css";

const FaultCauseForm = ({ cause, choices, errors, onChange }) => {
  const formId = useId();
  const setField = (field) => (event) => onChange(field, event.target.value);
  const fields = [
    { name: "equipment_type_id", label: "Тип оборудования", options: choices.equipment },
    { name: "cause_type_id", label: "Причина поломки", options: choices.causes },
    { name: "diagnostic_method", label: "Способ диагностики" },
    { name: "solution", label: "Рекомендации по устранению" },
  ];

  return (
    <div className="fault-form-container">
      {fields.map(({ name, label, options }) => {
        const id = formId + "-" + name;
        const attributes = {
          id,
          value: cause[name] ?? "",
          onChange: setField(name),
          "aria-invalid": Boolean(errors[name]),
        };

        return (
          <div key={name}>
            <Label htmlFor={id} text={label} errorText={errors[name]} />
            {options ? (
              <select {...attributes}>
                <option value="">Выберите значение</option>
                {options.map((record) => (
                  <option key={record.id} value={record.id}>
                    {record.name}
                  </option>
                ))}
              </select>
            ) : (
              <textarea {...attributes} rows={3} />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default FaultCauseForm;
