import React from "react";

export default function ExpenseList({ expenses, deleteExpense, total }) {
  return (
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Payer</th>
          <th className="right">Amount</th>
          <th>Description</th>
          <th>Delete</th>
        </tr>
      </thead>
      <tbody>
        {expenses.map((e, i) => (
          <tr key={e.id}>
            <td>{i + 1}</td>
            <td>{e.payer}</td>
            <td className="right">₹{e.amount.toFixed(2)}</td>
            <td>{e.desc}</td>
            <td>
              <button
                onClick={() => deleteExpense(e.id)}
                style={{ background: "#f44336", color: "#fff" }}
              >
                ✕
              </button>
            </td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th colSpan="2">Total</th>
          <th className="right">₹{total.toFixed(2)}</th>
          <th colSpan="2"></th>
        </tr>
      </tfoot>
    </table>
  );
}
