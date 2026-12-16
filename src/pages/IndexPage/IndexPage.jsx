import { useEffect, useState } from "react";

import Button from "../../components/Button/Button.jsx";
import Card from "../../components/Card/Card.jsx";
import PageLayout from "../../components/PageLayout/PageLayout.jsx";
import { TablePager } from "../../components/SelectTable/SelectTable.jsx";
import { causeTypes, equipmentTypes } from "../../utils/api/dictionaries.js";
import { getFaultCauses } from "../../utils/api/faultCauses.js";
import EditFaultCause from "./EditFaultCause.jsx";

import "./styles.css";

const columns = [
  { key: "equipment", title: "Тип оборудования" },
  { key: "cause", title: "Причина поломки" },
];

const IndexPage = () => {
  const [query, setQuery] = useState({ page: 1, pageSize: 10, sort: { field: "id", direction: "asc" } });
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);
  const [choices, setChoices] = useState(null);
  const [choicesError, setChoicesError] = useState("");
  const [editor, setEditor] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    Promise.all([equipmentTypes.api.list(signal), causeTypes.api.list(signal)])
      .then(([equipment, causes]) => {
        if (!signal.aborted) {
          setChoices({ equipment, causes });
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

    getFaultCauses({ ...query, signal })
      .then((data) => {
        if (signal.aborted) {
          return;
        }

        const lastPage = data.total === null ? query.page : Math.max(1, Math.ceil(data.total / query.pageSize));

        if (query.page > lastPage) {
          setQuery({ ...query, page: lastPage });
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

  const changeSort = (field) => {
    const direction = query.sort.field === field && query.sort.direction === "asc" ? "desc" : "asc";
    setQuery({ ...query, page: 1, sort: { field, direction } });
  };

  const update = () => {
    setEditor(null);
    setQuery((previous) => ({ ...previous }));
  };

  return (
    <PageLayout title="Причины поломок оборудования">
      <Card>
        <div className="table-title">
          <div>
            <h2>Каталог причин</h2>
            {current && current.total !== null && <p className="muted">Записей: {current.total}</p>}
          </div>
          <Button disabled={!choices} onClick={() => setEditor({})}>
            Добавить причину
          </Button>
        </div>
        {choicesError && (
          <p role="alert" className="save-error">
            {choicesError}
          </p>
        )}
        {error && (
          <p role="alert" className="save-error">
            {error}{" "}
            <Button type="secondary" onClick={update}>
              Повторить
            </Button>
          </p>
        )}
        {!current && !error && <p role="status">Загружаем причины…</p>}
        {current && (
          <>
            <div className="table-scroll">
              <table className="item-table">
                <thead>
                  <tr>
                    {columns.map(({ key, title }) => (
                      <th
                        key={key}
                        scope="col"
                        aria-sort={
                          query.sort.field === key
                            ? query.sort.direction === "asc"
                              ? "ascending"
                              : "descending"
                            : "none"
                        }
                      >
                        <button type="button" className="table-link" onClick={() => changeSort(key)}>
                          {title}
                        </button>
                      </th>
                    ))}
                    <th scope="col">Категория</th>
                    <th scope="col">Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {current.items.length === 0 && (
                    <tr>
                      <td colSpan={4}>Причин пока нет.</td>
                    </tr>
                  )}
                  {current.items.map((cause) => (
                    <tr
                      key={cause.id}
                      className={editor?.id === cause.id ? "selected" : ""}
                      onClick={() => {
                        if (choices) {
                          setEditor(cause);
                        }
                      }}
                    >
                      <td>{cause.equipment_types?.name ?? cause.equipment_type_id}</td>
                      <td>{cause.cause_types?.name ?? cause.cause_type_id}</td>
                      <td>{cause.cause_types?.fault_categories?.name ?? "—"}</td>
                      <td>
                        <button
                          type="button"
                          className="table-link"
                          onClick={(event) => {
                            event.stopPropagation();
                            setEditor(cause);
                          }}
                          disabled={!choices}
                        >
                          Открыть
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="catalog-footer">
              <label>
                На странице{" "}
                <select
                  value={query.pageSize}
                  onChange={(event) => setQuery({ ...query, page: 1, pageSize: Number(event.target.value) })}
                >
                  {[10, 20, 50].map((size) => (
                    <option value={size} key={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>
              <TablePager
                page={query.page}
                pageSize={query.pageSize}
                total={current.total}
                itemCount={current.items.length}
                onPage={(page) => setQuery({ ...query, page })}
              />
            </div>
          </>
        )}
      </Card>
      {editor && (
        <EditFaultCause
          key={editor.id ?? "new"}
          cause={editor}
          choices={choices}
          onClose={() => setEditor(null)}
          onUpdate={update}
        />
      )}
    </PageLayout>
  );
};

export default IndexPage;
