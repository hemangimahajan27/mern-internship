import { useEffect, useState } from "react";

// Debounced text input: waits 400ms after typing before calling onSearch (which updates the URL and re-fetches).
export default function SearchBox({ value, onSearch, placeholder, label }) {
  const [text, setText] = useState(value);
  useEffect(() => { setText(value); }, [value]);
  useEffect(() => {
    if (text === value) return undefined;
    const id = setTimeout(() => onSearch(text), 400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
  return <input aria-label={label || placeholder} placeholder={placeholder} value={text} onChange={(e) => setText(e.target.value)} />;
}
