import { useState } from "react";

import EditPanel from "../../components/EditPanel/EditPanel.jsx";
import Label from "../../components/Label/Label.jsx";
import Modal from "../../components/Modal/Modal.jsx";
import { dictionaryData } from "../../utils/api/dictionaries.js";

const EditDictionaryValue = ({ dictionary, item, categories, onClose, onUpdate }) => {
  const [name, setName] = useState(item.name ?? "");
  const [categoryId, setCategoryId] = useState(item.category_id ?? "");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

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
    void persist(() => {
      const data = dictionaryData(dictionary, { name, category_id: categoryId });
      return item.id ? dictionary.api.update(item.id, data) : dictionary.api.add(data);
    });
  };

  const remove = () => {
    if (window.confirm("Удалить запись из справочника?")) {
      void persist(() => dictionary.api.remove(item.id));
    }
  };

  return (
    <Modal title={item.id ? "Запись справочника" : "Новая запись справочника"} onClose={close}>
      <EditPanel error={error} pending={pending} onSave={save} onDelete={item.id ? remove : undefined} onCancel={close}>
        <div className="form-stack">
          <div>
            <Label htmlFor="dictionary-name" text="Название" />
            <input id="dictionary-name" required value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          {dictionary.hasCategory && (
            <div>
              <Label htmlFor="dictionary-category" text="Категория" />
              <select
                id="dictionary-category"
                required
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
              >
                <option value="">Выберите категорию</option>
                {categories.map(({ id, name: label }) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </EditPanel>
    </Modal>
  );
};

export default EditDictionaryValue;
