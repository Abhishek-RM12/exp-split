import React, { useState, useEffect } from "react";
import axios from "axios";
import ParticipantForm from "./components/ParticipantForm";
import ExpenseForm from "./components/ExpenseForm";
import ExpenseList from "./components/ExpenseList";
import Summary from "./components/Summary";
import "./App.css";

const API = "http://localhost:5000"; // your backend URL

export default function App() {
  const [participants, setParticipants] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [editingParticipantId, setEditingParticipantId] = useState(null);
  const [editParticipantName, setEditParticipantName] = useState("");
  const [editingExpenseId, setEditingExpenseId] = useState(null);
  const [editExpense, setEditExpense] = useState({ payer: "", amount: "", desc: "" });

  // Fetch participants and expenses from backend
  useEffect(() => {
    fetchParticipants();
    fetchExpenses();
  }, []);

  const fetchParticipants = async () => {
    const res = await axios.get(`${API}/participants`);
    setParticipants(res.data);
  };

  const fetchExpenses = async () => {
    const res = await axios.get(`${API}/expenses`);
    setExpenses(res.data);
  };

  // Add participant
  const addParticipant = async (name) => {
    if (!name.trim()) return;
    const res = await axios.post(`${API}/participants`, { name: name.trim() });
    setParticipants([...participants, res.data]);
  };

  // Delete participant
  const deleteParticipant = async (id, name) => {
    await axios.delete(`${API}/participants/${id}`, { data: { name } });
    setParticipants(participants.filter((p) => p.id !== id));
    setExpenses(expenses.filter((e) => e.payer !== name));
  };

  // Edit participant
  const startEditingParticipant = (id, name) => {
    setEditingParticipantId(id);
    setEditParticipantName(name);
  };
  const updateParticipant = async (id) => {
    const res = await axios.put(`${API}/participants/${id}`, { name: editParticipantName });
    const oldName = participants.find(p => p.id === id)?.name;
    setParticipants(participants.map(p => p.id === id ? res.data : p));
    setEditingParticipantId(null);
    setEditParticipantName("");
    // Update expenses payer names
    setExpenses(expenses.map(e => e.payer === oldName ? { ...e, payer: editParticipantName } : e));
  };

  // Reset all
  const resetAll = async () => {
    // Optional: implement backend route to delete all
    setParticipants([]);
    setExpenses([]);
  };

  // Add expense
  const addExpense = async (payer, amount, desc) => {
    if (!payer || !amount) return;
    const res = await axios.post(`${API}/expenses`, { payer, amount: parseFloat(amount), desc });
    setExpenses([...expenses, res.data]);
  };

  // Delete expense
  const deleteExpense = async (id) => {
    await axios.delete(`${API}/expenses/${id}`);
    setExpenses(expenses.filter((e) => e.id !== id));
  };

  // Start editing expense
  const startEditingExpense = (id, expense) => {
    setEditingExpenseId(id);
    setEditExpense({
      payer: expense.payer,
      amount: expense.amount,
      desc: expense.desc || "",
    });
  };

  // Update expense
  const updateExpense = async (id) => {
    const res = await axios.put(`${API}/expenses/${id}`, { 
      payer: editExpense.payer, 
      amount: parseFloat(editExpense.amount), 
      desc: editExpense.desc 
    });
    setExpenses(expenses.map(e => e.id === id ? res.data : e));
    setEditingExpenseId(null);
    setEditExpense({ payer: "", amount: "", desc: "" });
  };

  // Core logic for balances/transfers
  const computeBalances = () => {
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const perPerson = participants.length > 0 ? total / participants.length : 0;
    const balances = participants.map((p) => {
      const paid = expenses
        .filter((e) => e.payer === p.name)
        .reduce((s, e) => s + e.amount, 0);
      const share = perPerson;
      const net = paid - share;
      return { name: p.name, paid, share, net };
    });

    const debtors = balances.filter((b) => b.net < 0);
    const creditors = balances.filter((b) => b.net > 0);
    const transfers = [];

    let d = 0, c = 0;
    while (d < debtors.length && c < creditors.length) {
      const owe = Math.min(-debtors[d].net, creditors[c].net);
      transfers.push(`${debtors[d].name} pays ₹${owe.toFixed(2)} to ${creditors[c].name}`);
      debtors[d].net += owe;
      creditors[c].net -= owe;
      if (Math.abs(debtors[d].net) < 0.01) d++;
      if (Math.abs(creditors[c].net) < 0.01) c++;
    }

    return { balances, transfers, total };
  };

  const { balances, transfers, total } = computeBalances();

  return (
    <div className="app">
      <h1>Expense Splitter</h1>

      {/* Participants Section */}
      <section className="box">
        <h2>1) Participants</h2>
        <ParticipantForm addParticipant={addParticipant} resetAll={resetAll} />
        <ul>
          {participants.map((p) => (
            <li key={p.id}>
              {editingParticipantId === p.id ? (
                <>
                  <input
                    type="text"
                    value={editParticipantName}
                    onChange={e => setEditParticipantName(e.target.value)}
                    style={{ marginRight: "0.5rem" }}
                  />
                  <button onClick={() => updateParticipant(p.id)}>Save</button>
                  <button onClick={() => setEditingParticipantId(null)} style={{ marginLeft: "0.3rem" }}>Cancel</button>
                </>
              ) : (
                <>
                  <span>{p.name}</span>
                  <button onClick={() => startEditingParticipant(p.id, p.name)} style={{ marginLeft: "0.7rem" }}>Edit</button>
                  <button onClick={() => deleteParticipant(p.id, p.name)} style={{ marginLeft: "0.3rem", background: "#f44336" }}>Delete</button>
                </>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* Expenses Section */}
      <section className="box">
        <h2>2) Add Expense</h2>
        <ExpenseForm participants={participants} addExpense={addExpense} />
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Payer</th>
              <th>Amount</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((e, idx) => (
              <tr key={e.id}>
                {editingExpenseId === e.id ? (
                  <>
                    <td>{idx + 1}</td>
                    <td>
                      <select
                        value={editExpense.payer}
                        onChange={ev => setEditExpense({ ...editExpense, payer: ev.target.value })}
                      >
                        {participants.map(p => (
                          <option key={p.id} value={p.name}>{p.name}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        type="number"
                        value={editExpense.amount}
                        onChange={ev => setEditExpense({ ...editExpense, amount: ev.target.value })}
                        style={{ width: "80px" }}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={editExpense.desc}
                        onChange={ev => setEditExpense({ ...editExpense, desc: ev.target.value })}
                        style={{ width: "140px" }}
                      />
                    </td>
                    <td>
                      <button onClick={() => updateExpense(e.id)}>Save</button>
                      <button onClick={() => setEditingExpenseId(null)} style={{ marginLeft: "0.3rem" }}>Cancel</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td>{idx + 1}</td>
                    <td>{e.payer}</td>
                    <td>₹{e.amount.toFixed(2)}</td>
                    <td>{e.desc}</td>
                    <td>
                      <button onClick={() => startEditingExpense(e.id, e)}>Edit</button>
                      <button onClick={() => deleteExpense(e.id)} style={{ marginLeft: "0.3rem", background: "#f44336" }}>Delete</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th colSpan="2">Total</th>
              <th>₹{total.toFixed(2)}</th>
              <th colSpan="2"></th>
            </tr>
          </tfoot>
        </table>
      </section>

      {/* Settle Up Section */}
      <section className="box">
        <h2>3) Settle Up</h2>
        <Summary balances={balances} transfers={transfers} />
      </section>
    </div>
  );
}
