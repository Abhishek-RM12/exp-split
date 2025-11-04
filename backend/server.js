const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Connect to MongoDB
mongoose.connect("mongodb+srv://2312123:Aj1210@cluster0.ych8ipc.mongodb.net/expenseSplitter?retryWrites=true&w=majority&appName=Cluster0", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

// Schemas
const participantSchema = new mongoose.Schema({
  name: { type: String, required: true }
});
const expenseSchema = new mongoose.Schema({
  payer: { type: String, required: true },
  amount: { type: Number, required: true },
  desc: String
});

const Participant = mongoose.model("Participant", participantSchema);
const Expense = mongoose.model("Expense", expenseSchema);

// Participant routes
app.get("/participants", async (req, res) => {
  const participants = await Participant.find();
  res.json(participants);
});
app.post("/participants", async (req, res) => {
  const participant = new Participant(req.body);
  await participant.save();
  res.json(participant);
});
app.put("/participants/:id", async (req, res) => {
  const participant = await Participant.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(participant);
});
app.delete("/participants/:id", async (req, res) => {
  await Participant.findByIdAndDelete(req.params.id);
  // Optional: delete expenses of this participant
  await Expense.deleteMany({ payer: req.body.name });
  res.json({ success: true });
});

// Expense routes
app.get("/expenses", async (req, res) => {
  const expenses = await Expense.find();
  res.json(expenses);
});
app.post("/expenses", async (req, res) => {
  const expense = new Expense(req.body);
  await expense.save();
  res.json(expense);
});
app.put("/expenses/:id", async (req, res) => {
  const expense = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(expense);
});
app.delete("/expenses/:id", async (req, res) => {
  await Expense.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// Start server
const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
