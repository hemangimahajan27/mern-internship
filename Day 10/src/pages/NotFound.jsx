import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section>
      <h1>404 – Page not found</h1>
      <p>The page you asked for doesn't exist.</p>
      <p><Link to="/">Go to Home</Link></p>
    </section>
  );
}
