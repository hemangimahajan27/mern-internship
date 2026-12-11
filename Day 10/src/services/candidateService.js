// Simulated asynchronous API: returns a Promise that resolves after 800 ms.
export function getCandidates() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 1, name: "Rahul Sharma", position: "MERN Stack Developer", status: "Interview" },
        { id: 2, name: "Priya Singh", position: "Frontend Developer", status: "Shortlisted" },
      ]);
    }, 800);
  });
}
