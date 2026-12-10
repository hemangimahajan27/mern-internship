const express = require("express");
const candidates = require("./candidates");

const app = express();
const PORT = process.env.PORT || 5000;

// Allow the React dev server to call the API directly too.
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  next();
});

app.get("/api/candidates", (req, res) => {
  // Small delay so the loading state is visible.
  setTimeout(() => res.json(candidates), 600);
});

app.listen(PORT, () => {
  console.log(`CareerConnect API running at http://localhost:${PORT}/api/candidates`);
});
