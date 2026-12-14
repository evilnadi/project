import "./styles.css";

const validTypes = ["primary", "danger", "success", "warning", "secondary"];

const Button = ({ type = "primary", buttonType = "button", children, onClick, disabled }) => (
  <button
    type={buttonType}
    className={"base-button " + (validTypes.includes(type) ? type : "primary")}
    onClick={onClick}
    disabled={disabled}
  >
    {children}
  </button>
);

export default Button;
