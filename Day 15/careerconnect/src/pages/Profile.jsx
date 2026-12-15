import { useAuth } from "../context/AuthContext";
import { date } from "../utils/format";

export default function Profile() {
  const { user } = useAuth();
  return (
    <section className="card narrow">
      <h2>My profile</h2>
      <dl className="details">
        <dt>User ID</dt><dd>{user.id}</dd>
        <dt>Name</dt><dd>{user.name}</dd>
        <dt>Email</dt><dd>{user.email}</dd>
        <dt>Role</dt><dd><span className={`role role-${user.role}`}>{user.role}</span></dd>
        <dt>Account</dt><dd>{user.isActive ? "Active" : "Deactivated"}</dd>
        <dt>Member since</dt><dd>{date(user.createdAt)}</dd>
      </dl>
    </section>
  );
}
