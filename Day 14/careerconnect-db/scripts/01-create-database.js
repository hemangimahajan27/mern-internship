// 01 - Create the careerconnect database and its five collections.
// MongoDB creates a database the first time something is stored in it,
// so we create the collections explicitly to make the structure visible.

db = db.getSiblingDB("careerconnect");

const collections = ["jobs", "candidates", "companies", "users", "applications"];
const existing = db.getCollectionNames();

collections.forEach((name) => {
  if (existing.includes(name)) {
    print(`  exists   ${name}`);
  } else {
    db.createCollection(name);
    print(`  created  ${name}`);
  }
});

print("\nDatabase:", db.getName());
print("Collections:", db.getCollectionNames().sort().join(", "));
