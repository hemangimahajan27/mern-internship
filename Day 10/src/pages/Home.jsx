import { Link } from "react-router-dom";

export default function Home() {
  return (
    <section>
      <h1>Home</h1>
      <p>Welcome to CareerConnect.</p>
      <p><Link to="/jobs">Browse jobs</Link></p>
    </section>
  );
}
