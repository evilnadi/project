import { useEffect, useState } from "react";
import { Link } from "react-router";

import Card from "../../components/Card/Card.jsx";
import PageLayout from "../../components/PageLayout/PageLayout.jsx";
import { TablePager } from "../../components/SelectTable/SelectTable.jsx";
import { getFaultCauses } from "../../utils/api/faultCauses.js";
import FaultFilters from "../IndexPage/FaultFilters.jsx";

import "./styles.css";

const pageSize = 10;

const SearchPage = () => {
  const [query, setQuery] = useState(null);
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);

  useEffect(() => {
    if (!query) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    getFaultCauses({ ...query, pageSize, signal })
      .then((data) => {
        if (signal.aborted) {
          return;
        }

        const lastPage = data.total === null ? query.page : Math.max(1, Math.ceil(data.total / pageSize));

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
  return (
    <PageLayout title="Поиск причин поломок">
      <Card>
        <h2>Оборудование и признак</h2>
        <FaultFilters onApply={(filters) => setQuery({ filters, page: 1 })} onClear={() => setQuery(null)} />
      </Card>
      {!query && (
        <p className="muted">
          Выберите оборудование и наблюдаемый признак. <Link to="/causes">Открыть каталог причин</Link>
        </p>
      )}
      {query && !current && !error && <p role="status">Ищем возможные причины…</p>}
      {error && (
        <p className="save-error" role="alert">
          {error}
        </p>
      )}
      {current && (
        <section className="search-results" aria-labelledby="results-heading">
          <div className="results-heading">
            <h2 id="results-heading">Возможные причины</h2>
            {current.total !== null && <span className="muted">Всего: {current.total}</span>}
          </div>
          {current.items.length === 0 && (
            <Card>
              <p>По выбранному оборудованию и признаку причин не найдено.</p>
            </Card>
          )}
          {current.items.map((cause) => (
            <article key={cause.id}>
              <Card>
                {cause.cause_types?.fault_categories?.name && (
                  <p className="category-label">{cause.cause_types.fault_categories.name}</p>
                )}
                <h3>{cause.cause_types?.name ?? "Причина № " + cause.cause_type_id}</h3>
                <dl className="diagnosis-details">
                  <div>
                    <dt>Как проверить</dt>
                    <dd>{cause.diagnostic_method}</dd>
                  </div>
                  <div>
                    <dt>Как устранить</dt>
                    <dd>{cause.solution}</dd>
                  </div>
                </dl>
              </Card>
            </article>
          ))}
          <TablePager
            page={query.page}
            pageSize={pageSize}
            total={current.total}
            itemCount={current.items.length}
            onPage={(page) => setQuery({ ...query, page })}
          />
        </section>
      )}
    </PageLayout>
  );
};

export default SearchPage;
