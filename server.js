
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.post("/criar-pix", async (req, res) => {
  try {
    const { amount, name, email, cpf, phone } = req.body;

    if (!amount || !name || !email || !cpf || !phone) {
      return res.status(400).json({
        success: false,
        message: "Preencha todos os campos."
      });
    }

    const response = await fetch("https://api.risepay.com.br/api/External/Transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": process.env.RISEPAY_PRIVATE_TOKEN
      },
      body: JSON.stringify({
        amount: Number(amount),
        payment: {
          method: "pix",
          expiresAt: 48
        },
        customer: {
          name,
          email,
          cpf,
          phone
        }
      })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      return res.status(400).json({
        success: false,
        message: data.message || "Erro ao gerar Pix.",
        details: data
      });
    }

    return res.json({
      success: true,
      identifier: data.object.identifier,
      status: data.object.status,
      amount: data.object.amount,
      pixCode: data.object.pix.qrCode
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Erro interno ao gerar Pix.",
      error: error.message
    });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log(`Servidor rodando na porta ${process.env.PORT || 3000}`);
});
