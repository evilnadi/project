import { useEffect, useState } from "react";

import Button from "../../components/Button/Button.jsx";
import Card from "../../components/Card/Card.jsx";
import EditPanel from "../../components/EditPanel/EditPanel.jsx";
import Label from "../../components/Label/Label.jsx";
import Modal from "../../components/Modal/Modal.jsx";
import PageLayout from "../../components/PageLayout/PageLayout.jsx";
import { TablePager } from "../../components/SelectTable/SelectTable.jsx";
import { failureSymptoms } from "../../utils/api/dictionaries.js";
import { describeFaultCause, listCauseOptions } from "../../utils/api/faultCauses.js";
import {
  deleteFaultCauseSymptom,
  getFaultCauseSymptoms,
  saveFaultCauseSymptom,
} from "../../utils/api/faultCauseSymptoms.js";

import "./styles.css";

const pageSize = 10;

const LinkEditor = ({ original, choices, onUpdate, onClose }) => {
  const [cause, setCause] = useState(original.fault_cause_id ?? "");
  const [symptom, setSymptom] = useState(original.symptom_id ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const editing = Boolean(original.fault_cause_id);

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
    const fault_cause_id = Number(cause);
    const symptom_id = Number(symptom);

    if (!Number.isInteger(fault_cause_id) || fault_cause_id <= 0 || !Number.isInteger(symptom_id) || symptom_id <= 0) {
      setError("Выберите причину поломки и признак.");
      return;
    }

    void persist(() => saveFaultCauseSymptom({ fault_cause_id, symptom_id }, editing ? original : undefined));
  };

  const remove = () => {
    if (window.confirm("Удалить связь между выбранной причиной и признаком?")) {
      void persist(() => deleteFaultCauseSymptom(original));
    }
  };

  return (
    <Modal title={editing ? "Связь причины и признака" : "Новая связь"} onClose={close}>
      <EditPanel error={error} pending={pending} onSave={save} onDelete={editing ? remove : undefined} onCancel={close}>
        <div className="form-stack">
          <div>
            <Label htmlFor="link-cause" text="Причина поломки" />
            <select id="link-cause" value={cause} onChange={(event) => setCause(event.target.value)} required>
              <option value="">Выберите причину</option>
              {choices.causes.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {describeFaultCause(entry)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="link-symptom" text="Признак неисправности" />
            <select id="link-symptom" value={symptom} onChange={(event) => setSymptom(event.target.value)} required>
              <option value="">Выберите признак</option>
              {choices.symptoms.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </EditPanel>
    </Modal>
  );
};

const LinksPage = () => {
  const [query, setQuery] = useState({ page: 1 });
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);
  const [choices, setChoices] = useState(null);
  const [choicesError, setChoicesError] = useState("");
  const [editor, setEditor] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    Promise.all([listCauseOptions(signal), failureSymptoms.api.list(signal)])
      .then(([causes, symptoms]) => {
        if (!signal.aborted) {
          setChoices({ causes, symptoms });
        }
      })
      .catch((error) => {
        if (!signal.aborted) {
          setChoicesError(error.message);
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getFaultCauseSymptoms({ ...query, pageSize, signal })
      .then((data) => {
        if (signal.aborted) {
          return;
        }

        const lastPage = data.total === null ? query.page : Math.max(1, Math.ceil(data.total / pageSize));

        if (query.page > lastPage) {
          setQuery({ page: lastPage });
          return;
        }

        setResult({ query, ...data });
      })
      .catch((error) => {
        if (!signal.aborted) {
          setFailure({ query, message: error.message });
        }
      });
    return () => controller.abort();
  }, [query]);

  const current = result?.query === query ? result : null;
  const error = failure?.query === query ? failure.message : "";
  const refresh = () => setQuery((previous) => ({ ...previous }));

  const update = () => {
    setEditor(null);
    refresh();
  };

  const canAdd = Boolean(choices?.causes.length && choices?.symptoms.length);

  return (
    <PageLayout title="Связи причин и признаков">
      <Card>
        <div className="table-title">
          <h2>Связи</h2>
          <Button disabled={!canAdd} onClick={() => setEditor({})}>
            Добавить связь
          </Button>
        </div>
        {choicesError && (
          <p role="alert" className="save-error">
            {choicesError}
          </p>
        )}
        {choices && choices.causes.length === 0 && (
          <p className="muted">Сначала добавьте причину в каталог причин поломок.</p>
        )}
        {choices && choices.symptoms.length === 0 && (
          <p className="muted">Для создания связи нужен признак из справочника.</p>
        )}
        {error && (
          <p role="alert" className="save-error">
            {error}{" "}
            <Button type="secondary" onClick={refresh}>
              Повторить
            </Button>
          </p>
        )}
        {!current && !error && <p role="status">Загружаем связи…</p>}
        {current && (
          <>
            <div className="table-scroll">
              <table className="item-table links-table">
                <thead>
                  <tr>
                    <th scope="col">Оборудование и причина</th>
                    <th scope="col">Признак неисправности</th>
                    <th scope="col">Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {current.items.length === 0 && (
                    <tr>
                      <td colSpan={3}>Связей пока нет.</td>
                    </tr>
                  )}
                  {current.items.map((item) => (
                    <tr key={item.fault_cause_id + ":" + item.symptom_id}>
                      <td>{describeFaultCause(item.fault_causes)}</td>
                      <td>{item.failure_symptoms?.name ?? item.symptom_id}</td>
                      <td>
                        <button
                          className="table-link"
                          type="button"
                          disabled={!choices}
                          onClick={() => setEditor(item)}
                        >
                          Открыть
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <TablePager
              page={query.page}
              pageSize={pageSize}
              total={current.total}
              itemCount={current.items.length}
              onPage={(page) => setQuery({ page })}
            />
          </>
        )}
      </Card>
      {editor && <LinkEditor original={editor} choices={choices} onUpdate={update} onClose={() => setEditor(null)} />}
    </PageLayout>
  );
};

export default LinksPage;
