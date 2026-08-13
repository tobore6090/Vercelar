console.log("Vercelar app.js loaded - wallet-scoped community version");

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

  const totalPointsEl = document.getElementById("totalPoints");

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
    wallet: 500,
    communitySignal: 2500,
    waitlist: 500,
    whitelist: 5000,
    nft: 5000,
    referral: 200
  };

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
    const buttons = [
      verifyFollowXBtn,
      verifyLikeXBtn,
      verifyRepostXBtn,
      verifyCreatePostBtn,
      verifyDiscordBtn
    ];

    buttons.forEach(function (button) {
      if (button) {
        button.textContent = "Verify";
        button.disabled = false;
        button.classList.remove("verified");
      }
    });

    if (communitySignalStatus) {
      communitySignalStatus.textContent = "+2500 Points";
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

    return total;
  }

  function updateTotalPointsDisplay() {
    const total = calculateTotalPoints();

    if (connectedWallet) {
      localStorage.setItem("vercelarTotalPoints", total.toString());
    }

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
    referralMessage.style.color =
      type === "success" ? "#31ff91" : "#ff6b6b";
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

    localStorage.setItem(
      "vercelarReferralBonusPoints",
      String(referralPoints)
    );

    if (referralStats) {
      referralStats.textContent =
        "Referrals: " +
        successfulReferrals +
        " | Bonus Points: " +
        referralPoints;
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
      referralCode =
        "VCL-" + walletAddressValue.slice(2, 8).toUpperCase();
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
      referralPoints: Number(
        localStorage.getItem("vercelarReferralBonusPoints") || "0"
      )
    };
  }

  function createLocalReferralForWallet(
    walletAddressValue,
    preferredCode = ""
  ) {
    const localReferralData = buildLocalReferralData(
      walletAddressValue,
      preferredCode
    );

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
          data && data.error
            ? data.error
            : "Could not load referral info."
        );
      }

      if (data.exists) {
        updateReferralUi(data);
      }
    } catch (error) {
      console.warn(
        "Referral API unavailable. Local referral link is being used.",
        error
      );

      showReferralMessage(
        "Referral link generated.",
        "success"
      );
    }
  }

  async function createOrUpdateReferralCode(
    walletAddressValue,
    preferredCode = ""
  ) {
    if (!walletAddressValue) {
      showReferralMessage(
        "Please connect your wallet first."
      );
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
          data && data.error
            ? data.error
            : "Could not create referral code."
        );
      }

      updateReferralUi(data);
      showReferralMessage(
        "Referral code ready.",
        "success"
      );

      if (saveReferralCodeBtn) {
        saveReferralCodeBtn.textContent = "Save Code";
        saveReferralCodeBtn.disabled = false;
        saveReferralCodeBtn.classList.add("verified");
      }
    } catch (error) {
      console.warn(
        "Referral API unavailable. Saving referral locally:",
        error
      );

      const fallbackData =
        createLocalReferralForWallet(
          walletAddressValue,
          preferredCode
        );

      updateReferralUi(fallbackData);

      showReferralMessage(
        "Referral link generated.",
        "success"
      );

      if (saveReferralCodeBtn) {
        saveReferralCodeBtn.textContent = "Save Code";
        saveReferralCodeBtn.disabled = false;
        saveReferralCodeBtn.classList.add("verified");
      }
    }
  }

  async function rewardReferralAfterMint(inviteeWallet) {
    const referralCodeUsed = localStorage.getItem(
      "vercelarReferralCodeUsed"
    );

    if (!referralCodeUsed || !inviteeWallet) {
      return;
    }

    try {
      const response = await fetch(
        "/api/referral/reward-after-mint",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            inviteeWallet,
            referralCodeUsed
          })
        }
      );

      const data = await parseJsonResponse(
        response,
        "Referral reward server did not return valid JSON."
      );

      if (!response.ok || !data || !data.success) {
        console.warn(
          "Referral reward not applied:",
          data && data.error
            ? data.error
            : "Unknown referral reward error."
        );
        return;
      }

      localStorage.removeItem(
        "vercelarReferralCodeUsed"
      );

      console.log(
        "Referral reward recorded:",
        data
      );
    } catch (error) {
      console.error(
        "Referral reward after mint error:",
        error
      );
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
      topWalletBtn.classList.remove(
        "disconnect-active"
      );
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

  function unlockTasks() {
    const lockedCards =
      document.querySelectorAll(".step-card.locked");

    lockedCards.forEach(function (card) {
      card.classList.remove("locked");
      card.classList.add("active");
    });
  }

  function lockTasks() {
    const allCards =
      document.querySelectorAll(".step-card");

    allCards.forEach(function (card) {
      if (
        card.id !== "walletStep" &&
        !card.classList.contains("referral-card")
      ) {
        card.classList.add("locked");
        card.classList.remove("active");
      }
    });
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
      walletPoints.textContent = "Verified · +500";
    }

    if (topWalletBtn) {
      topWalletBtn.textContent = "Disconnect Wallet";
      topWalletBtn.disabled = false;
      topWalletBtn.classList.add(
        "disconnect-active"
      );
    }

    if (campaignWalletBtn) {
      campaignWalletBtn.textContent =
        "Wallet Connected";
      campaignWalletBtn.disabled = true;
    }

    if (disconnectWalletBtn) {
      disconnectWalletBtn.hidden = true;
    }

    localStorage.setItem(
      "vercelarWalletAddress",
      address
    );

    localStorage.setItem(
      "vercelarWalletSignature",
      signature
    );

    awardTaskPoints("wallet");
    unlockTasks();

    createLocalReferralForWallet(address);
    loadReferralForWallet(address);

    resetCommunitySignalUI();
    restoreCommunitySignalState();

    updateTotalPointsDisplay();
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
      walletPoints.textContent = "+500 Points";
    }

    resetButtonsToConnect();

    if (disconnectWalletBtn) {
      disconnectWalletBtn.hidden = true;
    }

    localStorage.removeItem(
      "vercelarWalletAddress"
    );

    localStorage.removeItem(
      "vercelarWalletSignature"
    );

    localStorage.removeItem(
      "vercelarNftMinted"
    );

    localStorage.removeItem(
      "vercelarReferralBonusPoints"
    );

    removeTaskPoints("wallet");
    removeTaskPoints("nft");
    removeTaskPoints("communitySignal");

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
      showWalletError(
        "No crypto wallet found. Please install MetaMask or use a Web3 browser."
      );
      return;
    }

    try {
      isWalletConnecting = true;

      setButtonsLoading("Connecting...");

      const accounts =
        await window.ethereum.request({
          method: "eth_requestAccounts"
        });

      if (!accounts || accounts.length === 0) {
        throw new Error(
          "No wallet account selected."
        );
      }

      const address = accounts[0];
      const message = createLoginMessage(address);

      setButtonsLoading("Sign Message...");

      const signature =
        await window.ethereum.request({
          method: "personal_sign",
          params: [message, address]
        });

      if (!signature) {
        throw new Error(
          "Wallet signature was not completed."
        );
      }

      setConnectedState(
        address,
        signature
      );
    } catch (error) {
      console.error(
        "Wallet connection/signature error:",
        error
      );

      localStorage.removeItem(
        "vercelarWalletAddress"
      );

      localStorage.removeItem(
        "vercelarWalletSignature"
      );

      removeTaskPoints("wallet");
      resetButtonsToConnect();

      if (error.code === 4001) {
        showWalletError(
          "Wallet connection or signature was rejected."
        );
      } else if (error.code === -32002) {
        showWalletError(
          "A wallet request is already open. Please check MetaMask."
        );
      } else {
        showWalletError(
          error.message ||
          "Something went wrong while connecting wallet."
        );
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

  function setWalletTask(
    taskName,
    value = "true"
  ) {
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

  function showCommunitySignalMessage(
    message,
    type = "error"
  ) {
    if (!communitySignalMessage) {
      return;
    }

    communitySignalMessage.textContent =
      message;

    communitySignalMessage.style.color =
      type === "success"
        ? "#31ff91"
        : "#ff6b6b";
  }

  function markTaskButtonVerified(
    button,
    text = "Verified"
  ) {
    if (!button) {
      return;
    }

    button.textContent = text;
    button.disabled = true;
    button.classList.add("verified");
  }

  function isCommunitySignalComplete() {
    if (!connectedWallet) {
      return false;
    }

    return (
      getWalletTask("vercelarFollowX") ===
        "true" &&
      getWalletTask("vercelarLikeX") ===
        "true" &&
      getWalletTask("vercelarRepostX") ===
        "true" &&
      getWalletTask("vercelarCreateXPost") ===
        "true" &&
      getWalletTask("vercelarDiscordJoined") ===
        "true"
    );
  }

  function completeCommunitySignalIfReady() {
    if (!connectedWallet) {
      return;
    }

    if (!isCommunitySignalComplete()) {
      return;
    }

    setWalletTask(
      "vercelarCommunitySignalCompleted",
      "true"
    );

    if (communitySignalStatus) {
      communitySignalStatus.textContent =
        "Verified · +2500";
    }

    awardTaskPoints(
      "communitySignal"
    );

    showCommunitySignalMessage(
      "Community Signal Quest completed. +2500 points earned.",
      "success"
    );
  }

  function restoreCommunitySignalState() {
    if (!connectedWallet) {
      resetCommunitySignalUI();
      return;
    }

    if (
      getWalletTask(
        "vercelarFollowX"
      ) === "true"
    ) {
      markTaskButtonVerified(
        verifyFollowXBtn,
        "Verified"
      );
    }

    if (
      getWalletTask(
        "vercelarLikeX"
      ) === "true"
    ) {
      markTaskButtonVerified(
        verifyLikeXBtn,
        "Verified"
      );
    }

    if (
      getWalletTask(
        "vercelarRepostX"
      ) === "true"
    ) {
      markTaskButtonVerified(
        verifyRepostXBtn,
        "Verified"
      );
    }

    if (
      getWalletTask(
        "vercelarCreateXPost"
      ) === "true"
    ) {
      markTaskButtonVerified(
        verifyCreatePostBtn,
        "Submitted"
      );

      const savedPostLink =
        localStorage.getItem(
          `vercelarXPostLink_${connectedWallet.toLowerCase()}`
        );

      if (
        xPostLinkInput &&
        savedPostLink
      ) {
        xPostLinkInput.value =
          savedPostLink;
      }
    }

    if (
      getWalletTask(
        "vercelarDiscordJoined"
      ) === "true"
    ) {
      markTaskButtonVerified(
        verifyDiscordBtn,
        "Verified"
      );

      const savedDiscordId =
        localStorage.getItem(
          `vercelarDiscordId_${connectedWallet.toLowerCase()}`
        );

      if (
        discordIdInput &&
        savedDiscordId
      ) {
        discordIdInput.value =
          savedDiscordId;
      }
    }

    if (
      getWalletTask(
        "vercelarCommunitySignalCompleted"
      ) === "true"
    ) {
      if (communitySignalStatus) {
        communitySignalStatus.textContent =
          "Verified · +2500";
      }

      awardTaskPoints(
        "communitySignal"
      );
    } else {
      if (communitySignalStatus) {
        communitySignalStatus.textContent =
          "+2500 Points";
      }
    }
  }

  if (verifyFollowXBtn) {
    verifyFollowXBtn.addEventListener(
      "click",
      function () {
        if (!connectedWallet) {
          showCommunitySignalMessage(
            "Please connect your wallet first."
          );
          return;
        }

        setWalletTask(
          "vercelarFollowX"
        );

        markTaskButtonVerified(
          verifyFollowXBtn,
          "Verified"
        );

        showCommunitySignalMessage(
          "X follow task verified for this wallet.",
          "success"
        );

        completeCommunitySignalIfReady();
      }
    );
  }

  if (verifyLikeXBtn) {
    verifyLikeXBtn.addEventListener(
      "click",
      function () {
        if (!connectedWallet) {
          showCommunitySignalMessage(
            "Please connect your wallet first."
          );
          return;
        }

        setWalletTask(
          "vercelarLikeX"
        );

        markTaskButtonVerified(
          verifyLikeXBtn,
          "Verified"
        );

        showCommunitySignalMessage(
          "X like task verified for this wallet.",
          "success"
        );

        completeCommunitySignalIfReady();
      }
    );
  }

  if (verifyRepostXBtn) {
    verifyRepostXBtn.addEventListener(
      "click",
      function () {
        if (!connectedWallet) {
          showCommunitySignalMessage(
            "Please connect your wallet first."
          );
          return;
        }

        setWalletTask(
          "vercelarRepostX"
        );

        markTaskButtonVerified(
          verifyRepostXBtn,
          "Verified"
        );

        showCommunitySignalMessage(
          "X repost task verified for this wallet.",
          "success"
        );

        completeCommunitySignalIfReady();
      }
    );
  }

  if (verifyCreatePostBtn) {
    verifyCreatePostBtn.addEventListener(
      "click",
      function () {
        if (!connectedWallet) {
          showCommunitySignalMessage(
            "Please connect your wallet first."
          );
          return;
        }

        const postLink =
          xPostLinkInput
            ? xPostLinkInput.value.trim()
            : "";

        if (!postLink) {
          showCommunitySignalMessage(
            "Please paste the link to your X post."
          );
          return;
        }

        if (!/^https?:\/\//i.test(postLink)) {
          showCommunitySignalMessage(
            "Please enter a valid X post link."
          );
          return;
        }

        setWalletTask(
          "vercelarCreateXPost"
        );

        localStorage.setItem(
          `vercelarXPostLink_${connectedWallet.toLowerCase()}`,
          postLink
        );

        markTaskButtonVerified(
          verifyCreatePostBtn,
          "Submitted"
        );

        showCommunitySignalMessage(
          "X post submitted successfully for this wallet.",
          "success"
        );

        completeCommunitySignalIfReady();
      }
    );
  }

  if (verifyDiscordBtn) {
    verifyDiscordBtn.addEventListener(
      "click",
      function () {
        if (!connectedWallet) {
          showCommunitySignalMessage(
            "Please connect your wallet first."
          );
          return;
        }

        const discordId =
          discordIdInput
            ? discordIdInput.value.trim()
            : "";

        if (!discordId) {
          showCommunitySignalMessage(
            "Please enter your Discord username."
          );
          return;
        }

        setWalletTask(
          "vercelarDiscordJoined"
        );

        localStorage.setItem(
          `vercelarDiscordId_${connectedWallet.toLowerCase()}`,
          discordId
        );

        markTaskButtonVerified(
          verifyDiscordBtn,
          "Verified"
        );

        showCommunitySignalMessage(
          "Discord task verified for this wallet.",
          "success"
        );

        completeCommunitySignalIfReady();
      }
    );
  }

  // WAITLIST AND WHITELIST LOGIC

  function showWaitlistMessage(
    message,
    type = "error"
  ) {
    if (!waitlistMessage) {
      return;
    }

    waitlistMessage.textContent =
      message;

    waitlistMessage.style.color =
      type === "success"
        ? "#31ff91"
        : "#ff6b6b";
  }

  function showWhitelistMessage(
    message,
    type = "error"
  ) {
    if (!whitelistMessage) {
      return;
    }

    whitelistMessage.textContent =
      message;

    whitelistMessage.style.color =
      type === "success"
        ? "#31ff91"
        : "#ff6b6b";
  }

  function showPaymentMessage(
    message,
    type = "error"
  ) {
    if (!paymentModalMessage) {
      return;
    }

    paymentModalMessage.textContent =
      message;

    paymentModalMessage.style.color =
      type === "success"
        ? "#31ff91"
        : "#ff6b6b";
  }

  function openSeedphasePaymentModal(
    amount,
    walletAddressValue
  ) {
    if (!paymentModal) {
      console.error(
        "paymentModal not found in index.html"
      );
      return;
    }

    if (paymentAmountText) {
      paymentAmountText.textContent =
        amount + " ETH";
    }

    if (contributionAmountInput) {
      contributionAmountInput.value =
        amount;
    }

    if (paymentWalletInput) {
      paymentWalletInput.value =
        walletAddressValue || "";
    }

    if (paymentNoticeText) {
      paymentNoticeText.textContent =
        "You are about to make a Seedphase payment of " +
        amount +
        " ETH. Please confirm before continuing.";
    }

    if (completePaymentBtn) {
      completePaymentBtn.textContent =
        "Complete Payment";

      completePaymentBtn.disabled =
        false;

      completePaymentBtn.classList.remove(
        "verified"
      );
    }

    showPaymentMessage(
      "",
      "success"
    );

    paymentModal.hidden = false;
    document.body.style.overflow =
      "hidden";
  }

  function closeSeedphasePaymentModal() {
    if (paymentModal) {
      paymentModal.hidden = true;
    }

    document.body.style.overflow =
      "";
  }

  function completeSeedphasePaymentFromModal() {
    const amount =
      contributionAmountInput
        ? contributionAmountInput.value.trim()
        : "";

    const walletAddressValue =
      paymentWalletInput
        ? paymentWalletInput.value.trim()
        : "";

    if (
      !amount ||
      Number(amount) <= 0
    ) {
      showPaymentMessage(
        "Payment amount is missing or invalid."
      );
      return;
    }

    showPaymentMessage(
      "Payment confirmation opened. Complete the next payment step to finish your Seedphase request.",
      "success"
    );

    const paymentUrl =
      "payment.html?amount=" +
      encodeURIComponent(amount) +
      "&wallet=" +
      encodeURIComponent(
        walletAddressValue || ""
      );

    window.open(
      paymentUrl,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function restoreWaitlistState() {
    const waitlistJoined =
      localStorage.getItem(
        "vercelarWaitlistJoined"
      );

    const savedEmail =
      localStorage.getItem(
        "vercelarWaitlistEmail"
      );

    if (waitlistJoined === "true") {
      if (waitlistOptInCheckbox) {
        waitlistOptInCheckbox.checked =
          true;
      }

      if (
        waitlistEmail &&
        savedEmail
      ) {
        waitlistEmail.value =
          savedEmail;
      }

      if (submitWaitlistBtn) {
        submitWaitlistBtn.textContent =
          "Joined";

        submitWaitlistBtn.disabled =
          true;

        submitWaitlistBtn.classList.add(
          "verified"
        );
      }

      if (waitlistStatus) {
        waitlistStatus.textContent =
          "Joined · +500";
      }

      awardTaskPoints(
        "waitlist"
      );
    }
  }

  function restoreWhitelistState() {
    const whitelistOptedIn =
      localStorage.getItem(
        "vercelarWhitelistOptedIn"
      );

    const savedAmount =
      localStorage.getItem(
        "vercelarWhitelistAmount"
      );

    const paymentClaimed =
      localStorage.getItem(
        "vercelarWhitelistPaymentClaimed"
      );

    const paymentVerified =
      localStorage.getItem(
        "vercelarWhitelistPaymentVerified"
      );

    if (
      whitelistOptedIn === "true"
    ) {
      if (whitelistOptInCheckbox) {
        whitelistOptInCheckbox.checked =
          true;
      }

      if (
        whitelistAmount &&
        savedAmount
      ) {
        whitelistAmount.value =
          savedAmount;
      }

      if (whitelistPaymentPanel) {
        whitelistPaymentPanel.hidden =
          false;
      }

      if (whitelistStatus) {
        whitelistStatus.textContent =
          "Payment Required";
      }

      if (whitelistRewardStatus) {
        whitelistRewardStatus.textContent =
          "Payment Required · +5000 Points";
      }
    }

    if (paymentClaimed === "true") {
      if (whitelistStatus) {
        whitelistStatus.textContent =
          "Payment Pending";
      }
    }

    if (
      paymentVerified === "true"
    ) {
      if (whitelistStatus) {
        whitelistStatus.textContent =
          "Verified";
      }

      if (whitelistRewardStatus) {
        whitelistRewardStatus.textContent =
          "Verified · +5000";
      }

      if (submitWhitelistInterestBtn) {
        submitWhitelistInterestBtn.textContent =
          "Whitelist Submitted";

        submitWhitelistInterestBtn.disabled =
          true;

        submitWhitelistInterestBtn.classList.add(
          "verified"
        );
      }

      if (notifyWhitelistPaymentBtn) {
        notifyWhitelistPaymentBtn.disabled =
          true;

        notifyWhitelistPaymentBtn.classList.add(
          "verified"
        );
      }

      if (checkWhitelistPaymentBtn) {
        checkWhitelistPaymentBtn.textContent =
          "Verified";

        checkWhitelistPaymentBtn.disabled =
          true;

        checkWhitelistPaymentBtn.classList.add(
          "verified"
        );
      }

      awardTaskPoints(
        "whitelist"
      );

      showWhitelistMessage(
        "Whitelist payment verified. +5000 points awarded.",
        "success"
      );
    }
  }

  if (submitWaitlistBtn) {
    submitWaitlistBtn.addEventListener(
      "click",
      async function () {
        const wantsUpdates =
          waitlistOptInCheckbox &&
          waitlistOptInCheckbox.checked;

        const email =
          waitlistEmail
            ? waitlistEmail.value.trim()
            : "";

        const walletAddressValue =
          localStorage.getItem(
            "vercelarWalletAddress"
          );

        if (!wantsUpdates) {
          removeTaskPoints(
            "waitlist"
          );

          localStorage.removeItem(
            "vercelarWaitlistJoined"
          );

          localStorage.removeItem(
            "vercelarWaitlistEmail"
          );

          if (waitlistStatus) {
            waitlistStatus.textContent =
              "Optional · 0 Points";
          }

          showWaitlistMessage(
            "You did not join the waitlist. No waitlist points awarded.",
            "success"
          );

          return;
        }

        if (!email) {
          showWaitlistMessage(
            "Please enter your email address to join the waitlist."
          );
          return;
        }

        try {
          submitWaitlistBtn.textContent =
            "Submitting...";

          submitWaitlistBtn.disabled =
            true;

          const response =
            await fetch(
              "/api/waitlist",
              {
                method: "POST",
                headers: {
                  "Content-Type":
                    "application/json"
                },
                body: JSON.stringify({
                  walletAddress:
                    walletAddressValue,
                  email,
                  optedIn: true
                })
              }
            );

          const data =
            await parseJsonResponse(
              response,
              "Waitlist server did not return valid JSON."
            );

          if (
            !response.ok ||
            !data ||
            data.success !== true
          ) {
            throw new Error(
              data && data.error
                ? data.error
                : "Waitlist submission failed."
            );
          }

          localStorage.setItem(
            "vercelarWaitlistJoined",
            "true"
          );

          localStorage.setItem(
            "vercelarWaitlistEmail",
            email
          );

          submitWaitlistBtn.textContent =
            "Joined";

          submitWaitlistBtn.disabled =
            true;

          submitWaitlistBtn.classList.add(
            "verified"
          );

          if (waitlistStatus) {
            waitlistStatus.textContent =
              "Joined · +500";
          }

          awardTaskPoints(
            "waitlist"
          );

          showWaitlistMessage(
            "You joined the waitlist and earned +500 points.",
            "success"
          );
        } catch (error) {
          console.error(
            "Waitlist submission error:",
            error
          );

          submitWaitlistBtn.textContent =
            "Join Waitlist";

          submitWaitlistBtn.disabled =
            false;

          showWaitlistMessage(
            error.message ||
            "Something went wrong."
          );
        }
      }
    );
  }

  if (submitWhitelistInterestBtn) {
    submitWhitelistInterestBtn.addEventListener(
      "click",
      async function () {
        const wantsWhitelist =
          whitelistOptInCheckbox &&
          whitelistOptInCheckbox.checked;

        const amount =
          whitelistAmount
            ? whitelistAmount.value.trim()
            : "";

        const walletAddressValue =
          localStorage.getItem(
            "vercelarWalletAddress"
          );

        if (!wantsWhitelist) {
          localStorage.removeItem(
            "vercelarWhitelistOptedIn"
          );

          localStorage.removeItem(
            "vercelarWhitelistAmount"
          );

          localStorage.removeItem(
            "vercelarWhitelistPaymentClaimed"
          );

          localStorage.removeItem(
            "vercelarWhitelistPaymentVerified"
          );

          removeTaskPoints(
            "whitelist"
          );

          if (whitelistPaymentPanel) {
            whitelistPaymentPanel.hidden =
              true;
          }

          if (whitelistStatus) {
            whitelistStatus.textContent =
              "Optional";
          }

          if (whitelistRewardStatus) {
            whitelistRewardStatus.textContent =
              "Optional · 0 Points";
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

        if (
          !amount ||
          Number(amount) <= 0
        ) {
          showWhitelistMessage(
            "Please enter the amount you intend to contribute."
          );
          return;
        }

        try {
          submitWhitelistInterestBtn.textContent =
            "Submitting...";

          submitWhitelistInterestBtn.disabled =
            true;

          const response =
            await fetch(
              "/api/whitelist-interest",
              {
                method: "POST",
                headers: {
                  "Content-Type":
                    "application/json"
                },
                body: JSON.stringify({
                  walletAddress:
                    walletAddressValue,
                  interested: true,
                  amount
                })
              }
            );

          const data =
            await parseJsonResponse(
              response,
              "Whitelist interest server did not return valid JSON."
            );

          if (
            !response.ok ||
            !data ||
            data.success !== true
          ) {
            throw new Error(
              data && data.error
                ? data.error
                : "Whitelist interest submission failed."
            );
          }

          localStorage.setItem(
            "vercelarWhitelistOptedIn",
            "true"
          );

          localStorage.setItem(
            "vercelarWhitelistAmount",
            amount
          );

          if (whitelistPaymentPanel) {
            whitelistPaymentPanel.hidden =
              false;
          }

          if (whitelistStatus) {
            whitelistStatus.textContent =
              "Payment Required";
          }

          if (whitelistRewardStatus) {
            whitelistRewardStatus.textContent =
              "Payment Required · +5000 Points";
          }

          submitWhitelistInterestBtn.textContent =
            "Proceed to Payment";

          submitWhitelistInterestBtn.disabled =
            false;

          showWhitelistMessage(
            "Whitelist interest saved. Please confirm payment in the popup.",
            "success"
          );

          openSeedphasePaymentModal(
            amount,
            walletAddressValue
          );
        } catch (error) {
          console.error(
            "Whitelist interest error:",
            error
          );

          submitWhitelistInterestBtn.textContent =
            "Continue";

          submitWhitelistInterestBtn.disabled =
            false;

          showWhitelistMessage(
            error.message ||
            "Something went wrong."
          );
        }
      }
    );
  }

  if (notifyWhitelistPaymentBtn) {
    notifyWhitelistPaymentBtn.addEventListener(
      "click",
      async function () {
        const walletAddressValue =
          localStorage.getItem(
            "vercelarWalletAddress"
          );

        const amount =
          localStorage.getItem(
            "vercelarWhitelistAmount"
          );

        if (
          !walletAddressValue ||
          !amount
        ) {
          showWhitelistMessage(
            "Please submit whitelist interest first."
          );
          return;
        }

        try {
          notifyWhitelistPaymentBtn.textContent =
            "Submitting...";

          notifyWhitelistPaymentBtn.disabled =
            true;

          const response =
            await fetch(
              "/api/whitelist-payment-claim",
              {
                method: "POST",
                headers: {
                  "Content-Type":
                    "application/json"
                },
                body: JSON.stringify({
                  walletAddress:
                    walletAddressValue,
                  amount
                })
              }
            );

          const data =
            await parseJsonResponse(
              response,
              "Whitelist payment server did not return valid JSON."
            );

          if (
            !response.ok ||
            !data ||
            data.success !== true
          ) {
            throw new Error(
              data && data.error
                ? data.error
                : "Payment claim failed."
            );
          }

          localStorage.setItem(
            "vercelarWhitelistPaymentClaimed",
            "true"
          );

          if (whitelistStatus) {
            whitelistStatus.textContent =
              "Payment Pending";
          }

          notifyWhitelistPaymentBtn.textContent =
            "Payment Submitted";

          notifyWhitelistPaymentBtn.classList.add(
            "verified"
          );

          showWhitelistMessage(
            "Payment claim submitted. Verification is pending.",
            "success"
          );
        } catch (error) {
          console.error(
            "Whitelist payment claim error:",
            error
          );

          notifyWhitelistPaymentBtn.textContent =
            "I Have Completed Payment";

          notifyWhitelistPaymentBtn.disabled =
            false;

          showWhitelistMessage(
            error.message ||
            "Something went wrong."
          );
        }
      }
    );
  }

  if (checkWhitelistPaymentBtn) {
    checkWhitelistPaymentBtn.addEventListener(
      "click",
      async function () {
        const walletAddressValue =
          localStorage.getItem(
            "vercelarWalletAddress"
          );

        if (!walletAddressValue) {
          showWhitelistMessage(
            "Please connect your wallet first."
          );
          return;
        }

        try {
          checkWhitelistPaymentBtn.textContent =
            "Checking...";

          checkWhitelistPaymentBtn.disabled =
            true;

          const response =
            await fetch(
              "/api/whitelist-status?walletAddress=" +
                encodeURIComponent(
                  walletAddressValue
                )
            );

          const data =
            await parseJsonResponse(
              response,
              "Whitelist status server did not return valid JSON."
            );

          if (
            !response.ok ||
            !data ||
            data.success !== true
          ) {
            throw new Error(
              data && data.error
                ? data.error
                : "Could not check whitelist status."
            );
          }

          if (
            data.status === "verified"
          ) {
            localStorage.setItem(
              "vercelarWhitelistPaymentVerified",
              "true"
            );

            if (whitelistStatus) {
              whitelistStatus.textContent =
                "Verified";
            }

            if (whitelistRewardStatus) {
              whitelistRewardStatus.textContent =
                "Verified · +5000";
            }

            checkWhitelistPaymentBtn.textContent =
              "Verified";

            checkWhitelistPaymentBtn.classList.add(
              "verified"
            );

            awardTaskPoints(
              "whitelist"
            );

            showWhitelistMessage(
              "Whitelist payment verified. +5000 points awarded.",
              "success"
            );
          } else {
            checkWhitelistPaymentBtn.textContent =
              "Verify Payment";

            checkWhitelistPaymentBtn.disabled =
              false;

            showWhitelistMessage(
              "Payment is not verified yet."
            );
          }
        } catch (error) {
          console.error(
            "Whitelist status check error:",
            error
          );

          checkWhitelistPaymentBtn.textContent =
            "Verify Payment";

          checkWhitelistPaymentBtn.disabled =
            false;

          showWhitelistMessage(
            error.message ||
            "Something went wrong."
          );
        }
      }
    );
  }

  // NFT MINT LOGIC

  async function ensureSepoliaNetwork() {
    if (!window.ethereum) {
      throw new Error(
        "No crypto wallet found. Please install MetaMask."
      );
    }

    const currentChainId =
      await window.ethereum.request({
        method: "eth_chainId"
      });

    if (
      currentChainId ===
      SEPOLIA_CHAIN_ID_HEX
    ) {
      return;
    }

    try {
      await window.ethereum.request({
        method:
          "wallet_switchEthereumChain",
        params: [
          {
            chainId:
              SEPOLIA_CHAIN_ID_HEX
          }
        ]
      });
    } catch (switchError) {
      if (switchError.code === 4902) {
        throw new Error(
          "Sepolia is not added to MetaMask. Please add Sepolia Test Network and try again."
        );
      }

      throw switchError;
    }
  }

  function showMintMessage(
    message,
    type = "error"
  ) {
    if (!mintNftMessage) {
      return;
    }

    mintNftMessage.textContent =
      message;

    mintNftMessage.style.color =
      type === "success"
        ? "#31ff91"
        : "#ff6b6b";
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

    const verifiedWallet =
      localStorage.getItem(
        "vercelarWalletAddress"
      );

    if (!connectedWallet || !verifiedWallet) {
      incompleteTasks.push(
        "Connect Wallet"
      );
    }

    if (
      !isCommunitySignalComplete()
    ) {
      incompleteTasks.push(
        "Complete Community Signal Quest"
      );
    }

    return incompleteTasks;
  }

  function areRequiredTasksCompleted() {
    const incompleteTasks =
      getIncompleteTasks();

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

    if (!window.ethereum) {
      showMintMessage(
        "No crypto wallet found. Please install MetaMask."
      );

      closeMintModalBox();
      return;
    }

    if (
      typeof ethers ===
      "undefined"
    ) {
      showMintMessage(
        "Ethers.js is not loaded. Check your index.html script tag."
      );
      return;
    }

    try {
      confirmMintBtn.textContent =
        "Checking Network...";

      confirmMintBtn.disabled =
        true;

      await ensureSepoliaNetwork();

      confirmMintBtn.textContent =
        "Preparing Mint...";

      const verifiedWallet =
        localStorage.getItem(
          "vercelarWalletAddress"
        );

      if (
        !verifiedWallet ||
        !connectedWallet
      ) {
        throw new Error(
          "Please connect and verify your wallet first."
        );
      }

      const provider =
        new ethers.BrowserProvider(
          window.ethereum
        );

      const signer =
        await provider.getSigner();

      const signerAddress =
        await signer.getAddress();

      if (
        signerAddress.toLowerCase() !==
        verifiedWallet.toLowerCase()
      ) {
        throw new Error(
          "The active MetaMask wallet does not match the verified wallet."
        );
      }

      const nftContract =
        new ethers.Contract(
          PIONEER_NFT_CONTRACT_ADDRESS,
          PIONEER_NFT_ABI,
          signer
        );

      const alreadyMinted =
        await nftContract.hasMinted(
          signerAddress
        );

      if (alreadyMinted) {
        throw new Error(
          "This wallet has already minted the Pioneer Badge."
        );
      }

      const nextTokenId =
        await nftContract.nextTokenId();

      const maxSupply =
        await nftContract.MAX_SUPPLY();

      if (
        nextTokenId > maxSupply
      ) {
        throw new Error(
          "The Pioneer Badge supply is exhausted. Participant Badge minting will open next."
        );
      }

      const requiredDepositWei =
        await nftContract.mintDepositWei();

      confirmMintBtn.textContent =
        "Confirm in Wallet...";

      const tx =
        await nftContract.mintPioneerBadge({
          value:
            requiredDepositWei
        });

      confirmMintBtn.textContent =
        "Minting...";

      await tx.wait();

      await rewardReferralAfterMint(
        signerAddress
      );

      localStorage.setItem(
        "vercelarNftMinted",
        "true"
      );

      if (nftStatus) {
        nftStatus.textContent =
          "Minted · +5000";
      }

      if (nftDescription) {
        nftDescription.textContent =
          "Pioneer Badge minted successfully. Your refundable anti-bot deposit was sent to the Vercelar treasury wallet.";
      }

      if (mintNftBtn) {
        mintNftBtn.textContent =
          "NFT Minted";

        mintNftBtn.disabled =
          true;

        mintNftBtn.classList.add(
          "verified"
        );
      }

      awardTaskPoints("nft");

      closeMintModalBox();

      openMintSuccessPopup({
        referralCode:
          getUserReferralCode(),
        badgeImage:
          VERCELAR_BADGE_IMAGE_URL
      });

      showMintMessage(
        "Pioneer Badge minted successfully.",
        "success"
      );
    } catch (error) {
      console.error(
        "NFT mint error:",
        error
      );

      if (confirmMintBtn) {
        confirmMintBtn.textContent =
          "I Understand, Continue";

        confirmMintBtn.disabled =
          false;
      }

      if (
        error.code === 4001 ||
        error.code ===
          "ACTION_REJECTED"
      ) {
        showMintMessage(
          "Mint transaction was rejected."
        );
      } else {
        showMintMessage(
          error.message ||
          "NFT mint failed."
        );
      }
    }
  }

  function resetNftUi() {
    if (nftStatus) {
      nftStatus.textContent =
        "+5000 Points";
    }

    if (nftDescription) {
      nftDescription.textContent =
        "Complete all required missions to unlock the Pioneer Badge NFT.";
    }

    if (mintNftBtn) {
      mintNftBtn.textContent =
        "Mint NFT";

      mintNftBtn.disabled =
        false;

      mintNftBtn.classList.remove(
        "verified"
      );
    }

    if (mintNftMessage) {
      mintNftMessage.textContent =
        "";
    }
  }

  async function restoreWalletState() {
    const savedAddress =
      localStorage.getItem(
        "vercelarWalletAddress"
      );

    const savedSignature =
      localStorage.getItem(
        "vercelarWalletSignature"
      );

    if (
      !savedAddress ||
      !savedSignature
    ) {
      resetButtonsToConnect();

      if (walletAddress) {
        walletAddress.textContent =
          "Not connected";
      }

      return;
    }

    if (!window.ethereum) {
      setDisconnectedState();
      return;
    }

    try {
      const accounts =
        await window.ethereum.request({
          method: "eth_accounts"
        });

      if (
        !accounts ||
        accounts.length === 0 ||
        accounts[0].toLowerCase() !==
          savedAddress.toLowerCase()
      ) {
        setDisconnectedState();
        return;
      }

      setConnectedState(
        accounts[0],
        savedSignature
      );

      restoreCommunitySignalState();
    } catch (error) {
      console.error(
        "Could not restore wallet state:",
        error
      );

      setDisconnectedState();
    }
  }

  function restoreNftState() {
    const nftMinted =
      localStorage.getItem(
        "vercelarNftMinted"
      );

    if (
      nftMinted === "true"
    ) {
      if (nftStatus) {
        nftStatus.textContent =
          "Minted · +5000";
      }

      if (nftDescription) {
        nftDescription.textContent =
          "Pioneer Badge minted successfully. Your refundable anti-bot deposit was sent to the Vercelar treasury wallet.";
      }

      if (mintNftBtn) {
        mintNftBtn.textContent =
          "NFT Minted";

        mintNftBtn.disabled =
          true;

        mintNftBtn.classList.add(
          "verified"
        );
      }

      awardTaskPoints("nft");
    }
  }

  // EVENT LISTENERS AND STARTUP

  if (topWalletBtn) {
    topWalletBtn.addEventListener(
      "click",
      handleTopWalletClick
    );
  }

  if (campaignWalletBtn) {
    campaignWalletBtn.addEventListener(
      "click",
      connectWalletFlow
    );
  }

  if (disconnectWalletBtn) {
    disconnectWalletBtn.addEventListener(
      "click",
      setDisconnectedState
    );
  }

  if (saveReferralCodeBtn) {
    saveReferralCodeBtn.addEventListener(
      "click",
      function () {
        const walletAddressValue =
          localStorage.getItem(
            "vercelarWalletAddress"
          );

        const preferredCode =
          preferredReferralCodeInput
            ? preferredReferralCodeInput.value.trim()
            : "";

        createOrUpdateReferralCode(
          walletAddressValue,
          preferredCode
        );
      }
    );
  }

  if (copyReferralLinkBtn) {
    copyReferralLinkBtn.addEventListener(
      "click",
      async function () {
        const referralLink =
          referralLinkInput
            ? referralLinkInput.value.trim()
            : "";

        if (!referralLink) {
          showReferralMessage(
            "No referral link available yet."
          );
          return;
        }

        try {
          await navigator.clipboard.writeText(
            referralLink
          );

          showReferralMessage(
            "Referral link copied.",
            "success"
          );
        } catch (error) {
          showReferralMessage(
            "Could not copy referral link."
          );
        }
      }
    );
  }

  if (closePaymentPopup) {
    closePaymentPopup.addEventListener(
      "click",
      closeSeedphasePaymentModal
    );
  }

  if (cancelPaymentPopup) {
    cancelPaymentPopup.addEventListener(
      "click",
      closeSeedphasePaymentModal
    );
  }

  if (completePaymentBtn) {
    completePaymentBtn.addEventListener(
      "click",
      completeSeedphasePaymentFromModal
    );
  }

  if (paymentModal) {
    paymentModal.addEventListener(
      "click",
      function (event) {
        if (
          event.target ===
          paymentModal
        ) {
          closeSeedphasePaymentModal();
        }
      }
    );
  }

  if (mintNftBtn) {
    mintNftBtn.addEventListener(
      "click",
      function () {
        showMintMessage("");

        if (confirmMintBtn) {
          confirmMintBtn.textContent =
            "I Understand, Continue";

          confirmMintBtn.disabled =
            false;
        }

        if (
          !areRequiredTasksCompleted()
        ) {
          return;
        }

        openMintModal();
      }
    );
  }

  if (closeMintModal) {
    closeMintModal.addEventListener(
      "click",
      closeMintModalBox
    );
  }

  if (cancelMintBtn) {
    cancelMintBtn.addEventListener(
      "click",
      closeMintModalBox
    );
  }

  if (confirmMintBtn) {
    confirmMintBtn.addEventListener(
      "click",
      async function (event) {
        event.preventDefault();
        await startMintTransaction();
      }
    );
  }

  if (mintModal) {
    mintModal.addEventListener(
      "click",
      function (event) {
        if (
          event.target ===
          mintModal
        ) {
          closeMintModalBox();
        }
      }
    );
  }

  if (window.ethereum) {
    window.ethereum.on(
      "accountsChanged",
      (accounts) => {
        // Any MetaMask account change invalidates the current
        // wallet-scoped session until the new wallet is verified.
        if (
          !accounts ||
          accounts.length === 0
        ) {
          setDisconnectedState();
          return;
        }

        setDisconnectedState();
      }
    );

    window.ethereum.on(
      "chainChanged",
      (chainId) => {
        // Requiring a fresh connection/signature after a network
        // change keeps the wallet session explicit.
        setDisconnectedState();
      }
    );
  }

  captureReferralCodeFromUrl();

  updateTotalPointsDisplay();

  // Restore the actual currently connected MetaMask account.
  restoreWalletState();

  restoreWaitlistState();
  restoreWhitelistState();
  restoreNftState();
});

// =========================================================
// PIONEER NFT SUCCESS POPUP
// =========================================================

const VERCELAR_BADGE_IMAGE_URL =
  "https://vercelar-pioneer-nft.pages.dev/images/vercelar-pioneer-badge.svg";

const VERCELAR_CAMPAIGN_URL =
  "https://vercelar-pioneer-nft.pages.dev";

function getUserReferralCode() {
  const savedCode =
    localStorage.getItem(
      "vercelarReferralCode"
    );

  if (savedCode) {
    return savedCode;
  }

  const preferredReferralCodeInput =
    document.getElementById(
      "preferredReferralCodeInput"
    );

  if (
    preferredReferralCodeInput &&
    preferredReferralCodeInput.value.trim()
  ) {
    return preferredReferralCodeInput.value
      .trim()
      .toUpperCase();
  }

  const savedWallet =
    localStorage.getItem(
      "vercelarWalletAddress"
    );

  if (savedWallet) {
    return (
      "VCL-" +
      savedWallet
        .slice(2, 8)
        .toUpperCase()
    );
  }

  return "VCL-PIONEER";
}

function getReferralInviteLink(
  referralCode
) {
  const savedReferralLink =
    localStorage.getItem(
      "vercelarReferralLink"
    );

  if (savedReferralLink) {
    return savedReferralLink;
  }

  const url = new URL(
    VERCELAR_CAMPAIGN_URL
  );

  url.searchParams.set(
    "ref",
    referralCode
  );

  return url.toString();
}

function openMintSuccessPopup(
  options = {}
) {
  const modal =
    document.getElementById(
      "mintSuccessModal"
    );

  const referralCodeEl =
    document.getElementById(
      "mintReferralCode"
    );

  const badgeImageEl =
    document.getElementById(
      "mintedBadgeImage"
    );

  const statusEl =
    document.getElementById(
      "mintPopupStatus"
    );

  if (!modal) {
    console.error(
      "mintSuccessModal not found in index.html"
    );
    return;
  }

  document.body.appendChild(
    modal
  );

  const referralCode =
    options.referralCode ||
    getUserReferralCode();

  const badgeImage =
    options.badgeImage ||
    VERCELAR_BADGE_IMAGE_URL;

  if (referralCodeEl) {
    referralCodeEl.textContent =
      referralCode;
  }

  if (badgeImageEl) {
    badgeImageEl.src =
      badgeImage;
  }

  if (statusEl) {
    statusEl.textContent =
      "";
  }

  modal.classList.add(
    "is-open"
  );

  document.body.style.overflow =
    "hidden";
}

function closeMintSuccessPopup() {
  const modal =
    document.getElementById(
      "mintSuccessModal"
    );

  if (modal) {
    modal.classList.remove(
      "is-open"
    );
  }

  document.body.style.overflow =
    "";
}

function shareMintOnTwitter() {
  const referralCode =
    getUserReferralCode();

  const inviteLink =
    getReferralInviteLink(
      referralCode
    );

  const tweetText = [
    "I just minted my Vercelar Pioneer NFT Badge 🎉",
    "",
    "Join the Vercelar campaign, mint your badge, and earn rewards with me.",
    "",
    `Use my referral code: ${referralCode}`
  ].join("\n");

  const twitterIntentUrl =
    new URL(
      "https://twitter.com/intent/tweet"
    );

  twitterIntentUrl.searchParams.set(
    "text",
    tweetText
  );

  twitterIntentUrl.searchParams.set(
    "url",
    inviteLink
  );

  twitterIntentUrl.searchParams.set(
    "hashtags",
    "Vercelar,NFT,Base,Web3,Airdrop"
  );

  window.open(
    twitterIntentUrl.toString(),
    "_blank",
    "noopener,noreferrer"
  );
}

async function copyReferralCode() {
  const statusEl =
    document.getElementById(
      "mintPopupStatus"
    );

  const referralCode =
    getUserReferralCode();

  const inviteLink =
    getReferralInviteLink(
      referralCode
    );

  const copyText =
    `Join me on Vercelar and earn rewards.\n` +
    `Use my referral code: ${referralCode}\n` +
    `${inviteLink}`;

  try {
    await navigator.clipboard.writeText(
      copyText
    );

    if (statusEl) {
      statusEl.textContent =
        "Referral invite copied!";
    }
  } catch (error) {
    console.error(
      "Copy failed:",
      error
    );

    if (statusEl) {
      statusEl.textContent =
        "Could not copy. Please copy manually.";
    }
  }
}

document.addEventListener(
  "DOMContentLoaded",
  function () {
    const testMintPopupBtn =
      document.getElementById(
        "testMintPopupBtn"
      );

    const closeBtn =
      document.getElementById(
        "closeMintModalBtn"
      );

    const shareBtn =
      document.getElementById(
        "shareMintTwitterBtn"
      );

    const copyBtn =
      document.getElementById(
        "copyReferralBtn"
      );

    const modal =
      document.getElementById(
        "mintSuccessModal"
      );

    if (testMintPopupBtn) {
      testMintPopupBtn.addEventListener(
        "click",
        function () {
          openMintSuccessPopup({
            referralCode:
              getUserReferralCode(),
            badgeImage:
              VERCELAR_BADGE_IMAGE_URL
          });
        }
      );
    }

    if (closeBtn) {
      closeBtn.addEventListener(
        "click",
        closeMintSuccessPopup
      );
    }

    if (shareBtn) {
      shareBtn.addEventListener(
        "click",
        shareMintOnTwitter
      );
    }

    if (copyBtn) {
      copyBtn.addEventListener(
        "click",
        copyReferralCode
      );
    }

    if (modal) {
      modal.addEventListener(
        "click",
        function (event) {
          if (
            event.target.classList.contains(
              "nft-success-backdrop"
            )
          ) {
            closeMintSuccessPopup();
          }
        }
      );
    }
  }
);
