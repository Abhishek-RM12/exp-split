import React, { useState } from "react";

export default function ParticipantForm({ addParticipant, resetAll }) {
  const [name, setName] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    addParticipant(name);
    setName("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Name e.g. Abhishek"
        required
      />
      <button type="submit">Add Participant</button>
      <button
        type="button"
        onClick={resetAll}
        style={{ background: "#f44336", color: "#fff" }}
      >
        Reset All
      </button>
    </form>
  );
}
