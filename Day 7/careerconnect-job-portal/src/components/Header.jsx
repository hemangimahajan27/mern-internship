import Navigation from "./Navigation";

const Header = () => (
  <header className="header">
    <a href="#home" className="logo" aria-label="CareerConnect home">Career<span>Connect</span></a>
    <Navigation />
    <div className="header-actions">
      <button className="login-btn" type="button" onClick={() => alert("Login functionality can be added in a future version.")}>Login</button>
      <button className="register-btn" type="button" onClick={() => alert("Registration functionality can be added in a future version.")}>Register</button>
    </div>
  </header>
);
export default Header;
