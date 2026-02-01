import { useState } from "react";
import { logInteraction } from "../api";

export default function ChatInterface() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);

  const submit = async () => {
    const res = await logInteraction(text);
    setResult(res);
  };

  return (
    <div>
      <h2>AI Chat Log Interaction</h2>
      <textarea onChange={e => setText(e.target.value)} />
      <button onClick={submit}>Submit</button>

      {result && (
        <pre>{JSON.stringify(result, null, 2)}</pre>
      )}
    </div>
  );
}
