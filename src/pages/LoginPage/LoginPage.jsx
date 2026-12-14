import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";

import Button from "../../components/Button/Button.jsx";
import Card from "../../components/Card/Card.jsx";
import Label from "../../components/Label/Label.jsx";
import { saveToken, sendAuth } from "../../utils/api/api.js";
import { checkToken } from "../../utils/api/me.js";

import "./styles.css";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const from = useLocation().state?.from ?? "/";

  useEffect(() => {
    let active = true;

    checkToken().then((valid) => {
      if (valid && active) {
        navigate(from, { replace: true });
      }
    });

    return () => {
      active = false;
    };
  }, [from, navigate]);

  const onAuth = async (event) => {
    event.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Введите логин и пароль.");
      return;
    }

    setLoading(true);

    try {
      const { token } = await sendAuth(username.trim(), password);

      if (typeof token !== "string" || !token) {
        throw new Error("API не вернул токен для входа.");
      }

      saveToken(token);
      navigate(from, { replace: true });
    } catch (authError) {
      setError(authError.statusCode === 401 ? "Неверный логин или пароль." : authError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <Card>
        <p className="login-product">Система поиска причин поломок</p>
        <h1>Вход в систему</h1>
        <form className="form-stack" onSubmit={onAuth}>
          <div>
            <Label htmlFor="login" text="Логин" />
            <input
              id="login"
              autoComplete="username"
              required
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="password" text="Пароль" />
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          {error && (
            <p className="save-error" role="alert">
              {error}
            </p>
          )}
          <Button buttonType="submit" disabled={loading}>
            {loading ? "Входим…" : "Войти"}
          </Button>
        </form>
      </Card>
    </main>
  );
};

export default LoginPage;
