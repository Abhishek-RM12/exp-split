import React from "react";

export default function Summary({ balances, transfers }) {
  return (
    <>
      <h3>Balances</h3>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th className="right">Paid</th>
            <th className="right">Share</th>
            <th className="right">Net</th>
          </tr>
        </thead>
        <tbody>
          {balances.map((b) => (
            <tr key={b.name}>
              <td>{b.name}</td>
              <td className="right">₹{b.paid.toFixed(2)}</td>
              <td className="right">₹{b.share.toFixed(2)}</td>
              <td
                className="right"
                style={{ color: b.net < 0 ? "red" : "green" }}
              >
                {b.net < 0
                  ? `-₹${Math.abs(b.net).toFixed(2)}`
                  : `+₹${b.net.toFixed(2)}`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Who pays whom</h3>
      <ul>
        {transfers.length === 0 ? (
          <li>No transfers needed.</li>
        ) : (
          transfers.map((t, i) => <li key={i}>{t}</li>)
        )}
      </ul>
    </>
  );
}
