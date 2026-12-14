import Button from "../Button/Button.jsx";

import "./styles.css";

const SelectTable = ({ title, items, currentId, onSelect, emptyText = "Записей пока нет." }) => (
  <div className="table-scroll">
    <table className="item-table">
      <thead>
        <tr>
          <th scope="col">{title}</th>
        </tr>
      </thead>
      <tbody>
        {items.length === 0 && (
          <tr>
            <td>{emptyText}</td>
          </tr>
        )}
        {items.map(({ id, label }) => (
          <tr key={id} className={id === currentId ? "selected" : ""}>
            <td>
              {onSelect ? (
                <button
                  className="table-link"
                  type="button"
                  onClick={() => onSelect(id)}
                  aria-pressed={id === currentId}
                >
                  {label}
                </button>
              ) : (
                label
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const TablePager = ({ page, pageSize, total, itemCount, onPage, disabled }) => {
  const pages = total === null ? null : Math.max(1, Math.ceil(total / pageSize));

  if (page === 1 && (pages === 1 || (pages === null && itemCount < pageSize))) {
    return null;
  }

  return (
    <nav className="table-footer" aria-label="Страницы результатов">
      <Button type="secondary" disabled={disabled || page <= 1} onClick={() => onPage(page - 1)}>
        Назад
      </Button>
      <span>{pages === null ? "Страница " + page : page + " из " + pages}</span>
      <Button
        type="secondary"
        disabled={disabled || (pages === null ? itemCount < pageSize : page >= pages)}
        onClick={() => onPage(page + 1)}
      >
        Вперёд
      </Button>
    </nav>
  );
};

export default SelectTable;
