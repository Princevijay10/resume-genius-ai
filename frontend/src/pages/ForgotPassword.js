import { useState } from "react";

function ForgotPassword() {
  const [form, setForm] = useState({ email: "", newPassword: "" });

  const submit = async (e) => {
    e.preventDefault();

    if (!form.email || !form.newPassword) {
      alert("Fill all fields");
      return;
    }

    const res = await fetch("http://localhost:5000/api/auth/forgot-password", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(form)
    });

    const data = await res.json();
    alert(data.message);
  };

  return (
    <form onSubmit={submit}>
      <input placeholder="Email" onChange={e=>setForm({...form,email:e.target.value})}/>
      <input type="password" placeholder="New Password" onChange={e=>setForm({...form,newPassword:e.target.value})}/>
      <button>Reset</button>
    </form>
  );
}

export default ForgotPassword;