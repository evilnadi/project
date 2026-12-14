import { useEffect, useState } from "react";

import Card from "../../components/Card/Card.jsx";
import PageLayout from "../../components/PageLayout/PageLayout.jsx";
import { dictionaries, faultCategories } from "../../utils/api/dictionaries.js";
import DictionaryValues from "./DictionaryValues.jsx";
import EditDictionaryValue from "./EditDictionaryValue.jsx";

import "./styles.css";

const AdministrationPage = ({ readOnly = false }) => {
  const [query, setQuery] = useState({ dictionary: dictionaries[0] });
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);
  const [editor, setEditor] = useState(null);
  const { dictionary } = query;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    Promise.all([
      dictionary.api.list(signal),
      dictionary.hasCategory && !readOnly ? faultCategories.api.list(signal) : [],
    ])
      .then(([items, categories]) => {
        if (!signal.aborted) {
          setResult({ query, items, categories });
        }
      })
      .catch((error) => {
        if (!signal.aborted) {
          setFailure({ query, message: error.message });
        }
      });
    return () => controller.abort();
  }, [dictionary, query, readOnly]);

  const current = result?.query === query ? result : null;
  const error = failure?.query === query ? failure.message : "";
  const refresh = () => setQuery({ dictionary });

  const update = () => {
    setEditor(null);
    refresh();
  };

  return (
    <PageLayout title={readOnly ? "Справочники" : "Администрирование справочников"}>
      <div className="dictionary-layout">
        <Card>
          <nav className="dictionary-nav" aria-label="Справочники">
            {dictionaries.map((entry) => (
              <button
                key={entry.key}
                type="button"
                aria-pressed={entry.key === dictionary.key}
                onClick={() => {
                  if (entry.key !== dictionary.key) {
                    setQuery({ dictionary: entry });
                  }
                }}
              >
                {entry.title}
              </button>
            ))}
          </nav>
        </Card>
        <DictionaryValues
          dictionary={dictionary}
          data={current}
          error={error}
          readOnly={readOnly}
          onRetry={refresh}
          onEdit={setEditor}
        />
      </div>
      {editor && (
        <EditDictionaryValue
          dictionary={dictionary}
          item={editor}
          categories={current.categories}
          onClose={() => setEditor(null)}
          onUpdate={update}
        />
      )}
    </PageLayout>
  );
};

export default AdministrationPage;
