/* =========================================================
   VERCELAR SERVER.JS
   ---------------------------------------------------------
   This Express server handles:

   1. Serving frontend files
   2. Waitlist submissions
   3. Whitelist interest submissions
   4. Whitelist payment claim submissions
   5. Whitelist payment status checks
   6. Referral code creation
   7. Referral reward after NFT mint
   8. Server health check

   Important:
   - Run this server from /workspaces/Vercelar
   - Open the site from port 3000, not Live Server 5500/5501
   ========================================================= */

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

/* =========================================================
   MIDDLEWARE
   ========================================================= */

app.use(express.json());
app.use(express.static(__dirname));

/* =========================================================
   JSON FILE PATHS
   ========================================================= */

const waitlistFilePath = path.join(__dirname, "waitlist.json");
const whitelistFilePath = path.join(__dirname, "whitelist.json");
const whitelistPaymentClaimsFilePath = path.join(
  __dirname,
  "whitelist-payment-claims.json"
);
const referralsFilePath = path.join(__dirname, "referrals.json");

/* =========================================================
   JSON FILE HELPERS
   ========================================================= */

function readJsonArray(filePath) {
  if (!fs.existsSync(filePath)) {
    return [];
  }

  const fileData = fs.readFileSync(filePath, "utf8");

  if (!fileData) {
    return [];
  }

  try {
    return JSON.parse(fileData);
  } catch (error) {
    console.error("JSON parse error for:", filePath, error);
    return [];
  }
}

function writeJsonArray(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

/* =========================================================
   REFERRAL HELPERS
   ---------------------------------------------------------
   These helpers create safe referral codes and build referral
   links for the connected user.
   ========================================================= */

function normalizeReferralCode(code) {
  return String(code || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 16);
}

function generateReferralCode(walletAddress) {
  const walletPart = String(walletAddress || "")
    .replace(/^0x/i, "")
    .slice(0, 8)
    .toUpperCase();

  return `VC${walletPart}`;
}

function getReferralLink(req, referralCode) {
  const protocol = req.headers["x-forwarded-proto"] || req.protocol;
  const host = req.headers.host;

  return `${protocol}://${host}/?ref=${encodeURIComponent(referralCode)}`;
}

/* =========================================================
   SERVER HEALTH CHECK ROUTE
   ========================================================= */

app.get("/api/health", function (req, res) {
  return res.json({
    success: true,
    message: "Vercelar server is working."
  });
});

/* =========================================================
   WAITLIST SUBMISSION ROUTE
   ---------------------------------------------------------
   POST /api/waitlist

   Waitlist is optional.
   User gets +500 points only after frontend receives success.
   ========================================================= */

app.post("/api/waitlist", function (req, res) {
  try {
    const { walletAddress, email, optedIn } = req.body;

    if (!optedIn) {
      return res.status(400).json({
        success: false,
        error: "User did not opt in to the waitlist."
      });
    }

    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Email address is required to join the waitlist."
      });
    }

    const waitlistData = readJsonArray(waitlistFilePath);

    const normalizedWallet = walletAddress
      ? walletAddress.toLowerCase()
      : "no-wallet";

    const existingIndex = waitlistData.findIndex(function (entry) {
      return (
        entry.email.toLowerCase() === email.toLowerCase() ||
        (entry.walletAddress &&
          walletAddress &&
          entry.walletAddress.toLowerCase() === normalizedWallet)
      );
    });

    const waitlistEntry = {
      walletAddress: walletAddress || null,
      email,
      optedIn: true,
      submittedAt: new Date().toISOString(),
      status: "joined"
    };

    if (existingIndex >= 0) {
      waitlistData[existingIndex] = {
        ...waitlistData[existingIndex],
        ...waitlistEntry,
        updatedAt: new Date().toISOString()
      };
    } else {
      waitlistData.push(waitlistEntry);
    }

    writeJsonArray(waitlistFilePath, waitlistData);

    return res.json({
      success: true,
      message: "Waitlist details saved.",
      data: waitlistEntry
    });
  } catch (error) {
    console.error("Waitlist save error:", error);

    return res.status(500).json({
      success: false,
      error: "Could not save waitlist details."
    });
  }
});

/* =========================================================
   WHITELIST INTEREST ROUTE
   ---------------------------------------------------------
   POST /api/whitelist-interest

   This only records interest.
   It does not verify payment.
   ========================================================= */

app.post("/api/whitelist-interest", function (req, res) {
  try {
    const { walletAddress, interested, amount } = req.body;

    if (!walletAddress) {
      return res.status(400).json({
        success: false,
        error: "Wallet address is required."
      });
    }

    if (!interested) {
      return res.status(400).json({
        success: false,
        error: "Whitelist interest was not confirmed."
      });
    }

    if (!amount) {
      return res.status(400).json({
        success: false,
        error: "Contribution amount is required."
      });
    }

    const whitelistData = readJsonArray(whitelistFilePath);

    const existingIndex = whitelistData.findIndex(function (entry) {
      return entry.walletAddress.toLowerCase() === walletAddress.toLowerCase();
    });

    const whitelistEntry = {
      walletAddress,
      interested: true,
      amount,
      submittedAt: new Date().toISOString(),
      paymentClaimed: false,
      status: "interest_submitted"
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

    writeJsonArray(whitelistFilePath, whitelistData);

    return res.json({
      success: true,
      message: "Whitelist interest saved.",
      data: whitelistEntry
    });
  } catch (error) {
    console.error("Whitelist interest save error:", error);

    return res.status(500).json({
      success: false,
      error: "Could not save whitelist interest."
    });
  }
});

/* =========================================================
   WHITELIST PAYMENT CLAIM ROUTE
   ---------------------------------------------------------
   POST /api/whitelist-payment-claim

   This records that the user says payment was made.
   Admin still needs to confirm payment manually.
   ========================================================= */

app.post("/api/whitelist-payment-claim", function (req, res) {
  try {
    const { walletAddress, amount, txHash } = req.body;

    if (!walletAddress || !amount) {
      return res.status(400).json({
        success: false,
        error: "Wallet address and amount are required."
      });
    }

    const whitelistData = readJsonArray(whitelistFilePath);

    const existingIndex = whitelistData.findIndex(function (entry) {
      return entry.walletAddress.toLowerCase() === walletAddress.toLowerCase();
    });

    if (existingIndex < 0) {
      return res.status(404).json({
        success: false,
        error: "Whitelist interest was not found for this wallet."
      });
    }

    whitelistData[existingIndex] = {
  ...whitelistData[existingIndex],
  paymentClaimed: true,
  paymentTxHash: txHash || null,
  paymentClaimedAt: new Date().toISOString(),
  status: "payment_pending"
};

    writeJsonArray(whitelistFilePath, whitelistData);

    const paymentClaims = readJsonArray(whitelistPaymentClaimsFilePath);

    const claimEntry = {
  walletAddress,
  amount,
  txHash: txHash || null,
  claimedAt: new Date().toISOString(),
  status: "pending_review"
};

    paymentClaims.push(claimEntry);
    writeJsonArray(whitelistPaymentClaimsFilePath, paymentClaims);

    return res.json({
      success: true,
      message: "Payment claim submitted. Verification is pending.",
      data: claimEntry
    });
  } catch (error) {
    console.error("Whitelist payment claim error:", error);

    return res.status(500).json({
      success: false,
      error: "Could not submit payment claim."
    });
  }
});

/* =========================================================
   WHITELIST STATUS ROUTE
   ---------------------------------------------------------
   GET /api/whitelist-status?walletAddress=0x...

   Possible status values:
   - not_found
   - interest_submitted
   - payment_pending
   - verified
   ========================================================= */

app.get("/api/whitelist-status", function (req, res) {
  try {
    const walletAddress = req.query.walletAddress;

    if (!walletAddress) {
      return res.status(400).json({
        success: false,
        error: "Wallet address is required."
      });
    }

    const whitelistData = readJsonArray(whitelistFilePath);

    const entry = whitelistData.find(function (item) {
      return item.walletAddress.toLowerCase() === walletAddress.toLowerCase();
    });

    if (!entry) {
      return res.json({
        success: true,
        status: "not_found",
        data: null
      });
    }

    return res.json({
      success: true,
      status: entry.status || "interest_submitted",
      data: entry
    });
  } catch (error) {
    console.error("Whitelist status check error:", error);

    return res.status(500).json({
      success: false,
      error: "Could not check whitelist status."
    });
  }
});

/* =========================================================
   TEMPORARY ADMIN MANUAL VERIFY ROUTE
   ---------------------------------------------------------
   POST /api/admin/verify-whitelist

   Body:
   {
     "walletAddress": "0x..."
   }

   Important:
   Use only for local testing.
   Protect or remove before production.
   ========================================================= */

app.post("/api/admin/verify-whitelist", function (req, res) {
  try {
    const { walletAddress } = req.body;

    if (!walletAddress) {
      return res.status(400).json({
        success: false,
        error: "Wallet address is required."
      });
    }

    const whitelistData = readJsonArray(whitelistFilePath);

    const existingIndex = whitelistData.findIndex(function (entry) {
      return entry.walletAddress.toLowerCase() === walletAddress.toLowerCase();
    });

    if (existingIndex < 0) {
      return res.status(404).json({
        success: false,
        error: "Whitelist entry not found."
      });
    }

    whitelistData[existingIndex] = {
      ...whitelistData[existingIndex],
      status: "verified",
      verifiedAt: new Date().toISOString()
    };

    writeJsonArray(whitelistFilePath, whitelistData);

    return res.json({
      success: true,
      message: "Whitelist payment marked as verified.",
      data: whitelistData[existingIndex]
    });
  } catch (error) {
    console.error("Admin whitelist verification error:", error);

    return res.status(500).json({
      success: false,
      error: "Could not verify whitelist payment."
    });
  }
});

/* =========================================================
   CREATE OR GET REFERRAL CODE
   ---------------------------------------------------------
   POST /api/referral/create

   Expected body:
   {
     walletAddress,
     preferredCode
   }

   If wallet already has a referral code, returns existing one.
   If no preferred code is provided, system generates one.
   ========================================================= */

app.post("/api/referral/create", function (req, res) {
  try {
    const { walletAddress, preferredCode } = req.body;

    if (!walletAddress) {
      return res.status(400).json({
        success: false,
        error: "Wallet address is required."
      });
    }

    const referrals = readJsonArray(referralsFilePath);

    const existingReferral = referrals.find(function (entry) {
      return entry.referrerWallet.toLowerCase() === walletAddress.toLowerCase();
    });

   if (existingReferral) {

    // User wants to change to a custom code
    if (preferredCode) {

        const newCode = normalizeReferralCode(preferredCode);

        // Check if another user already owns it
        const codeTaken = referrals.some(entry =>
            entry.referrerWallet.toLowerCase() !== walletAddress.toLowerCase() &&
            entry.referralCode.toUpperCase() === newCode.toUpperCase()
        );

        if (codeTaken) {
            return res.status(409).json({
                success: false,
                error: "Referral code already exists."
            });
        }

        // Update referral code
        existingReferral.referralCode = newCode;
        existingReferral.updatedAt = new Date().toISOString();

        writeJsonArray(referralsFilePath, referrals);

        return res.json({
            success: true,
            message: "Referral code updated successfully.",
            exists: true,
            referralCode: existingReferral.referralCode,
            referralLink: getReferralLink(req, existingReferral.referralCode),
            successfulReferrals: existingReferral.successfulReferrals || 0,
            referralPoints: existingReferral.referralPoints || 0,
            data: existingReferral
        });
    }

    // No new code supplied, just return existing
    return res.json({
        success: true,
        message: "Referral code already exists.",
        exists: true,
        referralCode: existingReferral.referralCode,
        referralLink: getReferralLink(req, existingReferral.referralCode),
        successfulReferrals: existingReferral.successfulReferrals || 0,
        referralPoints: existingReferral.referralPoints || 0,
        data: existingReferral
    });
}

    let referralCode = normalizeReferralCode(preferredCode);

    if (!referralCode) {
      referralCode = generateReferralCode(walletAddress);
    }

    const codeTaken = referrals.some(function (entry) {
      return entry.referralCode.toUpperCase() === referralCode.toUpperCase();
    });

    if (codeTaken) {
      return res.status(409).json({
        success: false,
        error: "Referral code is already taken. Please choose another code."
      });
    }

    const referralEntry = {
      referrerWallet: walletAddress,
      referralCode,
      successfulReferrals: 0,
      referralPoints: 0,
      referredUsers: [],
      createdAt: new Date().toISOString()
    };

    referrals.push(referralEntry);
    writeJsonArray(referralsFilePath, referrals);

    return res.json({
      success: true,
      message: "Referral code created.",
      exists: true,
      referralCode,
      referralLink: getReferralLink(req, referralCode),
      successfulReferrals: 0,
      referralPoints: 0,
      data: referralEntry
    });
  } catch (error) {
    console.error("Referral create error:", error);

    return res.status(500).json({
      success: false,
      error: "Could not create referral code."
    });
  }
});

/* =========================================================
   GET REFERRAL INFO
   ---------------------------------------------------------
   GET /api/referral/:walletAddress

   Returns:
   - referral code
   - referral link
   - successful referrals
   - referral points
   ========================================================= */

app.get("/api/referral/:walletAddress", function (req, res) {
  try {
    const walletAddress = req.params.walletAddress;

    if (!walletAddress) {
      return res.status(400).json({
        success: false,
        error: "Wallet address is required."
      });
    }

    const referrals = readJsonArray(referralsFilePath);

    const referralEntry = referrals.find(function (entry) {
      return entry.referrerWallet.toLowerCase() === walletAddress.toLowerCase();
    });

    if (!referralEntry) {
      return res.json({
        success: true,
        exists: false,
        referralCode: null,
        referralLink: null,
        successfulReferrals: 0,
        referralPoints: 0
      });
    }

    return res.json({
      success: true,
      exists: true,
      referralCode: referralEntry.referralCode,
      referralLink: getReferralLink(req, referralEntry.referralCode),
      successfulReferrals: referralEntry.successfulReferrals || 0,
      referralPoints: referralEntry.referralPoints || 0,
      data: referralEntry
    });
  } catch (error) {
    console.error("Referral fetch error:", error);

    return res.status(500).json({
      success: false,
      error: "Could not fetch referral info."
    });
  }
});

/* =========================================================
   REWARD REFERRER AFTER INVITEE MINT
   ---------------------------------------------------------
   POST /api/referral/reward-after-mint

   Expected body:
   {
     inviteeWallet,
     referralCodeUsed
   }

   Referrer earns +200 only after invitee mints NFT.
   ========================================================= */

app.post("/api/referral/reward-after-mint", function (req, res) {
  try {
    const { inviteeWallet, referralCodeUsed } = req.body;

    if (!inviteeWallet || !referralCodeUsed) {
      return res.status(400).json({
        success: false,
        error: "Invitee wallet and referral code are required."
      });
    }

    const referrals = readJsonArray(referralsFilePath);

    const referralIndex = referrals.findIndex(function (entry) {
      return entry.referralCode.toUpperCase() === referralCodeUsed.toUpperCase();
    });

    if (referralIndex < 0) {
      return res.status(404).json({
        success: false,
        error: "Referral code was not found."
      });
    }

    const referralEntry = referrals[referralIndex];

    if (
      referralEntry.referrerWallet.toLowerCase() === inviteeWallet.toLowerCase()
    ) {
      return res.status(400).json({
        success: false,
        error: "Self-referrals are not allowed."
      });
    }

    const alreadyRewarded = (referralEntry.referredUsers || []).some(function (
      user
    ) {
      return user.inviteeWallet.toLowerCase() === inviteeWallet.toLowerCase();
    });

    if (alreadyRewarded) {
      return res.json({
        success: true,
        message: "Referral reward was already recorded for this invitee.",
        alreadyRewarded: true,
        referralPoints: referralEntry.referralPoints || 0,
        successfulReferrals: referralEntry.successfulReferrals || 0
      });
    }

    const rewardEntry = {
      inviteeWallet,
      minted: true,
      mintedAt: new Date().toISOString(),
      pointsAwarded: 200
    };

    referralEntry.referredUsers = referralEntry.referredUsers || [];
    referralEntry.referredUsers.push(rewardEntry);

    referralEntry.successfulReferrals =
      (referralEntry.successfulReferrals || 0) + 1;

    referralEntry.referralPoints =
      (referralEntry.referralPoints || 0) + 200;

    referralEntry.updatedAt = new Date().toISOString();

    referrals[referralIndex] = referralEntry;
    writeJsonArray(referralsFilePath, referrals);

    return res.json({
      success: true,
      message: "Referral reward recorded.",
      pointsAwarded: 200,
      referralPoints: referralEntry.referralPoints,
      successfulReferrals: referralEntry.successfulReferrals,
      data: referralEntry
    });
  } catch (error) {
    console.error("Referral reward error:", error);

    return res.status(500).json({
      success: false,
      error: "Could not record referral reward."
    });
  }
});

/* =========================================================
   START SERVER
   ========================================================= */

app.listen(PORT, function () {
  console.log(`Vercelar server running at http://localhost:${PORT}`);
});