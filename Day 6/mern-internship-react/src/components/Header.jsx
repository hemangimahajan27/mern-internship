
import Navigation from './Navigation';

function Header() {
    return (
        <header className="header">
            <div className="header-container">

                <h2 className="logo">
                    Career<span>Connect</span>
                </h2>

                <Navigation />

                <div className="header-buttons">
                    <button className="login-btn">Login</button>
                    <button className="register-btn">Register</button>
                </div>

            </div>
        </header>
    );
}

export default Header;
