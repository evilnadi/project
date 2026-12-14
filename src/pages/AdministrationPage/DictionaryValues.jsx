import Button from "../../components/Button/Button.jsx";
import Card from "../../components/Card/Card.jsx";

const DictionaryValues = ({ dictionary, data, error, readOnly, onRetry, onEdit }) => (
  <Card>
    <div className="table-title">
      <h2>{dictionary.title}</h2>
      {!readOnly && (
        <Button disabled={!data || (dictionary.hasCategory && !data.categories.length)} onClick={() => onEdit({})}>
          Добавить запись
        </Button>
      )}
    </div>
    {error && (
      <p className="save-error" role="alert">
        {error}{" "}
        <Button type="secondary" onClick={onRetry}>
          Повторить
        </Button>
      </p>
    )}
    {!data && !error && <p role="status">Загружаем справочник…</p>}
    {data && !readOnly && dictionary.hasCategory && data.categories.length === 0 && (
      <p className="muted">Сначала добавьте категорию в справочник категорий поломок.</p>
    )}
    {data && (
      <div className="table-scroll">
        <table className="item-table">
          <thead>
            <tr>
              <th scope="col">Название</th>
              {dictionary.hasCategory && <th scope="col">Категория</th>}
              {!readOnly && <th scope="col">Действия</th>}
            </tr>
          </thead>
          <tbody>
            {data.items.length === 0 && (
              <tr>
                <td colSpan={1 + Number(dictionary.hasCategory) + Number(!readOnly)}>Записей пока нет.</td>
              </tr>
            )}
            {data.items.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                {dictionary.hasCategory && <td>{item.fault_categories?.name ?? item.category_id}</td>}
                {!readOnly && (
                  <td>
                    <button type="button" className="table-link" onClick={() => onEdit(item)}>
                      Открыть
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </Card>
);

export default DictionaryValues;
