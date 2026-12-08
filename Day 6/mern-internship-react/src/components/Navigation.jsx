
function Navigation() {
    const links = [
        { id: 1, name: "Home", href: "#home" },
        { id: 2, name: "Find Jobs", href: "#jobs" },
        { id: 3, name: "Companies", href: "#companies" },
        { id: 4, name: "About", href: "#about" },
        { id: 5, name: "Contact", href: "#contact" }
    ];

    return (
        <nav className="navigation">
            {links.map((link) => (
                <a key={link.id} href={link.href}>
                    {link.name}
                </a>
            ))}
        </nav>
    );
}

export default Navigation;
