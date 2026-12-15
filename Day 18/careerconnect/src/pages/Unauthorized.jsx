import { Link } from "react-router-dom";
export default function Unauthorized() {
  return <section className="state"><h2>403 · Not allowed</h2><p>Your account role does not have access to that page.</p><Link to="/">Go home</Link></section>;
}
