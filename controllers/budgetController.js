import { lockBudgetService, unlockBudgetService, checkBudgetService } from "../services/budgetService.js";


export const lockBudget = async (req, res) => {
  try {
    const result = await lockBudgetService(req.body);
    res.json(result);
  } catch (err) {
    res.status(500).json({ status: "E", message: err.message });
  }
};



export const unlockBudgetController = async (req, res) => {
  try {
    const { Belnr } = req.query;

    if (!Belnr) {
      return res.status(400).json({ status: "E", message: "Missing query parameter: Belnr" });
    }

    const payload = {
      list: [{ Belnr, Ktext: "" }] // Ktext optional
    };

    const result = await unlockBudgetService(payload);

    res.json(result);
  } catch (err) {
    res.status(500).json({ status: "E", message: err.message });
  }
};


export const checkBudgetController = async (req, res) => {
  try {
    const {
      Ktext,
      bukrs,
      Kostl,
      Saknr,
      Wrbtr,
      Dmbtr,
      Bltyp,
      Bldat,
      Budat,
      Xblnr,
      Waers
    } = req.query;

    // ตรวจสอบ parameters ที่จำเป็น
    if (!Ktext || !bukrs || !Kostl || !Saknr || !Wrbtr || !Dmbtr) {
      return res.status(400).json({ status: "E", message: "Missing query parameters" });
    }

    const payload = {
      Ktext,
      bukrs,
      Kostl,
      Saknr,
      Wrbtr: parseFloat(Wrbtr),
      Dmbtr: parseFloat(Dmbtr),
      Bltyp: Bltyp || "030",
      Bldat: Bldat || new Date().toISOString().slice(0, 10).replace(/-/g, ""),
      Budat: Budat || new Date().toISOString().slice(0, 10).replace(/-/g, ""),
      Xblnr: Xblnr || "PC ONLINE",
      Waers: Waers || "THB"
    };

    const result = await checkBudgetService(payload);
    res.json(result);

  } catch (err) {
    res.status(500).json({ status: "E", message: err.message });
  }
};
