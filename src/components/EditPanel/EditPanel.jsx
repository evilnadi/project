import Button from "../Button/Button.jsx";
import Card from "../Card/Card.jsx";

import "./styles.css";

const EditPanel = ({ title, error, pending, onSave, onDelete, onCancel, children }) => (
  <Card>
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      {title && <h2 className="edit-title">{title}</h2>}
      <fieldset disabled={pending}>{children}</fieldset>
      {error && (
        <p role="alert" className="save-error">
          {error}
        </p>
      )}
      <div className="edit-buttons-section">
        <Button buttonType="submit" disabled={pending}>
          Сохранить
        </Button>
        {onCancel && (
          <Button type="secondary" onClick={onCancel} disabled={pending}>
            Отмена
          </Button>
        )}
        {onDelete && (
          <Button type="danger" onClick={onDelete} disabled={pending}>
            Удалить
          </Button>
        )}
      </div>
    </form>
  </Card>
);

export default EditPanel;
