const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

const whitelistFilePath = path.join(__dirname, "whitelist.json");

function readWhitelistData() {
  if (!fs.existsSync(whitelistFilePath)) {
    return [];
  }

  const fileData = fs.readFileSync(whitelistFilePath, "utf8");

  if (!fileData) {
    return [];
  }

  return JSON.parse(fileData);
}

function writeWhitelistData(data) {
  fs.writeFileSync(whitelistFilePath, JSON.stringify(data, null, 2));
}

app.post("/api/whitelist", function (req, res) {
  try {
    const { walletAddress, email, amount } = req.body;

    if (!walletAddress || !email || !amount) {
      return res.status(400).json({
        success: false,
        error: "Wallet address, email, and amount are required."
      });
    }

    const whitelistData = readWhitelistData();

    const existingIndex = whitelistData.findIndex(function (entry) {
      return entry.walletAddress.toLowerCase() === walletAddress.toLowerCase();
    });

    const whitelistEntry = {
      walletAddress,
      email,
      amount,
      submittedAt: new Date().toISOString(),
      status: "submitted"
    };

    if (existingIndex >= 0) {
      whitelistData[existingIndex] = {
        ...whitelistData[existingIndex],
        ...whitelistEntry,
        updatedAt: new Date().toISOString()
      };
    } else {
      whitelistData.push(whitelistEntry);
    }

    writeWhitelistData(whitelistData);

    return res.json({
      success: true,
      message: "Whitelist details saved.",
      data: whitelistEntry
    });
  } catch (error) {
    console.error("Whitelist save error:", error);

    return res.status(500).json({
      success: false,
      error: "Could not save whitelist details."
    });
  }
});

app.listen(PORT, function () {
  console.log(`Vercelar server running at http://localhost:${PORT}`);
});