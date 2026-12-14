import { useState } from "react";

import EditPanel from "../../components/EditPanel/EditPanel.jsx";
import FaultCauseForm from "../../components/FaultCauseForm/FaultCauseForm.jsx";
import Modal from "../../components/Modal/Modal.jsx";
import { deleteFaultCause, saveFaultCause, validateFaultCause } from "../../utils/api/faultCauses.js";

const EditFaultCause = ({ cause, choices, onClose, onUpdate }) => {
  const [draft, setDraft] = useState(cause);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const changeField = (name, value) => setDraft((previous) => ({ ...previous, [name]: value }));

  const close = () => {
    if (!pending) {
      onClose();
    }
  };

  const persist = async (operation) => {
    setPending(true);
    setError("");

    try {
      await operation();
      onUpdate();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  };

  const save = () => {
    const { errors: validation, data } = validateFaultCause(draft);
    setErrors(validation);

    if (Object.keys(validation).length === 0) {
      void persist(() => saveFaultCause(data, cause.id));
    }
  };

  const remove = () => {
    if (window.confirm("Удалить причину поломки и все её связи с признаками?")) {
      void persist(() => deleteFaultCause(cause.id));
    }
  };

  return (
    <Modal title={cause.id ? "Причина поломки" : "Новая причина поломки"} onClose={close}>
      <EditPanel
        error={error}
        pending={pending}
        onSave={save}
        onDelete={cause.id ? remove : undefined}
        onCancel={close}
      >
        <FaultCauseForm cause={draft} choices={choices} errors={errors} onChange={changeField} />
      </EditPanel>
    </Modal>
  );
};

export default EditFaultCause;
