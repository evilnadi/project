import "./styles.css";

const Card = ({ fillColor, children }) => (
  <div className="card" style={fillColor ? { backgroundColor: fillColor } : undefined}>
    {children}
  </div>
);

export default Card;
