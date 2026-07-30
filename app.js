/* =========================================================
   VERCELAR APP.JS
   ---------------------------------------------------------
   This file controls:
   1. Wallet connection and message signing
   2. Points calculation
   3. Whitelist submission
   4. NFT mint modal
   5. Sepolia NFT mint transaction

   Important:
   - Wallet points are awarded only after signature succeeds.
   - Whitelist points are awarded only after backend save succeeds.
   - NFT points are awarded only after mint transaction confirms.
   ========================================================= */
console.log("Vercelar app.js loaded - latest version");
document.addEventListener("DOMContentLoaded", function () {
  /* =========================================================
     SECTION 1: GLOBAL ELEMENT SELECTORS
     ---------------------------------------------------------
     These selectors connect JavaScript to your HTML elements.
     The IDs/classes here must match your index.html.
     ========================================================= */

  const topWalletBtn = document.querySelector(".connect-btn");
  const campaignWalletBtn = document.getElementById("connectWalletBtn");
  const disconnectWalletBtn = document.getElementById("disconnectWalletBtn");

  const walletStep = document.getElementById("walletStep");
  const walletDescription = document.getElementById("walletDescription");
  const walletPoints = document.getElementById("walletPoints");
  const walletInfo = document.getElementById("walletInfo");
  const walletAddress = document.getElementById("walletAddress");
  const walletError = document.getElementById("walletError");

  const whitelistForm = document.getElementById("whitelistForm");
  const whitelistEmail = document.getElementById("whitelistEmail");
  const whitelistAmount = document.getElementById("whitelistAmount");
  const whitelistMessage = document.getElementById("whitelistMessage");
  const submitWhitelistBtn = document.getElementById("submitWhitelistBtn");
  const whitelistStatus = document.getElementById("whitelistStatus");

  const totalPointsEl = document.getElementById("totalPoints");

  const mintNftBtn = document.getElementById("mintNftBtn");
  const mintModal = document.getElementById("mintModal");
  const closeMintModal = document.getElementById("closeMintModal");
  const cancelMintBtn = document.getElementById("cancelMintBtn");
  const confirmMintBtn = document.getElementById("confirmMintBtn");
  const mintNftMessage = document.getElementById("mintNftMessage");
  const nftStatus = document.getElementById("nftStatus");
  const nftDescription = document.getElementById("nftDescription");

  /* =========================================================
     SECTION 2: NFT CONTRACT SETTINGS
     ---------------------------------------------------------
     This section stores your deployed Sepolia contract details.

     Deployed Sepolia Pioneer Badge contract:
     0xc9834e6A346f4926E610595056B44627bb7114ED

     Sepolia chain ID:
     0xaa36a7
     ========================================================= */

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

  /* =========================================================
     SECTION 3: POINTS SYSTEM
     ---------------------------------------------------------
     This section tracks campaign points in localStorage.
     Each task only receives points once.
     ========================================================= */

  const TASK_POINTS = {
    wallet: 500,
    whitelist: 500,
    nft: 5000,
    followX: 500,
    likePost: 500,
    repost: 500,
    createPost: 500,
    referral: 200
  };

  function getCompletedTasks() {
    const savedTasks = localStorage.getItem("vercelarCompletedTasks");

    if (!savedTasks) {
      return {};
    }

    try {
      return JSON.parse(savedTasks);
    } catch (error) {
      return {};
    }
  }

  function saveCompletedTasks(tasks) {
    localStorage.setItem("vercelarCompletedTasks", JSON.stringify(tasks));
  }

  function calculateTotalPoints() {
    const completedTasks = getCompletedTasks();

    let total = 0;

    Object.keys(completedTasks).forEach(function (taskKey) {
      if (completedTasks[taskKey] === true && TASK_POINTS[taskKey]) {
        total += TASK_POINTS[taskKey];
      }
    });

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

  /* =========================================================
     SECTION 4: WALLET HELPERS
     ---------------------------------------------------------
     These helper functions update wallet UI and messages.
     ========================================================= */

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

  /* =========================================================
     SECTION 5: TASK LOCK AND UNLOCK
     ---------------------------------------------------------
     Unlocks tasks after wallet verification and locks them
     when the wallet is disconnected.
     ========================================================= */

  function unlockTasks() {
    const lockedCards = document.querySelectorAll(".step-card.locked");

    lockedCards.forEach(function (card) {
      card.classList.remove("locked");
      card.classList.add("active");
    });
  }

  function lockTasks() {
    const allCards = document.querySelectorAll(".step-card");

    allCards.forEach(function (card) {
      if (card.id !== "walletStep" && !card.classList.contains("referral-card")) {
        card.classList.add("locked");
        card.classList.remove("active");
      }
    });
  }

  /* =========================================================
     SECTION 6: UI RESET HELPERS
     ---------------------------------------------------------
     Resets whitelist and NFT UI when wallet disconnects.
     ========================================================= */

  function resetWhitelistUi() {
    if (whitelistEmail) {
      whitelistEmail.value = "";
    }

    if (whitelistAmount) {
      whitelistAmount.value = "";
    }

    if (submitWhitelistBtn) {
      submitWhitelistBtn.textContent = "Submit to Verify";
      submitWhitelistBtn.disabled = false;
      submitWhitelistBtn.classList.remove("verified");
    }

    if (whitelistStatus) {
      whitelistStatus.textContent = "+500 Points";
    }

    if (whitelistMessage) {
      whitelistMessage.textContent = "";
    }
  }

  function resetNftUi() {
    if (nftStatus) {
      nftStatus.textContent = "+5000 Points";
    }

    if (nftDescription) {
      nftDescription.textContent =
        "Complete all missions to unlock the Pioneer Badge NFT. Minting requires a refundable anti-bot deposit.";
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

  /* =========================================================
     SECTION 7: WALLET CONNECTED AND DISCONNECTED STATE
     ---------------------------------------------------------
     Wallet points are awarded only after successful signature.
     ========================================================= */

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
      topWalletBtn.classList.add("disconnect-active");
    }

    if (campaignWalletBtn) {
      campaignWalletBtn.textContent = "Wallet Connected";
      campaignWalletBtn.disabled = true;
    }

    if (disconnectWalletBtn) {
      disconnectWalletBtn.hidden = false;
    }

    localStorage.setItem("vercelarWalletAddress", address);
    localStorage.setItem("vercelarWalletSignature", signature);

    awardTaskPoints("wallet");
    unlockTasks();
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

    localStorage.removeItem("vercelarWalletAddress");
    localStorage.removeItem("vercelarWalletSignature");
    localStorage.removeItem("vercelarWhitelistSubmitted");
    localStorage.removeItem("vercelarWhitelistEmail");
    localStorage.removeItem("vercelarWhitelistAmount");
    localStorage.removeItem("vercelarNftMinted");

    removeTaskPoints("wallet");
    removeTaskPoints("whitelist");
    removeTaskPoints("nft");

    lockTasks();
    resetWhitelistUi();
    resetNftUi();
  }

  /* =========================================================
     SECTION 8: CONNECT WALLET FLOW
     ---------------------------------------------------------
     Connects wallet, requests signature, and verifies wallet
     only after signature succeeds.
     ========================================================= */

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

  /* =========================================================
     SECTION 9: WHITELIST FORM SUBMISSION
     ---------------------------------------------------------
     Submits whitelist data to the backend.

     Important:
     Test this from port 3000, not port 5500.
     ========================================================= */

  function showWhitelistMessage(message, type = "error") {
    if (!whitelistMessage) {
      return;
    }

    whitelistMessage.textContent = message;
    whitelistMessage.style.color = type === "success" ? "#31ff91" : "#ff6b6b";
  }

  async function submitWhitelist(event) {
    event.preventDefault();

    const verifiedWallet = localStorage.getItem("vercelarWalletAddress");

    if (!verifiedWallet) {
      showWhitelistMessage("Please connect your wallet first.");
      return;
    }

    const email = whitelistEmail ? whitelistEmail.value.trim() : "";
    const amount = whitelistAmount ? whitelistAmount.value.trim() : "";

    if (!email || !amount) {
      showWhitelistMessage("Please enter your email and minimum amount.");
      return;
    }

    try {
      submitWhitelistBtn.textContent = "Submitting...";
      submitWhitelistBtn.disabled = true;

      const response = await fetch("/api/whitelist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          walletAddress: verifiedWallet,
          email: email,
          amount: amount
        })
      });

      const responseText = await response.text();

      let data;

      try {
        data = responseText ? JSON.parse(responseText) : null;
      } catch (jsonError) {
        throw new Error("Server did not return valid JSON. Make sure you are using the port 3000 backend URL.");
      }

      if (!response.ok || !data || data.success !== true) {
        const errorMessage = data && data.error ? data.error : "Whitelist submission failed.";
        throw new Error(errorMessage);
      }

      showWhitelistMessage("Whitelist submitted successfully.", "success");

      localStorage.setItem("vercelarWhitelistSubmitted", "true");
      localStorage.setItem("vercelarWhitelistEmail", email);
      localStorage.setItem("vercelarWhitelistAmount", amount);

      submitWhitelistBtn.textContent = "Verified";
      submitWhitelistBtn.disabled = true;
      submitWhitelistBtn.classList.add("verified");

      if (whitelistStatus) {
        whitelistStatus.textContent = "Verified · +500";
      }

      awardTaskPoints("whitelist");
    } catch (error) {
      console.error("Whitelist submission error:", error);

      submitWhitelistBtn.textContent = "Submit to Verify";
      submitWhitelistBtn.disabled = false;

      showWhitelistMessage(error.message || "Something went wrong.");
    }
  }

  /* =========================================================
     SECTION 10: SEPOLIA NETWORK HELPER
     ---------------------------------------------------------
     Switches MetaMask to Sepolia before minting.
     ========================================================= */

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

  /* =========================================================
     SECTION 11: NFT MINT MODAL AND REAL MINT TRANSACTION
     ---------------------------------------------------------
     Opens the popup first. The transaction starts only after
     the user clicks "I Understand, Continue".
     ========================================================= */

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
    const whitelistSubmitted = localStorage.getItem("vercelarWhitelistSubmitted");

    if (!verifiedWallet) {
      incompleteTasks.push("Connect Wallet");
    }

    if (whitelistSubmitted !== "true") {
      incompleteTasks.push("Join Whitelist");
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

  /* =========================================================
   REAL NFT MINT TRANSACTION WITH DEBUG LOGS
   ---------------------------------------------------------
   This function runs after the user clicks:
   "I Understand, Continue"

   It logs each step so we can see exactly where the mint flow
   stops if MetaMask does not open.
   ========================================================= */

async function startMintTransaction() {
  console.log("Mint function started");

  showMintMessage("");

  if (!areRequiredTasksCompleted()) {
    console.log("Mint stopped: required tasks not completed");
    closeMintModalBox();
    return;
  }

  console.log("Required tasks completed");

  if (!window.ethereum) {
    console.log("Mint stopped: window.ethereum missing");
    showMintMessage("No crypto wallet found. Please install MetaMask.");
    closeMintModalBox();
    return;
  }

  console.log("MetaMask detected");

  if (typeof ethers === "undefined") {
    console.log("Mint stopped: ethers is undefined");
    showMintMessage("Ethers.js is not loaded. Check your index.html script tag.");
    return;
  }

  console.log("Ethers loaded");

  try {
    confirmMintBtn.textContent = "Checking Network...";
    confirmMintBtn.disabled = true;

    console.log("Checking Sepolia network...");
    await ensureSepoliaNetwork();
    console.log("Sepolia network confirmed");

    confirmMintBtn.textContent = "Preparing Mint...";

    const verifiedWallet = localStorage.getItem("vercelarWalletAddress");

    if (!verifiedWallet) {
      console.log("Mint stopped: verified wallet missing");
      throw new Error("Please connect and verify your wallet first.");
    }

    console.log("Verified wallet:", verifiedWallet);

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const signerAddress = await signer.getAddress();

    console.log("Active MetaMask wallet:", signerAddress);

    if (signerAddress.toLowerCase() !== verifiedWallet.toLowerCase()) {
      throw new Error(
        "The active MetaMask wallet does not match the verified wallet."
      );
    }

    console.log("Wallet match confirmed");

    const nftContract = new ethers.Contract(
      PIONEER_NFT_CONTRACT_ADDRESS,
      PIONEER_NFT_ABI,
      signer
    );

    console.log("NFT contract loaded:", PIONEER_NFT_CONTRACT_ADDRESS);

    const alreadyMinted = await nftContract.hasMinted(signerAddress);
    console.log("Already minted:", alreadyMinted);

    if (alreadyMinted) {
      throw new Error("This wallet has already minted the Pioneer Badge.");
    }

    const nextTokenId = await nftContract.nextTokenId();
    const maxSupply = await nftContract.MAX_SUPPLY();

    console.log("Next token ID:", nextTokenId.toString());
    console.log("Max supply:", maxSupply.toString());

    if (nextTokenId > maxSupply) {
      throw new Error(
        "The Pioneer Badge supply is exhausted. Participant Badge minting will open next."
      );
    }

    const requiredDepositWei = await nftContract.mintDepositWei();

    console.log("Required deposit wei:", requiredDepositWei.toString());

    confirmMintBtn.textContent = "Confirm in Wallet...";

    console.log("Opening MetaMask transaction...");

    const tx = await nftContract.mintPioneerBadge({
      value: requiredDepositWei
    });

    console.log("Transaction sent:", tx.hash);

    confirmMintBtn.textContent = "Minting...";

    await tx.wait();

    console.log("Transaction confirmed");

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
  /* =========================================================
     SECTION 12: RESTORE SAVED STATES
     ---------------------------------------------------------
     Restores wallet, whitelist, NFT, and points after refresh.
     ========================================================= */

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

  function restoreWhitelistState() {
    const whitelistSubmitted = localStorage.getItem("vercelarWhitelistSubmitted");
    const savedEmail = localStorage.getItem("vercelarWhitelistEmail");
    const savedAmount = localStorage.getItem("vercelarWhitelistAmount");

    if (whitelistSubmitted === "true" && savedEmail && savedAmount) {
      if (whitelistEmail) {
        whitelistEmail.value = savedEmail;
      }

      if (whitelistAmount) {
        whitelistAmount.value = savedAmount;
      }

      if (submitWhitelistBtn) {
        submitWhitelistBtn.textContent = "Verified";
        submitWhitelistBtn.disabled = true;
        submitWhitelistBtn.classList.add("verified");
      }

      if (whitelistStatus) {
        whitelistStatus.textContent = "Verified · +500";
      }

      awardTaskPoints("whitelist");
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

    /* =========================================================
     SECTION 13: EVENT LISTENERS AND APP STARTUP
     ---------------------------------------------------------
     This attaches button/form actions and starts the app.

     Important:
     - The Mint NFT button opens the warning modal.
     - The I Understand button starts the real NFT transaction.
     - The confirm button is reset every time the modal opens.
     ========================================================= */

  if (topWalletBtn) {
    topWalletBtn.addEventListener("click", handleTopWalletClick);
  }

  if (campaignWalletBtn) {
    campaignWalletBtn.addEventListener("click", connectWalletFlow);
  }

  if (disconnectWalletBtn) {
    disconnectWalletBtn.addEventListener("click", setDisconnectedState);
  }

  if (whitelistForm) {
    whitelistForm.addEventListener("submit", submitWhitelist);
  }

  /* =========================================================
     OPEN MINT MODAL BUTTON LISTENER
     ---------------------------------------------------------
     This opens the mint warning popup only after required tasks
     are complete.

     It also resets the confirm button so it does not stay disabled
     from a previous failed mint attempt.
     ========================================================= */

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


  /* =========================================================
   CONFIRM MINT BUTTON LISTENER - STRONG DEBUG VERSION
   ---------------------------------------------------------
   This confirms whether the "I Understand, Continue" button
   exists, whether it is disabled, and whether the click event
   is firing.

   If the click works, it starts the real NFT mint transaction.
   ========================================================= */

if (confirmMintBtn) {
  console.log("confirmMintBtn found:", confirmMintBtn);

  confirmMintBtn.disabled = false;
  confirmMintBtn.type = "button";

  confirmMintBtn.onclick = async function (event) {
    event.preventDefault();

    console.log("I Understand, Continue clicked");

    await startMintTransaction();
  };
} else {
  console.error("confirmMintBtn was not found. Check id='confirmMintBtn' in index.html.");
}



  if (mintModal) {
    mintModal.addEventListener("click", function (event) {
      if (event.target === mintModal) {
        closeMintModalBox();
      }
    });
  }

  if (window.ethereum) {
    window.ethereum.on("accountsChanged", function () {
      setDisconnectedState();
    });

    window.ethereum.on("chainChanged", function () {
      setDisconnectedState();
    });
  }

  updateTotalPointsDisplay();
  restoreWalletState();
  restoreWhitelistState();
  restoreNftState();
});