import { useState } from "react";

function App() {
  const [title, setTitle] = useState("");

  return (
    <>
      <input value={title} onChange={(e) => setTitle(e.target.value)}></input>
      <br />
      <span className="text">{title ? title : "Chưa nhập gì"}</span>
      <br />
      <button
        className="clear"
        onClick={() => {
          setTitle("");
        }}
      >
        Clear
      </button>
    </>
  );
}

export default App;
