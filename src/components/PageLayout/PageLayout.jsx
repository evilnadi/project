import Footer from "../Footer/Footer.jsx";
import Header from "../Header/Header.jsx";

import "./styles.css";

const PageLayout = ({ title, children }) => (
  <div className="page">
    <Header />
    <div className="page-content">
      <main className="main-container">
        <header className="page-heading">
          <h1>{title}</h1>
        </header>
        {children}
      </main>
      <Footer />
    </div>
  </div>
);

export default PageLayout;
