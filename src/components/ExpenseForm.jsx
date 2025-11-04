import React, { useState } from "react";

export default function ExpenseForm({ participants, addExpense }) {
  const [payer, setPayer] = useState("");
  const [amount, setAmount] = useState("");
  const [desc, setDesc] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    addExpense(payer, amount, desc);
    setPayer("");
    setAmount("");
    setDesc("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex">
      <select
        value={payer}
        onChange={(e) => setPayer(e.target.value)}
        required
      >
        <option value="">Select payer</option>
        {participants.map((p) => (
          <option key={p.id}>{p.name}</option>
        ))}
      </select>
      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="Amount"
        required
      />
      <input
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        placeholder="Description (optional)"
      />
      <button type="submit">Add Expense</button>
    </form>
  );
}
