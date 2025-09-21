// unlockMock.js
import express from "express";
const router = express.Router();

// In-memory mock data
let mockDocs = [
  { Belnr: "0000000001", Ktext: "PC20250902001", status: "D" },
  { Belnr: "0000000002", Ktext: "PC20250902002", status: "D" }
];

// UnlockBudget endpoint
router.get("/:prefix/UnlockBudgetSet", (req, res) => {
  const { prefix } = req.params;
  const { Belnr } = req.query;

  if (!["s","e","f"].includes(prefix)) {
    return res.status(400).json({ status: "E", message: "Invalid prefix" });
  }

  if (!Belnr) {
    return res.status(400).json({ status: "E", message: "Missing query parameter: Belnr" });
  }

  // กรณี Document ไม่พบ
  const doc = mockDocs.find(d => d.Belnr === Belnr);
  if (!doc) {
    return res.json({
      d: {
        results: [
          {
            __metadata: { id: "", uri: "", type: "ZPS_FMFR_COMPLETEFLAG_SRV.UnlockBudget" },
            Belnr,
            Ktext: "",
            MessageType: "E",
            Message: "Document ไม่พบ"
          }
        ]
      }
    });
  }

  // กรณี Unlock สำเร็จ
  return res.json({
    d: {
      results: [
        {
          __metadata: {
            id: `http://localhost:5000/api/budget/unlock/${Belnr}`,
            uri: `http://localhost:5000/api/budget/unlock/${Belnr}`,
            type: "ZPS_FMFR_COMPLETEFLAG_SRV.UnlockBudget"
          },
          Belnr,
          Ktext: doc.Ktext,
          MessageType: "D",
          Message: "Unlock Budget สำเร็จ"
        }
      ]
    }
  });
});

export default router;
