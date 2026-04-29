import React, { useState } from "react";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

function App() {
  const [page, setPage] = useState("login");

  return (
    <div style={{ textAlign: "center" }}>
      <h1>Resume Genius AI</h1>

      {page === "login" ? <Login /> : <Signup />}

      <br />

      {page === "login" ? (
        <p>
          Don't have an account?{" "}
          <button onClick={() => setPage("signup")}>Signup</button>
        </p>
      ) : (
        <p>
          Already have an account?{" "}
          <button onClick={() => setPage("login")}>Login</button>
        </p>
      )}
    </div>
  );
}

export default App;