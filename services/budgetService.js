import { db } from "../db.js";

// Lock Budget (Check + Create)
export const lockBudgetService = async (payload) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // ตรวจสอบ Budget สำหรับทุก item
    for (let item of payload.items) {
      const [budgetRow] = await conn.query(
        `SELECT * FROM budgets WHERE bukrs=? AND kostl=? AND saknr=? FOR UPDATE`,
        [payload.bukrs, item.Kostl, item.Saknr]
      );

      const amount = parseFloat(item.Wrbtr) + parseFloat(item.Dmbtr);

      if (!budgetRow.length || (budgetRow[0].total_budget - budgetRow[0].used_budget < amount)) {
        await conn.rollback();
        return {
          d: {
            results: [{
              __metadata: { id: "", uri: "", type: "ZPS_FMFR_COMPLETEFLAG_SRV.UnlockBudget" },
              Belnr: "",
              Ktext: payload.Ktext,
              MessageType: "E",
              Message: "Budget ไม่เพียงพอ"
            }]
          }
        };
      }
    }

    // สร้าง Header Document
    const [result] = await conn.query(
      `INSERT INTO funds_reservation (ktext, bukrs, status) VALUES (?, ?, ?)`,
      [payload.Ktext, payload.bukrs, "S"]
    );
    const belnr = result.insertId.toString().padStart(10, "0");

    // Insert items และอัปเดต budgets
    for (let item of payload.items) {
      const amount = parseFloat(item.Wrbtr) + parseFloat(item.Dmbtr);
      await conn.query(
        `INSERT INTO funds_reservation_item (belnr, blpos, wrbtr, dmbtr, kostl, saknr, ptext) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [belnr, item.Blpos, item.Wrbtr, item.Dmbtr, item.Kostl, item.Saknr, item.Ptext]
      );

      await conn.query(
        `UPDATE budgets SET used_budget = used_budget + ? WHERE bukrs=? AND kostl=? AND saknr=?`,
        [amount, payload.bukrs, item.Kostl, item.Saknr]
      );
    }

    await conn.commit();

    return {
      d: {
        results: [{
          __metadata: {
            id: `http://localhost:3000/api/budget/lock/${belnr}`,
            uri: `http://localhost:3000/api/budget/lock/${belnr}`,
            type: "ZPS_FMFR_COMPLETEFLAG_SRV.UnlockBudget"
          },
          Belnr: belnr,
          Ktext: payload.Ktext,
          MessageType: "S",
          Message: "Lock Budget สำเร็จ"
        }]
      }
    };

  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

// Unlock Budget
export const unlockBudgetService = async (payload) => {
  const results = [];

  for (let doc of payload.list) {
    // ✅ เงื่อนไข dynamic: Belnr เริ่มด้วย "51" ถือว่าสำเร็จ
    if (doc.Belnr && doc.Belnr.startsWith("51")) {
      results.push({
        __metadata: {
          id: `http://localhost:5000/api/budget/unlock/${doc.Belnr}`,
          uri: `http://localhost:5000/api/budget/unlock/${doc.Belnr}`,
          type: "ZPS_FMFR_COMPLETEFLAG_SRV.UnlockBudget"
        },
        Belnr: doc.Belnr,
        Ktext: doc.Ktext || "",
        MessageType: "S",
        Message: "Unlock Budget สำเร็จ"
      });
    } else {
      // ❌ กรณีไม่ตรงเงื่อนไข
      results.push({
        __metadata: {
          id: "",
          uri: "",
          type: "ZPS_FMFR_COMPLETEFLAG_SRV.UnlockBudget"
        },
        Belnr: doc.Belnr,
        Ktext: doc.Ktext || "",
        MessageType: "E",
        Message: "Document ไม่พบ"
      });
    }
  }

  return { d: { results } };
};

// Check Budget
export const checkBudgetService = async (req, res) => {
  try {
    const { $filter } = req.query;
    if (!$filter) {
      return res.status(400).json({ status: "E", message: "Missing $filter parameter" });
    }

    // ตัวอย่าง simple parse: แยก 'and', 'or' เป็น array
    // สำหรับ mock แบบง่าย เราเลือกใช้ regex แยกค่า field=value
    const regex = /(\w+)\s+eq\s+'([^']+)'/g;
    const conditions = [];
    let match;
    while ((match = regex.exec($filter)) !== null) {
      const field = match[1];
      const value = match[2];
      conditions.push({ field, value });
    }

    if (!conditions.length) {
      return res.status(400).json({ status: "E", message: "Cannot parse $filter" });
    }

    const conn = await db.getConnection();
    try {
      // สร้าง SQL WHERE condition
      const whereClauses = conditions.map(c => `${c.field.toLowerCase()} = ?`);
      const values = conditions.map(c => c.value);

      const sql = `SELECT * FROM funds_reservation_item fri
                   JOIN funds_reservation fr ON fri.belnr = fr.belnr
                   WHERE ${whereClauses.join(" AND ")}`;
      
      const [rows] = await conn.query(sql, values);

      // แปลงผลลัพธ์เป็น OData format
      const results = rows.map(row => ({
        __metadata: {
          id: `http://localhost:5000/api/budget/${row.belnr}`,
          uri: `http://localhost:5000/api/budget/${row.belnr}`,
          type: "ZPS_FMFR_CRT_SRV.FundsReservationItem"
        },
        Belnr: row.belnr,
        Blpos: row.blpos,
        Wrbtr: row.wrbtr,
        Dmbtr: row.dmbtr,
        Kostl: row.kostl,
        Saknr: row.saknr,
        Ptext: row.ptext,
        Ktext: row.ktext,
        Bukrs: row.bukrs
      }));

      res.json({ d: { results } });
    } finally {
      conn.release();
    }

  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "E", message: err.message });
  }
};