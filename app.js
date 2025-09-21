import express from "express";
import unlockMock from "./routes/unlockMock.js"; // ต้องตรงไฟล์จริง

const app = express();
app.use(express.json());

// ทุก endpoint UnlockBudget มี prefix s / e / f
app.use("/api/budget", unlockMock);

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
