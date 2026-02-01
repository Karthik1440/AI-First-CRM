export async function logInteraction(text) {
  const res = await fetch("http://localhost:8000/interaction/log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  });
  return res.json();
}
