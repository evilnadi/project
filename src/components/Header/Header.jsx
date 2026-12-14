import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router";

import { removeToken } from "../../utils/api/api.js";
import { getMe } from "../../utils/api/me.js";
import Button from "../Button/Button.jsx";

import "./styles.css";

const navigation = [
  { to: "/", label: "Поиск" },
  { to: "/causes", label: "Причины поломок" },
  { to: "/links", label: "Связи с признаками" },
  { to: "/dictionaries", label: "Справочники" },
];

const Header = () => {
  const navigate = useNavigate();
  const [me, setMe] = useState(null);

  useEffect(() => {
    let active = true;

    getMe()
      .then((profile) => {
        if (active) {
          setMe(profile);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const signOut = () => {
    removeToken();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="header-container">
      <NavLink to="/" className="brand" end>
        <span className="brand-mark" aria-hidden="true">
          +
        </span>
        <span>Диагностика оборудования</span>
      </NavLink>
      <nav aria-label="Разделы системы" className="panel-buttons">
        {navigation.map(({ to, label }) => (
          <NavLink key={to} to={to} end>
            {label}
          </NavLink>
        ))}
        {me?.isAdmin && (
          <NavLink to="/admin" end>
            Администрирование
          </NavLink>
        )}
      </nav>
      <div className="user-panel">
        {me && (
          <div className="user-login">
            <strong>{me.name || me.login}</strong>
            <small>{me.roleName}</small>
          </div>
        )}
        <Button onClick={signOut} type="secondary">
          Выйти
        </Button>
      </div>
    </aside>
  );
};

export default Header;
