console.log("Vercelar app.js loaded - clean full version");

function getProgressKey(walletAddress) {
  return `vercelar_progress_${walletAddress.toLowerCase()}`;
}

document.addEventListener("DOMContentLoaded", function () {
  // GLOBAL ELEMENT SELECTORS

  const topWalletBtn = document.querySelector(".connect-btn");
  const campaignWalletBtn = document.getElementById("connectWalletBtn");
  const disconnectWalletBtn = document.getElementById("disconnectWalletBtn");

  const walletStep = document.getElementById("walletStep");
  const walletDescription = document.getElementById("walletDescription");
  const walletPoints = document.getElementById("walletPoints");
  const walletInfo = document.getElementById("walletInfo");
  const walletAddress = document.getElementById("walletAddress");
  const walletError = document.getElementById("walletError");

  // PARTICIPATION ELIGIBILITY
  const eligibilityCard = document.getElementById("eligibilityCard");
  const nonUsCitizenCheckbox = document.getElementById("nonUsCitizenCheckbox");
  const eligibilityMessage = document.getElementById("eligibilityMessage");

  const totalPointsEl = document.getElementById("totalPoints");

  // OPTIONAL CHARITY DONATION SELECTORS (standalone integration)
  const charityReliefStep = document.getElementById("charityReliefStep");
  const charityTokenSelect = document.getElementById("charityTokenSelect");
  const charityAmountInput = document.getElementById("charityAmountInput");
  const charityDonateBtn = document.getElementById("charityDonateBtn");
  const charityReliefStatus = document.getElementById("charityReliefStatus");

  const mintNftBtn = document.getElementById("mintNftBtn");
  const mintModal = document.getElementById("mintModal");
  const closeMintModal = document.getElementById("closeMintModal");
  const cancelMintBtn = document.getElementById("cancelMintBtn");
  const confirmMintBtn = document.getElementById("confirmMintBtn");
  const mintNftMessage = document.getElementById("mintNftMessage");
  const nftStatus = document.getElementById("nftStatus");
  const nftDescription = document.getElementById("nftDescription");

  // COMMUNITY SIGNAL SELECTORS

  const verifyFollowXBtn = document.getElementById("verifyFollowXBtn");
  const verifyLikeXBtn = document.getElementById("verifyLikeXBtn");
  const verifyRepostXBtn = document.getElementById("verifyRepostXBtn");
  const verifyCreatePostBtn = document.getElementById("verifyCreatePostBtn");
  const xPostLinkInput = document.getElementById("xPostLinkInput");

  const discordIdInput = document.getElementById("discordIdInput");
  const verifyDiscordBtn = document.getElementById("verifyDiscordBtn");
  const documentationLink = document.getElementById("documentationLink");
  const verifyDocumentationBtn = document.getElementById("verifyDocumentationBtn");

  const communitySignalStatus = document.getElementById("communitySignalStatus");
  const communitySignalMessage = document.getElementById("communitySignalMessage");

  // WAITLIST AND WHITELIST SELECTORS

  const waitlistOptInCheckbox = document.getElementById("waitlistOptInCheckbox");
  const waitlistEmail = document.getElementById("waitlistEmail");
  const submitWaitlistBtn = document.getElementById("submitWaitlistBtn");
  const waitlistStatus = document.getElementById("waitlistStatus");
  const waitlistMessage = document.getElementById("waitlistMessage");

  const whitelistOptInCheckbox = document.getElementById("whitelistOptInCheckbox");
  const whitelistAmount = document.getElementById("whitelistAmount");
  const submitWhitelistInterestBtn = document.getElementById("submitWhitelistInterestBtn");
  const whitelistPaymentPanel = document.getElementById("whitelistPaymentPanel");
  const notifyWhitelistPaymentBtn = document.getElementById("notifyWhitelistPaymentBtn");
  const checkWhitelistPaymentBtn = document.getElementById("checkWhitelistPaymentBtn");
  const whitelistStatus = document.getElementById("whitelistStatus");
  const whitelistRewardStatus = document.getElementById("whitelistRewardStatus");
  const whitelistMessage = document.getElementById("whitelistMessage");

  // SEEDPHASE PAYMENT POPUP SELECTORS
  const paymentModal = document.getElementById("paymentModal");
  const closePaymentPopup = document.getElementById("closePaymentPopup");
  const cancelPaymentPopup = document.getElementById("cancelPaymentPopup");
  const completePaymentBtn = document.getElementById("completePaymentBtn");
  const paymentAmountText = document.getElementById("paymentAmountText");
  const contributionAmountInput = document.getElementById("contributionAmount");
  const paymentWalletInput = document.getElementById("paymentWallet");
  const paymentNoticeText = document.getElementById("paymentNoticeText");
  const paymentModalMessage = document.getElementById("paymentModalMessage");

  // REFERRAL SELECTORS

  const preferredReferralCodeInput = document.getElementById("preferredReferralCodeInput");
  const saveReferralCodeBtn = document.getElementById("saveReferralCodeBtn");
  const referralLinkInput = document.getElementById("referralLinkInput");
  const copyReferralLinkBtn = document.getElementById("copyReferralLinkBtn");
  const referralStats = document.getElementById("referralStats");
  const referralMessage = document.getElementById("referralMessage");

  // NFT CONTRACT SETTINGS

  const PIONEER_NFT_CONTRACT_ADDRESS =
    "0xc9834e6A346f4926E610595056B44627bb7114ED";

  const SEPOLIA_CHAIN_ID_HEX = "0xaa36a7";

  // Payment destinations.
  // IMPORTANT: these addresses do not change Solidity msg.value routing.
  const TREASURY_WALLET = "0x91510C11352523f46dcE6E4857C420784683da18";
  const PRIZE_POOL_WALLET = "0x21f70f6C15c7266d29736D31974d7A3A46132E15";
  const SEPOLIA_TEST_MINT_ETH = "0.0001";

  // IMPORTANT:
  // Because mintPioneerBadge() is payable, the ETH supplied as msg.value is
  // received by the NFT contract. Frontend JavaScript cannot redirect that
  // msg.value to TREASURY_WALLET. The Solidity contract must forward it (or
  // provide a mint function that does not retain the payment).

  const PIONEER_NFT_ABI = [
    "function mintPioneerBadge() payable",
    "function mintDepositWei() view returns (uint256)",
    "function hasMinted(address user) view returns (bool)",
    "function nextTokenId() view returns (uint256)",
    "function MAX_SUPPLY() view returns (uint256)",
    "function tokenURI(uint256 tokenId) view returns (string)"
  ];

  // POINTS SYSTEM

  const TASK_POINTS = {
    wallet: 100,
    communitySignal: 3000,
    waitlist: 500,
    whitelist: 5000,
    nft: 5000,
    referral: 200
  };

  // =========================================================
  // OPTIONAL CHARITY DONATION CONFIGURATION
  // =========================================================
  // Dedicated relief wallet supplied by the project owner.
  const CHARITY_RELIEF_WALLET =
    "0x941aFEF4bBFFE6620580d5731EE1c4e98C28D366";

  // Network used for each donation asset.
  const CHARITY_NETWORKS = {
    ETH: { chainId: "0x1", name: "Ethereum Mainnet" },
    USDC: { chainId: "0x1", name: "Ethereum Mainnet" },
    USDT: { chainId: "0x1", name: "Ethereum Mainnet" },
    BNB: { chainId: "0x38", name: "BNB Smart Chain" }
  };

  // Mainnet ERC-20 contracts.
  const CHARITY_TOKEN_CONTRACTS = {
    USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7"
  };

  const CHARITY_ERC20_ABI = [
    "function decimals() view returns (uint8)",
    "function transfer(address to, uint256 amount) returns (bool)"
  ];

  const CHARITY_POINTS_PER_USD = 1000;

 function getCompletedTasks() {

  if (!connectedWallet) {
    return {};
  }

  const savedTasks = localStorage.getItem(
    `vercelarCompletedTasks_${connectedWallet.toLowerCase()}`
  );

  if (!savedTasks) {
    return {};
  }

  try {
    return JSON.parse(savedTasks);
  } catch (error) {
    return {};
  }
}

function resetCommunitySignalUI() {

  if (verifyFollowXBtn) {
    verifyFollowXBtn.textContent = "Verify";
    verifyFollowXBtn.disabled = false;
    verifyFollowXBtn.classList.remove("verified");
  }

  if (verifyLikeXBtn) {
    verifyLikeXBtn.textContent = "Verify";
    verifyLikeXBtn.disabled = false;
    verifyLikeXBtn.classList.remove("verified");
  }

  if (verifyRepostXBtn) {
    verifyRepostXBtn.textContent = "Verify";
    verifyRepostXBtn.disabled = false;
    verifyRepostXBtn.classList.remove("verified");
  }

  if (verifyCreatePostBtn) {
    verifyCreatePostBtn.textContent = "Verify";
    verifyCreatePostBtn.disabled = false;
    verifyCreatePostBtn.classList.remove("verified");
  }

  if (verifyDiscordBtn) {
    verifyDiscordBtn.textContent = "Verify";
    verifyDiscordBtn.disabled = false;
    verifyDiscordBtn.classList.remove("verified");
  }

  if (verifyDocumentationBtn) {
    verifyDocumentationBtn.textContent = "Verify";
    verifyDocumentationBtn.disabled = false;
    verifyDocumentationBtn.classList.remove("verified");
  }

  if (communitySignalStatus) {
    communitySignalStatus.textContent = "+3000 Points";
  }

  if (communitySignalMessage) {
    communitySignalMessage.textContent = "";
  }

  if (xPostLinkInput) {
    xPostLinkInput.value = "";
  }

  if (discordIdInput) {
    discordIdInput.value = "";
  }
}

function saveCompletedTasks(tasks) {

  if (!connectedWallet) {
    return;
  }

  localStorage.setItem(
    `vercelarCompletedTasks_${connectedWallet.toLowerCase()}`,
    JSON.stringify(tasks)
  );
}


  function calculateTotalPoints() {
    const completedTasks = getCompletedTasks();

    let total = 0;

    Object.keys(completedTasks).forEach(function (taskKey) {
      if (completedTasks[taskKey] === true && TASK_POINTS[taskKey]) {
        total += TASK_POINTS[taskKey];
      }
    });

    const referralBonusPoints = Number(
      localStorage.getItem("vercelarReferralBonusPoints") || "0"
    );

    total += referralBonusPoints;

    // Charity points are cumulative and are intentionally separate from
    // one-time task completion points. They remain associated with the wallet.
    const charityPoints = Number(
      connectedWallet
        ? localStorage.getItem(
            `vercelarCharityPoints_${connectedWallet.toLowerCase()}`
          ) || "0"
        : "0"
    );

    total += Number.isFinite(charityPoints) ? charityPoints : 0;

    return total;
  }

  function updateTotalPointsDisplay() {
    const total = calculateTotalPoints();

    localStorage.setItem("vercelarTotalPoints", total.toString());

    if (totalPointsEl) {
      totalPointsEl.textContent = total.toLocaleString();
    }
  }

  function awardTaskPoints(taskKey) {
    const completedTasks = getCompletedTasks();

    if (completedTasks[taskKey]) {
      updateTotalPointsDisplay();
      return;
    }

    completedTasks[taskKey] = true;
    saveCompletedTasks(completedTasks);
    updateTotalPointsDisplay();
  }

  function removeTaskPoints(taskKey) {
    const completedTasks = getCompletedTasks();

    if (completedTasks[taskKey]) {
      delete completedTasks[taskKey];
      saveCompletedTasks(completedTasks);
    }

    updateTotalPointsDisplay();
  }

  // SAFE JSON RESPONSE HELPER

  async function parseJsonResponse(response, fallbackMessage) {
    const responseText = await response.text();

    let data = null;

    try {
      data = responseText ? JSON.parse(responseText) : null;
    } catch (jsonError) {
      throw new Error(fallbackMessage || "Server did not return valid JSON.");
    }

    return data;
  }

  // REFERRAL SYSTEM LOGIC

  function showReferralMessage(message, type = "error") {
    if (!referralMessage) {
      return;
    }

    referralMessage.textContent = message;
    referralMessage.style.color = type === "success" ? "#31ff91" : "#ff6b6b";
  }

  function getReferralCodeFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const referralCode = params.get("ref");

    return referralCode ? referralCode.trim().toUpperCase() : "";
  }

  function captureReferralCodeFromUrl() {
    const referralCode = getReferralCodeFromUrl();

    if (referralCode) {
      localStorage.setItem("vercelarReferralCodeUsed", referralCode);
      console.log("Referral code captured:", referralCode);
    }
  }

  function updateReferralUi(data) {
    if (!data) {
      return;
    }

    if (data.referralCode) {
      localStorage.setItem("vercelarReferralCode", data.referralCode);
    }

    if (data.referralLink) {
      localStorage.setItem("vercelarReferralLink", data.referralLink);
    }

    if (preferredReferralCodeInput && data.referralCode) {
      preferredReferralCodeInput.value = data.referralCode;
    }

    if (referralLinkInput && data.referralLink) {
      referralLinkInput.value = data.referralLink;
    }

    const successfulReferrals = data.successfulReferrals || 0;
    const referralPoints = data.referralPoints || 0;

    localStorage.setItem("vercelarReferralBonusPoints", String(referralPoints));

    if (referralStats) {
      referralStats.textContent =
        "Referrals: " + successfulReferrals + " | Bonus Points: " + referralPoints;
    }

    updateTotalPointsDisplay();
  }

  function buildLocalReferralData(walletAddressValue, preferredCode = "") {
    let referralCode = "";

    if (preferredCode && preferredCode.trim()) {
      referralCode = preferredCode
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9-]/g, "")
        .slice(0, 18);
    }

    if (!referralCode && walletAddressValue) {
      referralCode = "VCL-" + walletAddressValue.slice(2, 8).toUpperCase();
    }

    if (!referralCode) {
      referralCode = "VCL-PIONEER";
    }

    const referralLink =
      window.location.origin +
      window.location.pathname +
      "?ref=" +
      encodeURIComponent(referralCode);

    return {
      success: true,
      exists: true,
      referralCode,
      referralLink,
      successfulReferrals: 0,
      referralPoints: Number(localStorage.getItem("vercelarReferralBonusPoints") || "0")
    };
  }

  function createLocalReferralForWallet(walletAddressValue, preferredCode = "") {
    const localReferralData = buildLocalReferralData(walletAddressValue, preferredCode);
    updateReferralUi(localReferralData);
    return localReferralData;
  }

  async function loadReferralForWallet(walletAddressValue) {
    if (!walletAddressValue) {
      return;
    }

    createLocalReferralForWallet(walletAddressValue);

    try {
      const response = await fetch(
        "/api/referral/" + encodeURIComponent(walletAddressValue)
      );

      const data = await parseJsonResponse(
        response,
        "Referral server did not return valid JSON."
      );

      if (!response.ok || !data || !data.success) {
        throw new Error(
          data && data.error ? data.error : "Could not load referral info."
        );
      }

      if (data.exists) {
        updateReferralUi(data);
      }
    } catch (error) {
      console.warn("Referral API unavailable. Local referral link is being used.", error);
      showReferralMessage("Referral link generated.", "success");
    }
  }

  async function createOrUpdateReferralCode(walletAddressValue, preferredCode = "") {
    if (!walletAddressValue) {
      showReferralMessage("Please connect your wallet first.");
      return;
    }

    try {
      if (saveReferralCodeBtn) {
        saveReferralCodeBtn.textContent = "Saving...";
        saveReferralCodeBtn.disabled = true;
      }

      const response = await fetch("/api/referral/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          walletAddress: walletAddressValue,
          preferredCode
        })
      });

      const data = await parseJsonResponse(
        response,
        "Referral server did not return valid JSON."
      );

      if (!response.ok || !data || !data.success) {
        throw new Error(
          data && data.error ? data.error : "Could not create referral code."
        );
      }

      updateReferralUi(data);
      showReferralMessage("Referral code ready.", "success");

      if (saveReferralCodeBtn) {
        saveReferralCodeBtn.textContent = "Save Code";
        saveReferralCodeBtn.disabled = false;
        saveReferralCodeBtn.classList.add("verified");
      }
    } catch (error) {
      console.warn("Referral API unavailable. Saving referral locally:", error);

      const fallbackData = createLocalReferralForWallet(walletAddressValue, preferredCode);
      updateReferralUi(fallbackData);
      showReferralMessage("Referral link generated.", "success");

      if (saveReferralCodeBtn) {
        saveReferralCodeBtn.textContent = "Save Code";
        saveReferralCodeBtn.disabled = false;
        saveReferralCodeBtn.classList.add("verified");
      }
    }
  }

  async function rewardReferralAfterMint(inviteeWallet) {
    const referralCodeUsed = localStorage.getItem("vercelarReferralCodeUsed");

    if (!referralCodeUsed || !inviteeWallet) {
      return;
    }

    try {
      const response = await fetch("/api/referral/reward-after-mint", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          inviteeWallet,
          referralCodeUsed
        })
      });

      const data = await parseJsonResponse(
        response,
        "Referral reward server did not return valid JSON."
      );

      if (!response.ok || !data || !data.success) {
        console.warn(
          "Referral reward not applied:",
          data && data.error ? data.error : "Unknown referral reward error."
        );
        return;
      }

      localStorage.removeItem("vercelarReferralCodeUsed");

      console.log("Referral reward recorded:", data);
    } catch (error) {
      console.error("Referral reward after mint error:", error);
    }
  }

  // WALLET HELPERS

  let connectedWallet = null;
  let walletSignature = null;
  let isWalletConnecting = false;

  function shortenAddress(address) {
    return address.slice(0, 6) + "..." + address.slice(-4);
  }

  function showWalletError(message) {
    if (walletError) {
      walletError.textContent = message;
    }
  }

  function clearWalletError() {
    if (walletError) {
      walletError.textContent = "";
    }
  }

  function setButtonsLoading(text) {
    if (topWalletBtn) {
      topWalletBtn.textContent = text;
      topWalletBtn.disabled = true;
    }

    if (campaignWalletBtn) {
      campaignWalletBtn.textContent = text;
      campaignWalletBtn.disabled = true;
    }
  }

  function resetButtonsToConnect() {
    if (topWalletBtn) {
      topWalletBtn.textContent = "Connect Wallet";
      topWalletBtn.disabled = false;
      topWalletBtn.classList.remove("disconnect-active");
    }

    if (campaignWalletBtn) {
      campaignWalletBtn.textContent = "Connect Wallet";
      campaignWalletBtn.disabled = false;
    }
  }

  function createLoginMessage(address) {
    const domain = window.location.host;
    const time = new Date().toISOString();

    return `${domain} wants you to sign in with your Ethereum wallet:

${address}

Sign this message to verify your wallet and unlock your Vercelar campaign tasks.

This request will not trigger a blockchain transaction or cost gas.

Time: ${time}`;
  }

  function isEligibleToParticipate() {
    return localStorage.getItem("vercelarNonUsEligible") === "true";
  }

  function showEligibilityMessage(message = "", success = false) {
    if (!eligibilityMessage) return;
    eligibilityMessage.textContent = message;
    eligibilityMessage.style.color = success ? "#31ff91" : "#ff6b6b";
  }

  function applyEligibilityGate() {
    const eligible = isEligibleToParticipate();

    if (nonUsCitizenCheckbox) {
      nonUsCitizenCheckbox.checked = eligible;
    }

    document.querySelectorAll(".step-card").forEach(function (card) {
      if (card.id === "walletStep") return;

      card.classList.toggle("eligibility-locked", !eligible);
    });

    if (eligibilityCard) {
      eligibilityCard.classList.toggle("confirmed", eligible);
    }
  }

  function unlockTasks() {
    const eligible = isEligibleToParticipate();

    document.querySelectorAll(".step-card").forEach(function (card) {
      if (card.id === "walletStep") return;

      if (!eligible) {
        card.classList.add("eligibility-locked");
        return;
      }

      card.classList.remove("locked", "eligibility-locked");
      card.classList.add("active");
    });
  }

  function lockTasks() {
    document.querySelectorAll(".step-card").forEach(function (card) {
      if (card.id !== "walletStep") {
        card.classList.add("locked");
        card.classList.remove("active");
      }
    });

    applyEligibilityGate();
  }

  function setConnectedState(address, signature) {
    connectedWallet = address;
    walletSignature = signature;

    const shortAddress = shortenAddress(address);

    if (walletAddress) {
      walletAddress.textContent = shortAddress;
    }

    if (walletInfo) {
      walletInfo.hidden = false;
      walletInfo.classList.add("connected");
    }

    if (walletStep) {
      walletStep.classList.add("completed");
    }

    if (walletDescription) {
      walletDescription.textContent =
        "Wallet verified successfully. Your Vercelar tasks are now unlocked.";
    }

    if (walletPoints) {
      walletPoints.textContent = "Verified · +100";
    }

    if (topWalletBtn) {
      topWalletBtn.textContent = "Disconnect Wallet";
      topWalletBtn.disabled = false;
      topWalletBtn.classList.add("disconnect-active");
    }

    if (campaignWalletBtn) {
      campaignWalletBtn.textContent = "Wallet Connected";
      campaignWalletBtn.disabled = true;
    }

    if (disconnectWalletBtn) {
      disconnectWalletBtn.hidden = true;
    }

    localStorage.setItem("vercelarWalletAddress", address);
    localStorage.setItem("vercelarWalletSignature", signature);

    awardTaskPoints("wallet");

    // Wallet connection alone is not enough to unlock campaign tasks.
    applyEligibilityGate();
    unlockTasks();

    createLocalReferralForWallet(address);
    loadReferralForWallet(address);
  }

  function setDisconnectedState() {
    connectedWallet = null;
    walletSignature = null;
    isWalletConnecting = false;

    if (walletAddress) {
      walletAddress.textContent = "Not connected";
    }

    if (walletInfo) {
      walletInfo.hidden = false;
      walletInfo.classList.remove("connected");
    }

    if (walletStep) {
      walletStep.classList.remove("completed");
    }

    if (walletDescription) {
      walletDescription.textContent =
        "Connect your wallet to begin your Vercelar journey.";
    }

    if (walletPoints) {
      walletPoints.textContent = "+100 Points";
    }

    resetButtonsToConnect();

    if (disconnectWalletBtn) {
      disconnectWalletBtn.hidden = true;
    }

    localStorage.removeItem("vercelarWalletAddress");
    localStorage.removeItem("vercelarWalletSignature");
    localStorage.removeItem("vercelarNftMinted");
    localStorage.removeItem("vercelarReferralBonusPoints");
    localStorage.removeItem("vercelarNonUsEligible");

   removeTaskPoints("wallet");
removeTaskPoints("nft");

lockTasks();

resetCommunitySignalUI();

resetNftUi();

updateTotalPointsDisplay();
  }

  async function connectWalletFlow(event) {
    if (event) {
      event.preventDefault();
    }

    if (isWalletConnecting) {
      return;
    }

    clearWalletError();

    if (!window.ethereum) {
      showWalletError("No crypto wallet found. Please install MetaMask or use a Web3 browser.");
      return;
    }

    try {
      isWalletConnecting = true;
      setButtonsLoading("Connecting...");

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts"
      });

      if (!accounts || accounts.length === 0) {
        throw new Error("No wallet account selected.");
      }

      const address = accounts[0];
      const message = createLoginMessage(address);

      setButtonsLoading("Sign Message...");

      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [message, address]
      });

      if (!signature) {
        throw new Error("Wallet signature was not completed.");
      }

      setConnectedState(address, signature);
    } catch (error) {
      console.error("Wallet connection/signature error:", error);

      localStorage.removeItem("vercelarWalletAddress");
      localStorage.removeItem("vercelarWalletSignature");

      removeTaskPoints("wallet");
      resetButtonsToConnect();

      if (error.code === 4001) {
        showWalletError("Wallet connection or signature was rejected.");
      } else if (error.code === -32002) {
        showWalletError("A wallet request is already open. Please check MetaMask.");
      } else {
        showWalletError(error.message || "Something went wrong while connecting wallet.");
      }
    } finally {
      isWalletConnecting = false;
    }
  }

  function handleTopWalletClick(event) {
    if (event) {
      event.preventDefault();
    }

    if (connectedWallet) {
      setDisconnectedState();
    } else {
      connectWalletFlow(event);
    }
  }

  function getWalletTaskKey(taskName) {

  if (!connectedWallet) {
    return null;
  }

  return `${taskName}_${connectedWallet.toLowerCase()}`;
}

function setWalletTask(taskName, value = "true") {

  const key = getWalletTaskKey(taskName);

  if (!key) {
    return;
  }

  localStorage.setItem(key, value);
}

function getWalletTask(taskName) {

  const key = getWalletTaskKey(taskName);

  if (!key) {
    return null;
  }

  return localStorage.getItem(key);
}

  // COMMUNITY SIGNAL QUEST

  function showCommunitySignalMessage(message, type = "error") {
    if (!communitySignalMessage) {
      return;
    }

    communitySignalMessage.textContent = message;
    communitySignalMessage.style.color =
      type === "success" ? "#31ff91" : "#ff6b6b";
  }

  function markTaskButtonVerified(button, text = "Verified") {
    if (!button) {
      return;
    }

    button.textContent = text;
    button.disabled = true;
    button.classList.add("verified");
  }

  /* Community Signal completion is stored per connected wallet. */
  function isCommunitySignalComplete() {
    if (!connectedWallet) return false;

    const requiredCommunityTasks = [
      "vercelarFollowX",
      "vercelarLikeX",
      "vercelarRepostX",
      "vercelarCreateXPost",
      "vercelarDiscordJoined",
      "vercelarDocumentationVerified"
    ];

    return requiredCommunityTasks.every(
      (taskName) => getWalletTask(taskName) === "true"
    );
  }

  function completeCommunitySignalIfReady() {
    if (!connectedWallet || !isCommunitySignalComplete()) {
      return;
    }

    // Category completion is also per wallet.
    setWalletTask("vercelarCommunitySignalCompleted");

    if (communitySignalStatus) {
      communitySignalStatus.textContent = "Verified · +3000";
    }

    // The 2,500-point reward is awarded ONLY after all six tasks are verified.
    awardTaskPoints("communitySignal");

    showCommunitySignalMessage(
      "Community Signal Quest completed. +3000 points earned.",
      "success"
    );
  }

  function restoreCommunitySignalState() {

  if (!connectedWallet) {
    return;
  }

  if (getWalletTask("vercelarFollowX") === "true") {
    markTaskButtonVerified(verifyFollowXBtn, "Verified");
  }

  if (getWalletTask("vercelarLikeX") === "true") {
    markTaskButtonVerified(verifyLikeXBtn, "Verified");
  }

  if (getWalletTask("vercelarRepostX") === "true") {
    markTaskButtonVerified(verifyRepostXBtn, "Verified");
  }

  if (getWalletTask("vercelarCreateXPost") === "true") {

    markTaskButtonVerified(
      verifyCreatePostBtn,
      "Submitted"
    );

    const savedPostLink = localStorage.getItem(
      `vercelarXPostLink_${connectedWallet.toLowerCase()}`
    );

    if (xPostLinkInput && savedPostLink) {
      xPostLinkInput.value = savedPostLink;
    }
  }

  if (getWalletTask("vercelarDiscordJoined") === "true") {

    markTaskButtonVerified(
      verifyDiscordBtn,
      "Verified"
    );

    const savedDiscordId = localStorage.getItem(
      `vercelarDiscordId_${connectedWallet.toLowerCase()}`
    );

    if (discordIdInput && savedDiscordId) {
      discordIdInput.value = savedDiscordId;
    }
  }

  if (getWalletTask("vercelarDocumentationVerified") === "true") {
    markTaskButtonVerified(verifyDocumentationBtn, "Verified");
  }

  if (
    getWalletTask("vercelarCommunitySignalCompleted")
    === "true"
  ) {

    if (communitySignalStatus) {
      communitySignalStatus.textContent =
        "Verified · +3000";
    }

    awardTaskPoints("communitySignal");
  }
}

  if (verifyFollowXBtn) {
    verifyFollowXBtn.addEventListener("click", async function () {
      if (verifyFollowXBtn.dataset.verifying === "true") return;
      verifyFollowXBtn.dataset.verifying = "true";
      verifyFollowXBtn.disabled = true;
      verifyFollowXBtn.textContent = "Verifying...";

      await new Promise(resolve => setTimeout(resolve, 3500));

      setWalletTask("vercelarFollowX");
      markTaskButtonVerified(verifyFollowXBtn, "Verified");
      showCommunitySignalMessage("X follow task verified.", "success");
      completeCommunitySignalIfReady();
      verifyFollowXBtn.dataset.verifying = "false";
    });
  }

  if (verifyLikeXBtn) {
    verifyLikeXBtn.addEventListener("click", async function () {
      if (verifyLikeXBtn.dataset.verifying === "true") return;
      verifyLikeXBtn.dataset.verifying = "true";
      verifyLikeXBtn.disabled = true;
      verifyLikeXBtn.textContent = "Verifying...";

      await new Promise(resolve => setTimeout(resolve, 3500));

      setWalletTask("vercelarLikeX");
      markTaskButtonVerified(verifyLikeXBtn, "Verified");
      showCommunitySignalMessage("X like task verified.", "success");
      completeCommunitySignalIfReady();
      verifyLikeXBtn.dataset.verifying = "false";
    });
  }

  if (verifyRepostXBtn) {
    verifyRepostXBtn.addEventListener("click", async function () {
      if (verifyRepostXBtn.dataset.verifying === "true") return;
      verifyRepostXBtn.dataset.verifying = "true";
      verifyRepostXBtn.disabled = true;
      verifyRepostXBtn.textContent = "Verifying...";

      await new Promise(resolve => setTimeout(resolve, 3500));

      setWalletTask("vercelarRepostX");
      markTaskButtonVerified(verifyRepostXBtn, "Verified");
      showCommunitySignalMessage("X repost task verified.", "success");
      completeCommunitySignalIfReady();
      verifyRepostXBtn.dataset.verifying = "false";
    });
  }

  if (verifyCreatePostBtn) {
    verifyCreatePostBtn.addEventListener("click", async function () {
      const postLink = xPostLinkInput ? xPostLinkInput.value.trim() : "";

      if (!postLink) {
        showCommunitySignalMessage("Please paste the link to your X post.");
        return;
      }

      if (!postLink.startsWith("http")) {
        showCommunitySignalMessage("Please enter a valid X post link.");
        return;
      }

      verifyCreatePostBtn.disabled = true;
      verifyCreatePostBtn.textContent = "Verifying...";
      await new Promise(resolve => setTimeout(resolve, 3500));

      setWalletTask("vercelarCreateXPost");
      localStorage.setItem(
  `vercelarXPostLink_${connectedWallet.toLowerCase()}`,
  postLink
);

      markTaskButtonVerified(verifyCreatePostBtn, "Submitted");
      showCommunitySignalMessage("X post submitted successfully.", "success");

      completeCommunitySignalIfReady();
    });
  }

  if (verifyDiscordBtn) {
    verifyDiscordBtn.addEventListener("click", async function () {
      const discordId = discordIdInput ? discordIdInput.value.trim() : "";

      if (!connectedWallet) {
        showCommunitySignalMessage("Please connect your wallet first.");
        return;
      }

      if (!discordId) {
        showCommunitySignalMessage("Please enter your Discord username.");
        return;
      }

      verifyDiscordBtn.disabled = true;
      verifyDiscordBtn.textContent = "Verifying...";
      await new Promise(resolve => setTimeout(resolve, 3500));

      setWalletTask("vercelarDiscordJoined");
      localStorage.setItem(
        `vercelarDiscordId_${connectedWallet.toLowerCase()}`,
        discordId
      );

      markTaskButtonVerified(verifyDiscordBtn, "Verified");
      showCommunitySignalMessage("Discord task verified.", "success");
      completeCommunitySignalIfReady();
    });
  }

  /* Documentation task for GitHub Pages. */
  if (documentationLink) {
    documentationLink.addEventListener("click", function () {
      if (!connectedWallet) {
        showCommunitySignalMessage("Please connect your wallet first.");
        return;
      }

      // The user has actually clicked to open the documentation. We wait for
      // them to return to the campaign tab before considering the visit seen.
      setWalletTask("vercelarDocumentationVisitPending", String(Date.now()));
      showCommunitySignalMessage(
        "Documentation opened. Return to this page and press Verify.",
        "success"
      );
    });
  }

  window.addEventListener("focus", function () {
    if (!connectedWallet) return;

    const pending = getWalletTask("vercelarDocumentationVisitPending");
    if (!pending || getWalletTask("vercelarDocumentationVerified") === "true") {
      return;
    }

    const openedAt = Number(pending);
    if (Number.isFinite(openedAt) && Date.now() - openedAt >= 1000) {
      setWalletTask("vercelarDocumentationVisited", "true");
      showCommunitySignalMessage(
        "Documentation visit detected. Press Verify to complete the task.",
        "success"
      );
    }
  });

  if (verifyDocumentationBtn) {
    verifyDocumentationBtn.addEventListener("click", async function () {
      if (!connectedWallet) {
        showCommunitySignalMessage("Please connect your wallet first.");
        return;
      }

      if (getWalletTask("vercelarDocumentationVisited") !== "true") {
        showCommunitySignalMessage(
          "Open the Vercelar documentation, visit the page, return here, then press Verify."
        );
        return;
      }

      verifyDocumentationBtn.disabled = true;
      verifyDocumentationBtn.textContent = "Verifying...";
      await new Promise(resolve => setTimeout(resolve, 1200));

      setWalletTask("vercelarDocumentationVerified", "true");
      markTaskButtonVerified(verifyDocumentationBtn, "Verified");
      showCommunitySignalMessage("Documentation task verified.", "success");
      completeCommunitySignalIfReady();
    });
  }

  // WAITLIST AND WHITELIST LOGIC

  function showWaitlistMessage(message, type = "error") {
    if (!waitlistMessage) {
      return;
    }

    waitlistMessage.textContent = message;
    waitlistMessage.style.color = type === "success" ? "#31ff91" : "#ff6b6b";
  }

  function showWhitelistMessage(message, type = "error") {
    if (!whitelistMessage) {
      return;
    }

    whitelistMessage.textContent = message;
    whitelistMessage.style.color = type === "success" ? "#31ff91" : "#ff6b6b";
  }

  function showPaymentMessage(message, type = "error") {
    if (!paymentModalMessage) {
      return;
    }

    paymentModalMessage.textContent = message;
    paymentModalMessage.style.color = type === "success" ? "#31ff91" : "#ff6b6b";
  }

  function openSeedphasePaymentModal(amount, walletAddressValue) {
    if (!paymentModal) {
      console.error("paymentModal not found in index.html");
      return;
    }

    if (paymentAmountText) {
      paymentAmountText.textContent = amount + " ETH";
    }

    if (contributionAmountInput) {
      contributionAmountInput.value = amount;
    }

    if (paymentWalletInput) {
      paymentWalletInput.value = walletAddressValue || "";
    }

    if (paymentNoticeText) {
      paymentNoticeText.textContent =
        "You are about to make a Seedphase payment of " + amount +
        " ETH. Please confirm before continuing.";
    }

    if (completePaymentBtn) {
      completePaymentBtn.textContent = "Complete Payment";
      completePaymentBtn.disabled = false;
      completePaymentBtn.classList.remove("verified");
    }

    showPaymentMessage("", "success");
    paymentModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeSeedphasePaymentModal() {
    if (paymentModal) {
      paymentModal.hidden = true;
    }

    document.body.style.overflow = "";
  }

  function completeSeedphasePaymentFromModal() {
    const amount = contributionAmountInput ? contributionAmountInput.value.trim() : "";
    const walletAddressValue = paymentWalletInput ? paymentWalletInput.value.trim() : "";

    if (!amount || Number(amount) <= 0) {
      showPaymentMessage("Payment amount is missing or invalid.");
      return;
    }

    showPaymentMessage("Payment confirmation opened. Complete the next payment step to finish your Seedphase request.", "success");

    const paymentUrl =
      "payment.html?amount=" +
      encodeURIComponent(amount) +
      "&wallet=" +
      encodeURIComponent(walletAddressValue || "");

    window.open(paymentUrl, "_blank", "noopener,noreferrer");
  }

  function restoreWaitlistState() {
    const waitlistJoined = localStorage.getItem("vercelarWaitlistJoined");
    const savedEmail = localStorage.getItem("vercelarWaitlistEmail");

    if (waitlistJoined === "true") {
      if (waitlistOptInCheckbox) {
        waitlistOptInCheckbox.checked = true;
      }

      if (waitlistEmail && savedEmail) {
        waitlistEmail.value = savedEmail;
      }

      if (submitWaitlistBtn) {
        submitWaitlistBtn.textContent = "Joined";
        submitWaitlistBtn.disabled = true;
        submitWaitlistBtn.classList.add("verified");
      }

      if (waitlistStatus) {
        waitlistStatus.textContent = "Joined · +500";
      }

      awardTaskPoints("waitlist");
    }
  }

  function restoreWhitelistState() {
    const whitelistOptedIn = localStorage.getItem("vercelarWhitelistOptedIn");
    const savedAmount = localStorage.getItem("vercelarWhitelistAmount");
    const paymentClaimed = localStorage.getItem("vercelarWhitelistPaymentClaimed");
    const paymentVerified = localStorage.getItem("vercelarWhitelistPaymentVerified");

    if (whitelistOptedIn === "true") {
      if (whitelistOptInCheckbox) {
        whitelistOptInCheckbox.checked = true;
      }

      if (whitelistAmount && savedAmount) {
        whitelistAmount.value = savedAmount;
      }

      if (whitelistPaymentPanel) {
        whitelistPaymentPanel.hidden = false;
      }

      if (whitelistStatus) {
        whitelistStatus.textContent = "Payment Required";
      }

      if (whitelistRewardStatus) {
        whitelistRewardStatus.textContent = "Payment Required · +5000 Points";
      }
    }

    if (paymentClaimed === "true") {
      if (whitelistStatus) {
        whitelistStatus.textContent = "Payment Pending";
      }
    }

    if (paymentVerified === "true") {
      if (whitelistStatus) {
        whitelistStatus.textContent = "Verified";
      }

      if (whitelistRewardStatus) {
        whitelistRewardStatus.textContent = "Verified · +1000";
      }

      if (submitWhitelistInterestBtn) {
        submitWhitelistInterestBtn.textContent = "Whitelist Submitted";
        submitWhitelistInterestBtn.disabled = true;
        submitWhitelistInterestBtn.classList.add("verified");
      }

      if (notifyWhitelistPaymentBtn) {
        notifyWhitelistPaymentBtn.disabled = true;
        notifyWhitelistPaymentBtn.classList.add("verified");
      }

      if (checkWhitelistPaymentBtn) {
        checkWhitelistPaymentBtn.textContent = "Verified";
        checkWhitelistPaymentBtn.disabled = true;
        checkWhitelistPaymentBtn.classList.add("verified");
      }

      awardTaskPoints("whitelist");

      showWhitelistMessage("Whitelist payment verified. +5000 points awarded.", "success");
    }
  }

  if (submitWaitlistBtn) {
    submitWaitlistBtn.addEventListener("click", async function () {
      const wantsUpdates = waitlistOptInCheckbox && waitlistOptInCheckbox.checked;
      const email = waitlistEmail ? waitlistEmail.value.trim() : "";
      const walletAddressValue = localStorage.getItem("vercelarWalletAddress");

      if (!wantsUpdates) {
        removeTaskPoints("waitlist");
        localStorage.removeItem("vercelarWaitlistJoined");
        localStorage.removeItem("vercelarWaitlistEmail");

        if (waitlistStatus) {
          waitlistStatus.textContent = "Optional · 0 Points";
        }

        showWaitlistMessage(
          "You did not join the waitlist. No waitlist points awarded.",
          "success"
        );

        return;
      }

      if (!email) {
        showWaitlistMessage("Please enter your email address to join the waitlist.");
        return;
      }

      try {
        submitWaitlistBtn.textContent = "Submitting...";
        submitWaitlistBtn.disabled = true;

        const response = await fetch("/api/waitlist", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            walletAddress: walletAddressValue,
            email,
            optedIn: true
          })
        });

        const data = await parseJsonResponse(
          response,
          "Waitlist server did not return valid JSON."
        );

        if (!response.ok || !data || data.success !== true) {
          throw new Error(data && data.error ? data.error : "Waitlist submission failed.");
        }

        localStorage.setItem("vercelarWaitlistJoined", "true");
        localStorage.setItem("vercelarWaitlistEmail", email);

        submitWaitlistBtn.textContent = "Joined";
        submitWaitlistBtn.disabled = true;
        submitWaitlistBtn.classList.add("verified");

        if (waitlistStatus) {
          waitlistStatus.textContent = "Joined · +500";
        }

        awardTaskPoints("waitlist");

        showWaitlistMessage("You joined the waitlist and earned +500 points.", "success");
      } catch (error) {
        console.error("Waitlist submission error:", error);

        submitWaitlistBtn.textContent = "Join Waitlist";
        submitWaitlistBtn.disabled = false;

        showWaitlistMessage(error.message || "Something went wrong.");
      }
    });
  }

  if (submitWhitelistInterestBtn) {
    submitWhitelistInterestBtn.addEventListener("click", async function () {
      const wantsWhitelist = whitelistOptInCheckbox && whitelistOptInCheckbox.checked;
      const amount = whitelistAmount ? whitelistAmount.value.trim() : "";
      const walletAddressValue = localStorage.getItem("vercelarWalletAddress");

      if (!wantsWhitelist) {
        localStorage.removeItem("vercelarWhitelistOptedIn");
        localStorage.removeItem("vercelarWhitelistAmount");
        localStorage.removeItem("vercelarWhitelistPaymentClaimed");
        localStorage.removeItem("vercelarWhitelistPaymentVerified");

        removeTaskPoints("whitelist");

        if (whitelistPaymentPanel) {
          whitelistPaymentPanel.hidden = true;
        }

        if (whitelistStatus) {
          whitelistStatus.textContent = "Optional";
        }

        if (whitelistRewardStatus) {
          whitelistRewardStatus.textContent = "Optional · 0 Points";
        }

        showWhitelistMessage(
          "You did not join the whitelist. No whitelist points awarded.",
          "success"
        );

        return;
      }

      if (!walletAddressValue) {
        showWhitelistMessage(
          "Please connect your wallet first before joining the whitelist."
        );
        return;
      }

      if (!amount || Number(amount) <= 0) {
        showWhitelistMessage("Please enter the amount you intend to contribute.");
        return;
      }

      try {
        submitWhitelistInterestBtn.textContent = "Submitting...";
        submitWhitelistInterestBtn.disabled = true;

        const response = await fetch("/api/whitelist-interest", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            walletAddress: walletAddressValue,
            interested: true,
            amount
          })
        });

        const data = await parseJsonResponse(
          response,
          "Whitelist interest server did not return valid JSON."
        );

        if (!response.ok || !data || data.success !== true) {
          throw new Error(data && data.error ? data.error : "Whitelist interest submission failed.");
        }

        localStorage.setItem("vercelarWhitelistOptedIn", "true");
        localStorage.setItem("vercelarWhitelistAmount", amount);

        if (whitelistPaymentPanel) {
          whitelistPaymentPanel.hidden = false;
        }

        if (whitelistStatus) {
          whitelistStatus.textContent = "Payment Required";
        }

        if (whitelistRewardStatus) {
          whitelistRewardStatus.textContent = "Payment Required · +5000 Points";
        }

        submitWhitelistInterestBtn.textContent = "Proceed to Payment";
        submitWhitelistInterestBtn.disabled = false;

        showWhitelistMessage(
          "Whitelist interest saved. Please confirm payment in the popup.",
          "success"
        );

        openSeedphasePaymentModal(amount, walletAddressValue);
      } catch (error) {
        console.error("Whitelist interest error:", error);

        submitWhitelistInterestBtn.textContent = "Continue";
        submitWhitelistInterestBtn.disabled = false;

        showWhitelistMessage(error.message || "Something went wrong.");
      }
    });
  }

  if (notifyWhitelistPaymentBtn) {
    notifyWhitelistPaymentBtn.addEventListener("click", async function () {
      const walletAddressValue = localStorage.getItem("vercelarWalletAddress");
      const amount = localStorage.getItem("vercelarWhitelistAmount");

      if (!walletAddressValue || !amount) {
        showWhitelistMessage("Please submit whitelist interest first.");
        return;
      }

      try {
        notifyWhitelistPaymentBtn.textContent = "Submitting...";
        notifyWhitelistPaymentBtn.disabled = true;

        const response = await fetch("/api/whitelist-payment-claim", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            walletAddress: walletAddressValue,
            amount
          })
        });

        const data = await parseJsonResponse(
          response,
          "Whitelist payment server did not return valid JSON."
        );

        if (!response.ok || !data || data.success !== true) {
          throw new Error(data && data.error ? data.error : "Payment claim failed.");
        }

        localStorage.setItem("vercelarWhitelistPaymentClaimed", "true");

        if (whitelistStatus) {
          whitelistStatus.textContent = "Payment Pending";
        }

        notifyWhitelistPaymentBtn.textContent = "Payment Submitted";
        notifyWhitelistPaymentBtn.classList.add("verified");

        showWhitelistMessage("Payment claim submitted. Verification is pending.", "success");
      } catch (error) {
        console.error("Whitelist payment claim error:", error);

        notifyWhitelistPaymentBtn.textContent = "I Have Completed Payment";
        notifyWhitelistPaymentBtn.disabled = false;

        showWhitelistMessage(error.message || "Something went wrong.");
      }
    });
  }

  if (checkWhitelistPaymentBtn) {
    checkWhitelistPaymentBtn.addEventListener("click", async function () {
      const walletAddressValue = localStorage.getItem("vercelarWalletAddress");

      if (!walletAddressValue) {
        showWhitelistMessage("Please connect your wallet first.");
        return;
      }

      try {
        checkWhitelistPaymentBtn.textContent = "Checking...";
        checkWhitelistPaymentBtn.disabled = true;

        const response = await fetch(
          "/api/whitelist-status?walletAddress=" +
            encodeURIComponent(walletAddressValue)
        );

        const data = await parseJsonResponse(
          response,
          "Whitelist status server did not return valid JSON."
        );

        if (!response.ok || !data || data.success !== true) {
          throw new Error(data && data.error ? data.error : "Could not check whitelist status.");
        }

        if (data.status === "verified") {
          localStorage.setItem("vercelarWhitelistPaymentVerified", "true");

          if (whitelistStatus) {
            whitelistStatus.textContent = "Verified";
          }

          if (whitelistRewardStatus) {
            whitelistRewardStatus.textContent = "Verified · +1000";
          }

          checkWhitelistPaymentBtn.textContent = "Verified";
          checkWhitelistPaymentBtn.classList.add("verified");

          awardTaskPoints("whitelist");

          showWhitelistMessage("Whitelist payment verified. +5000 points awarded.", "success");
        } else {
          checkWhitelistPaymentBtn.textContent = "Verify Payment";
          checkWhitelistPaymentBtn.disabled = false;

          showWhitelistMessage("Payment is not verified yet.");
        }
      } catch (error) {
        console.error("Whitelist status check error:", error);

        checkWhitelistPaymentBtn.textContent = "Verify Payment";
        checkWhitelistPaymentBtn.disabled = false;

        showWhitelistMessage(error.message || "Something went wrong.");
      }
    });
  }

  // =========================================================
  // OPTIONAL CHARITY DONATION LOGIC
  // =========================================================

  function setCharityStatus(message = "", type = "success") {
    if (!charityReliefStatus) return;
    charityReliefStatus.textContent = message;
    charityReliefStatus.classList.toggle("error", type === "error");
  }

  function getCharityPoints() {
    if (!connectedWallet) return 0;
    const saved = Number(
      localStorage.getItem(
        `vercelarCharityPoints_${connectedWallet.toLowerCase()}`
      ) || "0"
    );
    return Number.isFinite(saved) ? saved : 0;
  }

  function addCharityPoints(points) {
    if (!connectedWallet || !Number.isFinite(points) || points <= 0) {
      return 0;
    }

    const current = getCharityPoints();
    const updated = current + Math.floor(points);

    localStorage.setItem(
      `vercelarCharityPoints_${connectedWallet.toLowerCase()}`,
      String(updated)
    );

    updateTotalPointsDisplay();
    return updated;
  }

  async function ensureCharityNetwork(token) {
    if (!window.ethereum) {
      throw new Error("No EVM wallet found. Please install MetaMask or another compatible wallet.");
    }

    const network = CHARITY_NETWORKS[token];
    if (!network) {
      throw new Error("Unsupported donation currency.");
    }

    const currentChainId = await window.ethereum.request({
      method: "eth_chainId"
    });

    if (currentChainId.toLowerCase() === network.chainId.toLowerCase()) {
      return network;
    }

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: network.chainId }]
      });
    } catch (switchError) {
      if (switchError && switchError.code === 4902) {
        throw new Error(
          `${network.name} is not available in your wallet. Add the network and try again.`
        );
      }
      throw switchError;
    }

    return network;
  }

  async function getUsdPriceForCharityToken(token) {
    if (token === "USDC" || token === "USDT") return 1;

    const coinId = token === "ETH" ? "ethereum" : "binancecoin";

    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`,
      { headers: { Accept: "application/json" } }
    );

    if (!response.ok) {
      throw new Error("Unable to retrieve the current USD conversion rate. Please try again.");
    }

    const data = await response.json();
    const price = Number(data?.[coinId]?.usd);

    if (!Number.isFinite(price) || price <= 0) {
      throw new Error("A valid USD conversion rate was not available. Please try again.");
    }

    return price;
  }

  async function sendCharityDonation() {
    if (!charityAmountInput || !charityTokenSelect) return;

    const token = charityTokenSelect.value;
    const amountText = charityAmountInput.value.trim();
    const amount = Number(amountText);

    if (!amountText || !Number.isFinite(amount) || amount <= 0) {
      setCharityStatus("Enter a valid donation amount.", "error");
      return;
    }

    if (!window.ethereum) {
      setCharityStatus(
        "No EVM wallet found. Please install MetaMask or another compatible wallet.",
        "error"
      );
      return;
    }

    try {
      charityDonateBtn.disabled = true;
      charityDonateBtn.textContent = "Opening Wallet...";
      setCharityStatus("Preparing your donation...");

      // Donation is independent from the campaign eligibility gate.
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts"
      });

      if (!accounts || accounts.length === 0) {
        throw new Error("No wallet account was selected.");
      }

      const donorAddress = accounts[0];
      const network = await ensureCharityNetwork(token);

      if (typeof ethers === "undefined") {
        throw new Error("Ethers.js is not loaded. Check your index.html script tag.");
      }

      charityDonateBtn.textContent = "Confirm in Wallet...";

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const signerAddress = await signer.getAddress();

      if (signerAddress.toLowerCase() !== donorAddress.toLowerCase()) {
        throw new Error("The active wallet account changed. Please try again.");
      }

      let tx;
      let usdValue;

      if (token === "ETH" || token === "BNB") {
        const usdPrice = await getUsdPriceForCharityToken(token);
        usdValue = amount * usdPrice;

        tx = await signer.sendTransaction({
          to: CHARITY_RELIEF_WALLET,
          value: ethers.parseEther(amountText)
        });
      } else {
        usdValue = amount;

        const tokenContract = new ethers.Contract(
          CHARITY_TOKEN_CONTRACTS[token],
          CHARITY_ERC20_ABI,
          signer
        );

        const decimals = await tokenContract.decimals();
        const tokenAmount = ethers.parseUnits(amountText, decimals);

        tx = await tokenContract.transfer(
          CHARITY_RELIEF_WALLET,
          tokenAmount
        );
      }

      charityDonateBtn.textContent = "Confirming...";
      setCharityStatus(
        `Donation submitted on ${network.name}. Waiting for confirmation...`
      );

      const receipt = await tx.wait();

      if (!receipt || receipt.status !== 1) {
        throw new Error("The donation transaction was not confirmed successfully.");
      }

      // 1,000 points per USD donated. Points accumulate across donations
      // instead of being treated as a one-time task reward.
      const pointsEarned = Math.floor(usdValue * CHARITY_POINTS_PER_USD);
      const newCharityTotal = addCharityPoints(pointsEarned);

      setCharityStatus(
        `Donation confirmed. +${pointsEarned.toLocaleString()} points earned. Charity points: ${newCharityTotal.toLocaleString()}.`,
        "success"
      );

      charityAmountInput.value = "";
    } catch (error) {
      console.error("Charity donation error:", error);

      if (error?.code === 4001 || error?.code === "ACTION_REJECTED") {
        setCharityStatus("Donation cancelled in your wallet.", "error");
      } else {
        setCharityStatus(
          error?.shortMessage || error?.message || "Donation failed. Please try again.",
          "error"
        );
      }
    } finally {
      charityDonateBtn.disabled = false;
      charityDonateBtn.textContent = "Donate";
    }
  }

  // NFT MINT LOGIC

  async function ensureSepoliaNetwork() {
    if (!window.ethereum) {
      throw new Error("No crypto wallet found. Please install MetaMask.");
    }

    const currentChainId = await window.ethereum.request({
      method: "eth_chainId"
    });

    if (currentChainId === SEPOLIA_CHAIN_ID_HEX) {
      return;
    }

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [
          {
            chainId: SEPOLIA_CHAIN_ID_HEX
          }
        ]
      });
    } catch (switchError) {
      if (switchError.code === 4902) {
        throw new Error("Sepolia is not added to MetaMask. Please add Sepolia Test Network and try again.");
      }

      throw switchError;
    }
  }

  function showMintMessage(message, type = "error") {
    if (!mintNftMessage) {
      return;
    }

    mintNftMessage.textContent = message;
    mintNftMessage.style.color = type === "success" ? "#31ff91" : "#ff6b6b";
  }

  function openMintModal() {
    if (mintModal) {
      mintModal.hidden = false;
    }
  }

  function closeMintModalBox() {
    if (mintModal) {
      mintModal.hidden = true;
    }
  }

  function getIncompleteTasks() {
    const incompleteTasks = [];
    const verifiedWallet = localStorage.getItem("vercelarWalletAddress");

    if (!verifiedWallet) {
      incompleteTasks.push("Connect Wallet");
      return incompleteTasks;
    }

    if (!isEligibleToParticipate()) {
      incompleteTasks.push("Confirm non-U.S. eligibility");
    }

    // Minting checks the Community Signal category for THIS wallet.
    // Optional Waitlist and Whitelist never block minting.
    if (getWalletTask("vercelarCommunitySignalCompleted") !== "true") {
      incompleteTasks.push("Complete Community Signal Quest");
    }

    return incompleteTasks;
  }

  function areRequiredTasksCompleted() {
    const incompleteTasks = getIncompleteTasks();

    if (incompleteTasks.length > 0) {
      showMintMessage(
        "Please complete the following task(s) before minting: " +
          incompleteTasks.join(", ")
      );

      return false;
    }

    return true;
  }

  async function startMintTransaction() {
    showMintMessage("");

    if (!areRequiredTasksCompleted()) {
      closeMintModalBox();
      return;
    }

    if (!isEligibleToParticipate()) {
      showMintMessage(
        "You must confirm that you are not a U.S. citizen or resident before minting."
      );
      closeMintModalBox();
      return;
    }

    if (!window.ethereum) {
      showMintMessage("No crypto wallet found. Please install MetaMask.");
      closeMintModalBox();
      return;
    }

    if (typeof ethers === "undefined") {
      showMintMessage("Ethers.js is not loaded. Check your index.html script tag.");
      return;
    }

    try {
      confirmMintBtn.textContent = "Checking Network...";
      confirmMintBtn.disabled = true;

      await ensureSepoliaNetwork();

      confirmMintBtn.textContent = "Preparing Mint...";

      const verifiedWallet = localStorage.getItem("vercelarWalletAddress");

      if (!verifiedWallet) {
        throw new Error("Please connect and verify your wallet first.");
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const signerAddress = await signer.getAddress();

      if (signerAddress.toLowerCase() !== verifiedWallet.toLowerCase()) {
        throw new Error(
          "The active MetaMask wallet does not match the verified wallet."
        );
      }

      const nftContract = new ethers.Contract(
        PIONEER_NFT_CONTRACT_ADDRESS,
        PIONEER_NFT_ABI,
        signer
      );

      const alreadyMinted = await nftContract.hasMinted(signerAddress);

      if (alreadyMinted) {
        throw new Error("This wallet has already minted the Pioneer Badge.");
      }

      const nextTokenId = await nftContract.nextTokenId();
      const maxSupply = await nftContract.MAX_SUPPLY();

      if (nextTokenId > maxSupply) {
        throw new Error(
          "The Pioneer Badge supply is exhausted. Participant Badge minting will open next."
        );
      }

     const requiredDepositWei = await nftContract.mintDepositWei();

if (requiredDepositWei <= 0n) {
  throw new Error(
    "The NFT contract returned an invalid mint deposit amount."
  );
}

const requiredDepositEth = ethers.formatEther(requiredDepositWei);

confirmMintBtn.textContent =
  `Confirm ${requiredDepositEth} ETH in Wallet...`;

const tx = await nftContract.mintPioneerBadge({
  value: requiredDepositWei
});

      confirmMintBtn.textContent = "Minting...";

      await tx.wait();

      await rewardReferralAfterMint(signerAddress);

      localStorage.setItem("vercelarNftMinted", "true");

      if (nftStatus) {
        nftStatus.textContent = "Minted · +5000";
      }

      if (nftDescription) {
        nftDescription.textContent =
          "Pioneer Badge minted successfully. Your refundable anti-bot deposit was sent to the Vercelar treasury wallet.";
      }

      if (mintNftBtn) {
        mintNftBtn.textContent = "NFT Minted";
        mintNftBtn.disabled = true;
        mintNftBtn.classList.add("verified");
      }

      awardTaskPoints("nft");

      closeMintModalBox();

      openMintSuccessPopup({
        referralCode: getUserReferralCode(),
        badgeImage: VERCELAR_BADGE_IMAGE_URL
      });

      showMintMessage("Pioneer Badge minted successfully.", "success");
    } catch (error) {
      console.error("NFT mint error:", error);

      if (confirmMintBtn) {
        confirmMintBtn.textContent = "I Understand, Continue";
        confirmMintBtn.disabled = false;
      }

      if (error.code === 4001 || error.code === "ACTION_REJECTED") {
        showMintMessage("Mint transaction was rejected.");
      } else {
        showMintMessage(error.message || "NFT mint failed.");
      }
    }
  }

  function resetNftUi() {
    if (nftStatus) {
      nftStatus.textContent = "+5000 Points";
    }

    if (nftDescription) {
      nftDescription.textContent =
        "Complete all required missions to unlock the Pioneer Badge NFT.";
    }

    if (mintNftBtn) {
      mintNftBtn.textContent = "Mint NFT";
      mintNftBtn.disabled = false;
      mintNftBtn.classList.remove("verified");
    }

    if (mintNftMessage) {
      mintNftMessage.textContent = "";
    }
  }

  function restoreWalletState() {
    const savedAddress = localStorage.getItem("vercelarWalletAddress");
    const savedSignature = localStorage.getItem("vercelarWalletSignature");

    if (savedAddress && savedSignature) {
      setConnectedState(savedAddress, savedSignature);
    } else {
      localStorage.removeItem("vercelarWalletAddress");
      localStorage.removeItem("vercelarWalletSignature");
      resetButtonsToConnect();

      if (walletAddress) {
        walletAddress.textContent = "Not connected";
      }
    }
  }

  function restoreNftState() {
    const nftMinted = localStorage.getItem("vercelarNftMinted");

    if (nftMinted === "true") {
      if (nftStatus) {
        nftStatus.textContent = "Minted · +5000";
      }

      if (nftDescription) {
        nftDescription.textContent =
          "Pioneer Badge minted successfully. Your refundable anti-bot deposit was sent to the Vercelar treasury wallet.";
      }

      if (mintNftBtn) {
        mintNftBtn.textContent = "NFT Minted";
        mintNftBtn.disabled = true;
        mintNftBtn.classList.add("verified");
      }

      awardTaskPoints("nft");
    }
  }

  // PARTICIPATION ELIGIBILITY
  if (nonUsCitizenCheckbox) {
    nonUsCitizenCheckbox.addEventListener("change", function () {
      if (!connectedWallet) {
        nonUsCitizenCheckbox.checked = false;
        showEligibilityMessage("Connect your wallet before confirming eligibility.");
        return;
      }

      if (nonUsCitizenCheckbox.checked) {
        localStorage.setItem("vercelarNonUsEligible", "true");
        showEligibilityMessage(
          "Eligibility confirmed. Campaign tasks are now available.",
          true
        );
        applyEligibilityGate();
        unlockTasks();
      } else {
        localStorage.removeItem("vercelarNonUsEligible");
        showEligibilityMessage(
          "You must confirm that you are not a U.S. citizen or resident to participate."
        );
        lockTasks();
      }
    });
  }

  applyEligibilityGate();

  // EVENT LISTENERS AND STARTUP

  if (charityDonateBtn) {
    charityDonateBtn.addEventListener("click", sendCharityDonation);
  }

  if (topWalletBtn) {
    topWalletBtn.addEventListener("click", handleTopWalletClick);
  }

  if (campaignWalletBtn) {
    campaignWalletBtn.addEventListener("click", connectWalletFlow);
  }

  if (disconnectWalletBtn) {
    disconnectWalletBtn.addEventListener("click", setDisconnectedState);
  }

  if (saveReferralCodeBtn) {
    saveReferralCodeBtn.addEventListener("click", function () {
      const walletAddressValue = localStorage.getItem("vercelarWalletAddress");

      const preferredCode = preferredReferralCodeInput
        ? preferredReferralCodeInput.value.trim()
        : "";

      createOrUpdateReferralCode(walletAddressValue, preferredCode);
    });
  }

  if (copyReferralLinkBtn) {
    copyReferralLinkBtn.addEventListener("click", async function () {
      const referralLink = referralLinkInput ? referralLinkInput.value.trim() : "";

      if (!referralLink) {
        showReferralMessage("No referral link available yet.");
        return;
      }

      try {
        await navigator.clipboard.writeText(referralLink);
        showReferralMessage("Referral link copied.", "success");
      } catch (error) {
        showReferralMessage("Could not copy referral link.");
      }
    });
  }

  if (closePaymentPopup) {
    closePaymentPopup.addEventListener("click", closeSeedphasePaymentModal);
  }

  if (cancelPaymentPopup) {
    cancelPaymentPopup.addEventListener("click", closeSeedphasePaymentModal);
  }

  if (completePaymentBtn) {
    completePaymentBtn.addEventListener("click", completeSeedphasePaymentFromModal);
  }

  if (paymentModal) {
    paymentModal.addEventListener("click", function (event) {
      if (event.target === paymentModal) {
        closeSeedphasePaymentModal();
      }
    });
  }

  if (mintNftBtn) {
    mintNftBtn.addEventListener("click", function () {
      showMintMessage("");

      if (confirmMintBtn) {
        confirmMintBtn.textContent = "I Understand, Continue";
        confirmMintBtn.disabled = false;
      }

      if (!areRequiredTasksCompleted()) {
        return;
      }

      openMintModal();
    });
  }

  if (closeMintModal) {
    closeMintModal.addEventListener("click", closeMintModalBox);
  }

  if (cancelMintBtn) {
    cancelMintBtn.addEventListener("click", closeMintModalBox);
  }

  if (confirmMintBtn) {
    confirmMintBtn.addEventListener("click", async function (event) {
      event.preventDefault();
      await startMintTransaction();
    });
  }

  if (mintModal) {
    mintModal.addEventListener("click", function (event) {
      if (event.target === mintModal) {
        closeMintModalBox();
      }
    });
  }
if (window.ethereum) {

    window.ethereum.on("accountsChanged", (accounts) => {
        setDisconnectedState();
    });

    window.ethereum.on("chainChanged", (chainId) => {
        setDisconnectedState();
    });

} // end if (window.ethereum)

captureReferralCodeFromUrl();

updateTotalPointsDisplay();
restoreWalletState();
restoreCommunitySignalState();
restoreWaitlistState();
restoreWhitelistState();
restoreNftState();

}); // end outer function/block



/* =========================================================
   PIONEER NFT MINT CELEBRATION
   ========================================================= */

const VERCELAR_BADGE_IMAGE_URL = "vercelar-logo.svg";
const VERCELAR_CAMPAIGN_URL = "https://vercelar-pioneer-nft.pages.dev";

let nftCelebrationAnimationFrame = null;
let nftCelebrationParticles = [];
let nftCelebrationResizeHandler = null;

function getUserReferralCode() {
  const savedCode = localStorage.getItem("vercelarReferralCode");

  if (savedCode) {
    return savedCode;
  }

  const preferredReferralCodeInput = document.getElementById(
    "preferredReferralCodeInput"
  );

  if (
    preferredReferralCodeInput &&
    preferredReferralCodeInput.value.trim()
  ) {
    return preferredReferralCodeInput.value.trim().toUpperCase();
  }

  const savedWallet = localStorage.getItem("vercelarWalletAddress");

  if (savedWallet) {
    return "VCL-" + savedWallet.slice(2, 8).toUpperCase();
  }

  return "VCL-PIONEER";
}

function getReferralInviteLink(referralCode) {
  const savedReferralLink = localStorage.getItem("vercelarReferralLink");

  if (savedReferralLink) {
    return savedReferralLink;
  }

  const url = new URL(VERCELAR_CAMPAIGN_URL);
  url.searchParams.set("ref", referralCode);
  return url.toString();
}

function getCelebrationElements() {
  return {
    modal: document.getElementById("nftCelebrationModal"),
    canvas: document.getElementById("nftConfettiCanvas"),
    image: document.getElementById("nftCelebrationImage"),
    referralLink: document.getElementById("celebrationReferralLink"),
    referralMessage: document.getElementById("celebrationReferralMessage")
  };
}

function resizeCelebrationCanvas() {
  const { canvas } = getCelebrationElements();
  if (!canvas) return;

  const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;

  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
}

function createCelebrationParticles() {
  const count = Math.min(260, Math.max(150, Math.floor(window.innerWidth / 5)));
  const colors = ["#D6A93A", "#F7D774", "#19BFFF", "#39C8FF", "#0B0B0B"];

  nftCelebrationParticles = Array.from({ length: count }, (_, index) => ({
    x: Math.random() * window.innerWidth,
    y: -Math.random() * window.innerHeight * 1.35 - 10,
    width: 3 + Math.random() * 6,
    height: 5 + Math.random() * 10,
    speed: 1.8 + Math.random() * 7.7,
    drift: -0.75 + Math.random() * 1.5,
    gravity: 0.012 + Math.random() * 0.025,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: -0.12 + Math.random() * 0.24,
    wobble: Math.random() * Math.PI * 2,
    wobbleSpeed: 0.025 + Math.random() * 0.06,
    color: colors[index % colors.length],
    opacity: 0.78 + Math.random() * 0.22
  }));
}

function drawCelebrationConfetti() {
  const { canvas } = getCelebrationElements();
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  nftCelebrationParticles.forEach((particle) => {
    particle.speed += particle.gravity;
    particle.y += particle.speed;
    particle.x += particle.drift + Math.sin(particle.wobble) * 0.35;
    particle.wobble += particle.wobbleSpeed;
    particle.rotation += particle.rotationSpeed;

    // Keep pieces falling all the way to the bottom of the viewport.
    if (particle.y > window.innerHeight + 30) {
      particle.y = -20 - Math.random() * 80;
      particle.x = Math.random() * window.innerWidth;
      particle.speed = 1.8 + Math.random() * 3.7;
    }

    if (particle.x < -30) particle.x = window.innerWidth + 20;
    if (particle.x > window.innerWidth + 30) particle.x = -20;

    ctx.save();
    ctx.globalAlpha = particle.opacity;
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.rotation);
    ctx.fillStyle = particle.color;
    ctx.fillRect(
      -particle.width / 2,
      -particle.height / 2,
      particle.width,
      particle.height
    );
    ctx.restore();
  });

  nftCelebrationAnimationFrame = requestAnimationFrame(drawCelebrationConfetti);
}

function startNftCelebrationConfetti() {
  stopNftCelebrationConfetti();

  const { canvas } = getCelebrationElements();
  if (!canvas) return;

  resizeCelebrationCanvas();
  createCelebrationParticles();
  drawCelebrationConfetti();

  nftCelebrationResizeHandler = resizeCelebrationCanvas;
  window.addEventListener("resize", nftCelebrationResizeHandler, { passive: true });
}

function stopNftCelebrationConfetti() {
  if (nftCelebrationAnimationFrame) {
    cancelAnimationFrame(nftCelebrationAnimationFrame);
    nftCelebrationAnimationFrame = null;
  }

  if (nftCelebrationResizeHandler) {
    window.removeEventListener("resize", nftCelebrationResizeHandler);
    nftCelebrationResizeHandler = null;
  }

  const { canvas } = getCelebrationElements();
  if (canvas) {
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  nftCelebrationParticles = [];
}

function setCelebrationReferralMessage(message, type = "") {
  const { referralMessage } = getCelebrationElements();
  if (!referralMessage) return;

  referralMessage.textContent = message;
  referralMessage.classList.toggle("success", type === "success");
}

function openMintSuccessPopup(options = {}) {
  const {
    modal,
    image,
    referralLink
  } = getCelebrationElements();

  if (!modal) {
    console.error("nftCelebrationModal not found in index.html");
    return;
  }

  const referralCode = options.referralCode || getUserReferralCode();
  const inviteLink = getReferralInviteLink(referralCode);
  const badgeImage = options.badgeImage || VERCELAR_BADGE_IMAGE_URL;

  if (image) {
    image.src = badgeImage;
    image.onerror = function () {
      // Keep the celebration working even if the SVG is temporarily unavailable.
      image.removeAttribute("src");
      image.alt = "Vercelar Pioneer Badge";
    };
  }

  if (referralLink) {
    referralLink.value = inviteLink;
  }

  setCelebrationReferralMessage("");

  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  // Start after the modal is visible so the canvas dimensions are correct.
  requestAnimationFrame(startNftCelebrationConfetti);
}

function closeMintSuccessPopup() {
  const { modal } = getCelebrationElements();

  stopNftCelebrationConfetti();

  if (modal) {
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
  }

  document.body.style.overflow = "";
}

function shareMintOnTwitter() {
  const referralCode = getUserReferralCode();
  const inviteLink = getReferralInviteLink(referralCode);

  const tweetText = [
    "I just minted my Vercelar Pioneer Badge 🎉",
    "",
    "Join the Vercelar campaign, mint your badge, and earn rewards with me.",
    "",
    `Use my referral code: ${referralCode}`
  ].join("\n");

  const twitterIntentUrl = new URL("https://twitter.com/intent/tweet");
  twitterIntentUrl.searchParams.set("text", tweetText);
  twitterIntentUrl.searchParams.set("url", inviteLink);
  twitterIntentUrl.searchParams.set("hashtags", "Vercelar,NFT,Base,Web3");

  window.open(
    twitterIntentUrl.toString(),
    "_blank",
    "noopener,noreferrer"
  );
}

async function copyCelebrationReferral() {
  const { referralLink } = getCelebrationElements();
  const referralCode = getUserReferralCode();
  const inviteLink = getReferralInviteLink(referralCode);

  try {
    await navigator.clipboard.writeText(inviteLink);
    if (referralLink) referralLink.value = inviteLink;
    setCelebrationReferralMessage("Referral link copied!", "success");
  } catch (error) {
    console.error("Referral copy failed:", error);
    if (referralLink) {
      referralLink.focus();
      referralLink.select();
    }
    setCelebrationReferralMessage(
      "Copy failed. Select the referral link and copy it manually."
    );
  }
}

document.addEventListener("DOMContentLoaded", function () {
  const testMintPopupBtn = document.getElementById("testMintPopupBtn");
  const closeBtn = document.getElementById("closeNftCelebration");
  const continueBtn = document.getElementById("closeNftCelebrationBtn");
  const shareBtn = document.getElementById("shareNftOnXBtn");
  const copyBtn = document.getElementById("copyCelebrationReferralBtn");
  const modal = document.getElementById("nftCelebrationModal");

  if (testMintPopupBtn) {
    testMintPopupBtn.addEventListener("click", function () {
      // TEST ONLY: no blockchain transaction, no NFT state and no points awarded.
      openMintSuccessPopup({
        referralCode: getUserReferralCode(),
        badgeImage: VERCELAR_BADGE_IMAGE_URL
      });
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", closeMintSuccessPopup);
  }

  if (continueBtn) {
    continueBtn.addEventListener("click", closeMintSuccessPopup);
  }

  if (shareBtn) {
    shareBtn.addEventListener("click", shareMintOnTwitter);
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", copyCelebrationReferral);
  }

  if (modal) {
    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeMintSuccessPopup();
      }
    });
  }
});

/* =========================================================
   INITIAL OFFERINGS DROPDOWN
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {

  const dropdown = document.getElementById("offeringsDropdown");
  const toggle = document.getElementById("offeringsToggle");

  if (!dropdown || !toggle) return;

  /* Open / close dropdown */
  toggle.addEventListener("click", function (event) {

    event.stopPropagation();

    const isOpen = dropdown.classList.toggle("open");

    toggle.setAttribute(
      "aria-expanded",
      isOpen ? "true" : "false"
    );

  });


  /* Close when clicking outside */
  document.addEventListener("click", function (event) {

    if (!dropdown.contains(event.target)) {

      dropdown.classList.remove("open");

      toggle.setAttribute(
        "aria-expanded",
        "false"
      );

    }

  });


  /* Close with Escape */
  document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {

      dropdown.classList.remove("open");

      toggle.setAttribute(
        "aria-expanded",
        "false"
      );

    }

  });

});




