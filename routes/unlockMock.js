import express from "express";
const router = express.Router();

// UnlockBudget endpoint
router.get("/:prefix/UnlockBudgetSet", (req, res) => {
  const { prefix } = req.params;
  const { Belnr } = req.query;
  const Ktext = req.query.Ktext || "";

  if (!["s", "e", "f"].includes(prefix)) {
    return res.status(400).json({ status: "E", message: "Invalid prefix" });
  }

  if (!Belnr) {
    return res.status(400).json({ status: "E", message: "Missing query parameter: Belnr" });
  }

  let response;
  switch (prefix) {
    case "s": // Success
      response = {
        d: {
          results: [
            {
              __metadata: {
                id: `http://localhost:5000/api/budget/unlock/${Belnr}`,
                uri: `http://localhost:5000/api/budget/unlock/${Belnr}`,
                type: "ZPS_FMFR_COMPLETEFLAG_SRV.UnlockBudget"
              },
              Belnr,
              Ktext,
              MessageType: "D",
              Message: "Unlock Budget สำเร็จ"
            }
          ]
        }
      };
      break;
    case "e": // Error
      response = {
        d: {
          results: [
            {
              __metadata: { id: "", uri: "", type: "ZPS_FMFR_COMPLETEFLAG_SRV.UnlockBudget" },
              Belnr,
              Ktext,
              MessageType: "E",
              Message: "Document มีปัญหา"
            }
          ]
        }
      };
      break;
    case "f": // Fake / simulation
      response = {
        d: {
          results: [
            {
              __metadata: { id: "", uri: "", type: "ZPS_FMFR_COMPLETEFLAG_SRV.UnlockBudget" },
              Belnr,
              Ktext,
              MessageType: "F",
              Message: "ไม่มีข้อมูลในระบบ"
            }
          ]
        }
      };
      break;
  }

  res.json(response);
});

export default router;
