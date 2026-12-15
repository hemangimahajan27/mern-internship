import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";

const SavedJobsContext = createContext(null);
export const useSavedJobs = () => useContext(SavedJobsContext);

const keyFor = (user) => `cc_saved_${user ? user.id : "guest"}`;
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };

// Saved jobs are kept per user, so one person's list never shows for another person on the same browser.
export function SavedJobsProvider({ children }) {
  const { user } = useAuth();
  const [saved, setSaved] = useState([]);

  useEffect(() => { setSaved(read(keyFor(user))); }, [user]);
  useEffect(() => { try { localStorage.setItem(keyFor(user), JSON.stringify(saved)); } catch {} }, [saved, user]);

  const isSaved = (id) => saved.some((j) => j._id === id);
  const saveJob = (job) => setSaved((prev) => (prev.some((j) => j._id === job._id) ? prev : [...prev, job])); // immutable, no duplicates
  const removeJob = (id) => setSaved((prev) => prev.filter((j) => j._id !== id));

  return <SavedJobsContext.Provider value={{ saved, isSaved, saveJob, removeJob }}>{children}</SavedJobsContext.Provider>;
}
