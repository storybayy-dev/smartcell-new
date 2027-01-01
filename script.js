const DEFAULT_ADMIN_PASSWORD = "smartcell123";
const ADMIN_WA_NUMBER = "6285879200156";
const GOOGLE_SHEET_API_URL =
  "https://script.google.com/macros/s/AKfycbwUN-1t6Z_tsMAdCbsF73Vav4fHb9lxi3fFi068e94EvOTnsizvq_f0lNSqWCktMgpwLA/exec";
const STORAGE_KEYS = {
  SETTINGS: "smartcell_settings_v8",
  TARIFFS: "smartcell_tariffs_v8",
  CUSTOMERS: "smartcell_customers_v8",
  ORDERS: "smartcell_orders_v8",
  PASSWORD: "smartcell_admin_pass_v8",
  AUTH: "smartcell_admin_logged_in_v8",
  LOCK_STATE: "smartcell_admin_lock_v8",
};

function getAdminPassword() {
  return localStorage.getItem(STORAGE_KEYS.PASSWORD) || DEFAULT_ADMIN_PASSWORD;
}

function getSettings() {
  const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  if (saved) return JSON.parse(saved);
  const defaults = {
    storeOpen: true,
    saldoReady: true,
  };
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(defaults));
  return defaults;
}

function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

function getTariffs() {
  const saved = localStorage.getItem(STORAGE_KEYS.TARIFFS);
  if (saved) return JSON.parse(saved);
  const defaults = {
    pulsaNonIndosat: 2000,
    pulsaIndosat: 3000,
    danaUnder: 2000,
    danaOver: 3000,
    ewalletUnder: 2500,
    ewalletOver: 3500,
    bankUnder: 3000,
    bankOver: 4000,
  };
  localStorage.setItem(STORAGE_KEYS.TARIFFS, JSON.stringify(defaults));
  return defaults;
}

function saveTariffs(tariffs) {
  localStorage.setItem(STORAGE_KEYS.TARIFFS, JSON.stringify(tariffs));
}

function getCustomers() {
  const saved = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
  if (saved) return JSON.parse(saved);
  const sample = [
    {
      name: "Siti (RT 02)",
      stamps: 4,
      lastTxType: "Pulsa Telkomsel",
      totalSpent: 200000,
      updatedAt: "2027-01-01",
    },
    {
      name: "Budi (Desa Sebelah)",
      stamps: 7,
      lastTxType: "DANA",
      totalSpent: 750000,
      updatedAt: "2027-01-01",
    },
  ];
  localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(sample));
  return sample;
}

function saveCustomers(customers) {
  localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
}

function getOrders() {
  const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
  if (saved) return JSON.parse(saved);
  const sampleOrders = [
    {
      id: 101,
      isoDate: "2027-01-01",
      timeText: "01 Jan 2027, 08:15",
      customerName: "Siti (RT 02)",
      provider: "Pulsa Telkomsel",
      target: "081234567890",
      amount: 50000,
      adminFee: 2000,
      payment: "Tunai (Mampir ke Rumah)",
      status: "confirmed",
    },
    {
      id: 102,
      isoDate: "2027-01-01",
      timeText: "01 Jan 2027, 08:25",
      customerName: "Budi (Desa Sebelah)",
      provider: "DANA",
      target: "085722119988",
      amount: 100000,
      adminFee: 3000,
      payment: "BSI",
      status: "confirmed",
    },
  ];
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(sampleOrders));
  return sampleOrders;
}

function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
}

function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

function maskIdentity(name) {
  const cleanName = (name || "Pelanggan").trim();
  return cleanName.length > 3
    ? cleanName.slice(0, 3) + "***"
    : cleanName + "***";
}

function openWaLink(message) {
  const parts = [
    "https://",
    "api." + "whatsapp.com",
    "/send",
    "?phone=",
    "6285879200156",
    "&text=",
    encodeURIComponent(message),
  ];
  window.open(parts.join(""), "_blank", "noopener");
}

/* 1. HALAMAN BERANDA (INDEX.HTML) */
function initHomePage() {
  const storeBox = document.getElementById("storeStatusIndicator");
  const saldoBox = document.getElementById("saldoStatusIndicator");
  if (!storeBox || !saldoBox) return;

  const settings = getSettings();
  const storeDot = document.getElementById("storeStatusDot");
  const storeText = document.getElementById("storeStatusText");
  const saldoDot = document.getElementById("saldoStatusDot");
  const saldoText = document.getElementById("saldoStatusText");

  if (settings.storeOpen) {
    storeBox.classList.remove("status-red");
    storeDot.className = "status-dot dot-green";
    storeText.textContent = "TOKO BUKA";
    storeText.className = "text-accent";
  } else {
    storeBox.classList.add("status-red");
    storeDot.className = "status-dot dot-red";
    storeText.textContent = "TOKO TUTUP";
    storeText.className = "text-danger";
  }

  if (settings.saldoReady) {
    saldoBox.classList.remove("status-red");
    saldoDot.className = "status-dot dot-green";
    saldoText.textContent = "SALDO MASIH";
    saldoText.className = "text-accent";
  } else {
    saldoBox.classList.add("status-red");
    saldoDot.className = "status-dot dot-red";
    saldoText.textContent = "SALDO HABIS";
    saldoText.className = "text-danger";
  }

  const tariffContainer = document.getElementById("homeTariffList");
  if (tariffContainer) {
    const t = getTariffs();
    tariffContainer.innerHTML = `
      <div class="tariff-row">
        <span>📱 Pulsa Non Indosat</span>
        <strong class="text-accent">${formatRupiah(t.pulsaNonIndosat)}</strong>
      </div>
      <div class="tariff-row">
        <span>📱 Pulsa Indosat (IM3 / Mentari)</span>
        <strong class="text-accent">${formatRupiah(t.pulsaIndosat)}</strong>
      </div>
      <div class="tariff-row">
        <span>🌐 Kuota Internet</span>
        <strong class="text-accent">${formatRupiah(t.pulsaNonIndosat)}</strong>
      </div>
      <div class="tariff-row">
        <span>💳 E-Wallet Non DANA (&lt; 100rb / ≥ 100rb)</span>
        <strong class="text-accent">${formatRupiah(t.ewalletUnder)} / ${formatRupiah(t.ewalletOver)}</strong>
      </div>
      <div class="tariff-row">
        <span>💳 Top Up DANA (&lt; 100rb / ≥ 100rb)</span>
        <strong class="text-accent">${formatRupiah(t.danaUnder)} / ${formatRupiah(t.danaOver)}</strong>
      </div>
      <div class="tariff-row">
        <span>🏦 Transfer Bank (&lt; 100rb / ≥ 100rb)</span>
        <strong class="text-accent">${formatRupiah(t.bankUnder)} / ${formatRupiah(t.bankOver)}</strong>
      </div>
      <div class="tariff-row">
        <span>⚡ Token Listrik PLN (&lt; 100rb / ≥ 100rb)</span>
        <strong class="text-accent">${formatRupiah(t.bankUnder)} / ${formatRupiah(t.bankOver)}</strong>
      </div>
    `;
  }
}

/* 2. HALAMAN KALKULATOR & FORM PEMESANAN (LAYANAN.HTML) */
const SERVICE_OPTIONS = {
  pulsa: {
    label: "PILIH OPERATOR PULSA",
    targetLabel: "NOMOR HP TUJUAN",
    placeholder: "Contoh: 081234567890",
    items: [
      { value: "pulsa_non_indosat", label: "Pulsa Telkomsel" },
      { value: "pulsa_indosat", label: "Pulsa Indosat" },
      { value: "pulsa_non_indosat", label: "Pulsa XL Axiata" },
      { value: "pulsa_non_indosat", label: "Pulsa Axis" },
      { value: "pulsa_non_indosat", label: "Pulsa Tri (3)" },
      { value: "pulsa_non_indosat", label: "Pulsa Smartfren" },
    ],
  },
  kuota: {
    label: "PILIH OPERATOR PAKET DATA / KUOTA",
    targetLabel: "NOMOR HP TUJUAN",
    placeholder: "Contoh: 081234567890",
    items: [
      { value: "kuota_internet", label: "Paket Kuota Telkomsel" },
      { value: "kuota_internet", label: "Paket Kuota Indosat" },
      { value: "kuota_internet", label: "Paket Kuota XL Axiata" },
      { value: "kuota_internet", label: "Paket Kuota Axis" },
      { value: "kuota_internet", label: "Paket Kuota Tri (3)" },
      { value: "kuota_internet", label: "Paket Kuota Smartfren" },
    ],
  },
  ewallet: {
    label: "PILIH DOMPET DIGITAL (E-WALLET)",
    targetLabel: "NOMOR HP AKUN E-WALLET TUJUAN",
    placeholder: "Contoh: 085879200156 (a.n. Nama Akun)",
    items: [
      { value: "dana", label: "DANA" },
      { value: "ewallet_non_dana", label: "OVO" },
      { value: "ewallet_non_dana", label: "GoPay" },
      { value: "ewallet_non_dana", label: "ShopeePay" },
      { value: "ewallet_non_dana", label: "LinkAja" },
    ],
  },
  transfer: {
    label: "PILIH BANK TUJUAN TRANSFER",
    targetLabel: "NOMOR REKENING & ATAS NAMA PENERIMA",
    placeholder: "Contoh: 1234567890 a.n. Budi Santoso",
    items: [
      { value: "transfer_bank", label: "BSI" },
      { value: "transfer_bank", label: "BCA" },
      { value: "transfer_bank", label: "BRI" },
      { value: "transfer_bank", label: "Mandiri" },
      { value: "transfer_bank", label: "BNI" },
      { value: "transfer_bank", label: "Bank Jateng" },
      { value: "transfer_bank", label: "SeaBank" },
      { value: "transfer_bank", label: "Bank Jago" },
    ],
  },
  pln_game: {
    label: "PILIH TOKEN LISTRIK PLN / TOP UP GAME",
    targetLabel: "ID PELANGGAN METER PLN / USER ID GAME",
    placeholder: "Contoh: 53214567890 (Meter PLN) atau ID Game",
    items: [
      { value: "token_pln", label: "Token Listrik PLN Prabayar" },
      { value: "topup_game", label: "Mobile Legends (MLBB)" },
      { value: "topup_game", label: "Free Fire (FF)" },
      { value: "topup_game", label: "PUBG Mobile" },
      { value: "topup_game", label: "Roblox / Voucher Game" },
    ],
  },
};

function calculateAdminFee(serviceCode, amount) {
  if (amount <= 0) return 0;
  const t = getTariffs();

  switch (serviceCode) {
    case "pulsa_non_indosat":
    case "kuota_internet":
      return t.pulsaNonIndosat;
    case "pulsa_indosat":
      return t.pulsaIndosat;
    case "dana":
      return amount < 100000 ? t.danaUnder : t.danaOver;
    case "ewallet_non_dana":
    case "topup_game":
      return amount < 100000 ? t.ewalletUnder : t.ewalletOver;
    case "transfer_bank":
    case "token_pln":
      return amount < 100000 ? t.bankUnder : t.bankOver;
    default:
      return t.pulsaNonIndosat;
  }
}

function initOrderPage() {
  const categoryTabs = document.getElementById("categoryTabs");
  if (!categoryTabs) return;

  let currentTab = "pulsa";
  const providerSelect = document.getElementById("providerSelect");
  const providerLabel = document.getElementById("providerLabel");
  const targetLabel = document.getElementById("targetLabel");
  const targetInput = document.getElementById("targetInput");
  const amountInput = document.getElementById("freeAmountInput");
  const customerNameInput = document.getElementById("customerNameInput");
  const paymentMethodSelect = document.getElementById("paymentMethodSelect");

  function renderProviderOptions(tabKey) {
    const config = SERVICE_OPTIONS[tabKey];
    if (!config) return;
    providerLabel.textContent = config.label;
    targetLabel.textContent = config.targetLabel;
    targetInput.placeholder = config.placeholder;
    providerSelect.innerHTML = config.items
      .map((item) => `<option value="${item.value}">${item.label}</option>`)
      .join("");
    updateSummary();
  }

  function updateSummary() {
    const amount = Math.max(0, parseInt(amountInput.value, 10) || 0);
    const serviceCode = providerSelect.value;
    const adminFee = calculateAdminFee(serviceCode, amount);
    const total = amount + adminFee;

    document.getElementById("summaryAmount").textContent = formatRupiah(amount);
    document.getElementById("summaryAdmin").textContent =
      formatRupiah(adminFee);
    document.getElementById("summaryTotal").textContent = formatRupiah(total);
  }

  categoryTabs.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      categoryTabs
        .querySelectorAll(".tab-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentTab = btn.dataset.tab;
      renderProviderOptions(currentTab);
    });
  });

  providerSelect.addEventListener("change", updateSummary);
  amountInput.addEventListener("input", updateSummary);

  document.querySelectorAll(".chip-btn[data-add]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const current = parseInt(amountInput.value, 10) || 0;
      const addVal = parseInt(chip.dataset.add, 10) || 0;
      amountInput.value = current + addVal;
      updateSummary();
    });
  });

  const resetBtn = document.getElementById("resetAmountBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      amountInput.value = "";
      updateSummary();
    });
  }

  document.getElementById("orderBtn").addEventListener("click", () => {
    const customerName = customerNameInput.value.trim();
    const target = targetInput.value.trim();
    const amount = Math.max(0, parseInt(amountInput.value, 10) || 0);
    const serviceLabel =
      providerSelect.options[providerSelect.selectedIndex].text;
    const paymentMethod = paymentMethodSelect.value;

    if (!target) {
      alert("Mohon isi NOMOR / NO. REKENING TUJUAN terlebih dahulu.");
      targetInput.focus();
      return;
    }
    if (!customerName) {
      alert(
        "Mohon isi ATAS NAMA PEMESAN (contoh: Siti (RT 02)) terlebih dahulu.",
      );
      customerNameInput.focus();
      return;
    }
    if (amount < 1000) {
      alert("Mohon masukkan NOMINAL TRANSAKSI yang valid.");
      amountInput.focus();
      return;
    }

    const adminFee = calculateAdminFee(providerSelect.value, amount);
    const total = amount + adminFee;
    const now = new Date();
    const isoDate = now.toISOString().slice(0, 10);
    const timeText = now.toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const orders = getOrders();
    orders.unshift({
      id: Date.now(),
      isoDate: isoDate,
      timeText: timeText,
      customerName: customerName,
      provider: serviceLabel,
      target: target,
      amount: amount,
      adminFee: adminFee,
      payment: paymentMethod,
      status: "pending",
    });
    saveOrders(orders);

    const waMessage =
      `Halo min, saya mau beli:\n\n` +
      `• *Layanan:* ${serviceLabel}\n` +
      `• *Nomor / Norek Tujuan:* ${target}\n` +
      `• *Atas Nama:* ${customerName}\n` +
      `• *Nominal:* ${formatRupiah(amount)}\n` +
      `• *Biaya Admin:* ${formatRupiah(adminFee)}\n` +
      `• *Total Bayar:* *${formatRupiah(total)}*\n` +
      `• *Pembayaran:* ${paymentMethod}\n\n` +
      `Mohon diproses ya min, terima kasih!`;

    const waHost = "https://api." + "whatsapp.com" + "/send";
    const waQuery =
      "?phone=6285879200156&text=" + encodeURIComponent(waMessage);
    window.open(waHost + waQuery, "_blank", "noopener");
  });

  renderProviderOptions(currentTab);
}
/* 3. HALAMAN KARTU STEMPEL DIGITAL (STEMPEL.HTML) */
function initStampPage() {
  const stampGrid = document.getElementById("stampGrid");
  if (!stampGrid) return;

  const nameInput = document.getElementById("nameSearchInput");
  const checkBtn = document.getElementById("checkStampBtn");
  const claimBtn = document.getElementById("claimStampBtn");
  const statusText = document.getElementById("stampStatusText");
  const countLabel = document.getElementById("stampCountLabel");
  const remainingLabel = document.getElementById("stampRemainingLabel");

  let activeCustomerName = "";
  let activeStampCount = 0;

  function renderStampSlots(count) {
    const capped = Math.min(10, Math.max(0, count));
    let html = "";
    for (let i = 1; i <= 10; i++) {
      const isStamped = i <= capped;
      if (i === 10) {
        html += `
          <div class="stamp-slot reward-slot ${isStamped ? "stamped" : ""}">
            <div class="reward-icon">${isStamped ? "🎉" : "🎁"}</div>
            <div class="reward-title">STEMPEL #10</div>
            <div class="reward-desc">${isStamped ? "SIAP KLAIM HADIAH!" : "Gratis Admin / Hadiah"}</div>
          </div>
        `;
      } else {
        html += `
          <div class="stamp-slot ${isStamped ? "stamped" : ""}">
            ${
              isStamped
                ? `<div class="stamp-circle">SMART<span>✓</span>CELL</div>`
                : `<div style="font-size:22px;opacity:0.35;margin-bottom:6px;">○</div>`
            }
            <span class="stamp-number">${isStamped ? `Transaksi #${i}` : `Slot #${i}`}</span>
          </div>
        `;
      }
    }
    stampGrid.innerHTML = html;
  }

  function searchCustomerStamp() {
    const query = nameInput.value.trim();
    if (!query) {
      activeCustomerName = "";
      activeStampCount = 0;
      renderStampSlots(0);
      countLabel.textContent = "0/10 Stempel Terkumpul";
      remainingLabel.textContent =
        "• Ketik nama Anda di atas untuk melihat jumlah transaksi terkonfirmasi secara real-time";
      statusText.innerHTML =
        "Tips: Gunakan format <strong>Nama (Alamat / Keterangan bebas)</strong> saat order & cek stempel agar tidak tertukar";
      return;
    }

    const customers = getCustomers();
    const found = customers.find((c) =>
      c.name.toLowerCase().includes(query.toLowerCase()),
    );

    if (found) {
      activeCustomerName = found.name;
      activeStampCount = Number(found.stamps) || 0;

      // Hitung putaran & sisa stempel agar otomatis mengulang setiap kelipatan 10
      const putaran =
        activeStampCount === 0
          ? 1
          : Math.floor((activeStampCount - 1) / 10) + 1;
      const displayStamps =
        activeStampCount === 0
          ? 0
          : activeStampCount % 10 === 0
            ? 10
            : activeStampCount % 10;

      renderStampSlots(displayStamps);
      countLabel.textContent = `${displayStamps}/10 Stempel (Putaran ke-${putaran} • Total ${activeStampCount}x Transaksi)`;

      if (displayStamps === 10) {
        remainingLabel.textContent =
          "• Selamat! Stempel penuh 10/10, klik Klaim Hadiah! Transaksi ke-11 otomatis mulai ulang dari 1/10.";
        statusText.innerHTML = `✅ Data ditemukan a.n. <strong>${found.name}</strong> — Kartu Stempel PENUH (10/10)!`;
      } else {
        const sisa = 10 - displayStamps;
        remainingLabel.textContent = `• Kurang ${sisa} transaksi lagi untuk gratis biaya admin!`;
        statusText.innerHTML = `✅ Data ditemukan a.n. <strong>${found.name}</strong> (Transaksi terakhir: ${found.lastTxType || "-"})`;
      }
    } else {
      activeCustomerName = query;
      activeStampCount = 0;
      renderStampSlots(0);
      countLabel.textContent = `0/10 Stempel (a.n. ${query})`;
      remainingLabel.textContent =
        "• Belum ada transaksi terkonfirmasi. Yuk order pertama kali sekarang!";
      statusText.innerHTML = `ℹ️ Atas nama <strong>${query}</strong> belum tercatat. Stempel masuk setelah transaksi pertama dikonfirmasi Admin!`;
    }
  }
  checkBtn.addEventListener("click", searchCustomerStamp);
  nameInput.addEventListener("input", searchCustomerStamp);

  claimBtn.addEventListener("click", () => {
    const nama =
      activeCustomerName || nameInput.value.trim() || "Pelanggan SMART CELL";
    const msg =
      `Halo Admin *SMART CELL*, saya ingin cek / klaim Kartu Stempel Digital:\n\n` +
      `• *Atas Nama:* ${nama}\n` +
      `• *Jumlah Stempel Tercatat:* ${activeStampCount} Stempel\n\n` +
      `Mohon bantuannya ya Admin 🙏`;
    openWaLink(msg);
  });

  renderStampSlots(0);
}

/* 4. HALAMAN RIWAYAT TERSENSOR, FAQ & TANYA ADMIN VIA WA (RIWAYAT.HTML) */
function initHistoryAndFaqPage() {
  const historyListEl = document.getElementById("publicHistoryList");
  if (historyListEl) {
    const confirmedOrders = getOrders().filter((o) => o.status === "confirmed");
    if (confirmedOrders.length === 0) {
      historyListEl.innerHTML = `<div class="spotlight-card"><p style="color:var(--text-secondary)">Belum ada transaksi terkonfirmasi terbaru.</p></div>`;
    } else {
      historyListEl.innerHTML = confirmedOrders
        .slice(0, 15)
        .map((item) => {
          const censoredIdentity = maskIdentity(item.customerName);
          return `
            <div class="spotlight-card history-item">
              <div class="history-left">
                <span class="history-badge">⚡</span>
                <div>
                  <strong>${item.provider}</strong>
                  <span>• ${censoredIdentity} • ${item.timeText}</span>
                </div>
              </div>
              <div class="history-right">
                <strong>${formatRupiah(item.amount)}</strong>
                <span class="status-done">✓ Sukses</span>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const parent = btn.closest(".faq-item");
      parent.classList.toggle("active");
    });
  });

  const askForm = document.getElementById("publicAskForm");
  if (askForm) {
    askForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const askName = document.getElementById("askNameInput").value.trim();
      const askTopic = document.getElementById("askTopicSelect").value;
      const askMsg = document.getElementById("askMessageInput").value.trim();
      if (!askName || !askMsg) return;

      const waText =
        `Halo Admin *SMART CELL*, ada pertanyaan dari pengunjung web:\n\n` +
        `• *Nama:* ${askName}\n` +
        `• *Topik:* ${askTopic}\n` +
        `• *Pertanyaan/Komentar:*\n"${askMsg}"\n\n` +
        `Mohon infonya ya Admin 🙏`;

      openWaLink(waText);
      askForm.reset();
    });
  }
}
/* 5. HALAMAN DASHBOARD ADMIN KETAT, GRAFIK & REKAP BULANAN (DASHBOARD.HTML) */
function initDashboardPage() {
  const lockScreen = document.getElementById("adminLockScreen");
  const dashContent = document.getElementById("adminDashboardContent");
  if (!lockScreen || !dashContent) return;

  const loginForm = document.getElementById("adminLoginForm");
  const passInput = document.getElementById("adminPasswordInput");
  const submitBtn = document.getElementById("adminLoginSubmitBtn");
  const errorMsg = document.getElementById("loginErrorMsg");
  const logoutBtn = document.getElementById("adminLogoutBtn");

  const togglePassBtn = document.getElementById("togglePasswordBtn");
  if (togglePassBtn) {
    togglePassBtn.addEventListener("click", () => {
      const isHidden = passInput.type === "password";
      passInput.type = isHidden ? "text" : "password";
      togglePassBtn.textContent = isHidden ? "🙈" : "👁️";
    });
  }

  function getLockState() {
    const raw = localStorage.getItem(STORAGE_KEYS.LOCK_STATE);
    return raw ? JSON.parse(raw) : { attempts: 0, lockedUntil: 0 };
  }

  function saveLockState(state) {
    localStorage.setItem(STORAGE_KEYS.LOCK_STATE, JSON.stringify(state));
  }

  function checkLockoutTimer() {
    const state = getLockState();
    const now = Date.now();
    if (state.lockedUntil > now) {
      const sisaDetik = Math.ceil((state.lockedUntil - now) / 1000);
      passInput.disabled = true;
      submitBtn.disabled = true;
      errorMsg.style.display = "block";
      errorMsg.textContent = `⛔ Terlalu banyak percobaan salah! Terkunci selama ${sisaDetik} detik.`;
      setTimeout(checkLockoutTimer, 1000);
      return true;
    } else if (state.lockedUntil > 0) {
      saveLockState({ attempts: 0, lockedUntil: 0 });
      passInput.disabled = false;
      submitBtn.disabled = false;
      errorMsg.style.display = "none";
    }
    return false;
  }

  function checkAuth() {
    const isLogged = sessionStorage.getItem(STORAGE_KEYS.AUTH) === "true";
    if (isLogged) {
      lockScreen.style.display = "none";
      dashContent.style.display = "block";
      initMonthSelector();
      loadTariffForm();
      renderDashboardData();
    } else {
      lockScreen.style.display = "block";
      dashContent.style.display = "none";
      checkLockoutTimer();
    }
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (checkLockoutTimer()) return;

    if (passInput.value === getAdminPassword()) {
      sessionStorage.setItem(STORAGE_KEYS.AUTH, "true");
      saveLockState({ attempts: 0, lockedUntil: 0 });
      errorMsg.style.display = "none";
      passInput.value = "";
      checkAuth();
    } else {
      const state = getLockState();
      state.attempts += 1;
      if (state.attempts >= 3) {
        state.lockedUntil = Date.now() + 30000;
        saveLockState(state);
        checkLockoutTimer();
      } else {
        saveLockState(state);
        errorMsg.style.display = "block";
        errorMsg.textContent = `❌ Password salah! Sisa percobaan: ${3 - state.attempts}x lagi.`;
      }
    }
  });

  logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem(STORAGE_KEYS.AUTH);
    checkAuth();
  });

  const changePassForm = document.getElementById("changePasswordForm");
  if (changePassForm) {
    changePassForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const newP = document
        .getElementById("newAdminPasswordInput")
        .value.trim();
      const confP = document
        .getElementById("confirmAdminPasswordInput")
        .value.trim();
      if (newP.length < 6) {
        alert("Password minimal 6 karakter!");
        return;
      }
      if (newP !== confP) {
        alert("Konfirmasi password tidak cocok!");
        return;
      }
      localStorage.setItem(STORAGE_KEYS.PASSWORD, newP);
      changePassForm.reset();
      alert("✅ Password Admin berhasil diperbarui!");
    });
  }

  const btnStoreOpen = document.getElementById("btnSetStoreOpen");
  const btnStoreClosed = document.getElementById("btnSetStoreClosed");
  const btnSaldoReady = document.getElementById("btnSetSaldoReady");
  const btnSaldoEmpty = document.getElementById("btnSetSaldoEmpty");

  function updateAdminStatusButtons() {
    const settings = getSettings();
    const storeBadge = document.getElementById("adminStoreBadge");
    const saldoBadge = document.getElementById("adminSaldoBadge");

    if (settings.storeOpen) {
      btnStoreOpen.className = "toggle-status-btn btn-green-active";
      btnStoreClosed.className = "toggle-status-btn";
      storeBadge.textContent = "TOKO BUKA (HIJAU)";
      storeBadge.style.color = "#10b981";
    } else {
      btnStoreOpen.className = "toggle-status-btn";
      btnStoreClosed.className = "toggle-status-btn btn-red-active";
      storeBadge.textContent = "TOKO TUTUP (MERAH)";
      storeBadge.style.color = "#ef4444";
    }

    if (settings.saldoReady) {
      btnSaldoReady.className = "toggle-status-btn btn-green-active";
      btnSaldoEmpty.className = "toggle-status-btn";
      saldoBadge.textContent = "SALDO MASIH (HIJAU)";
      saldoBadge.style.color = "#10b981";
    } else {
      btnSaldoReady.className = "toggle-status-btn";
      btnSaldoEmpty.className = "toggle-status-btn btn-red-active";
      saldoBadge.textContent = "SALDO HABIS (MERAH)";
      saldoBadge.style.color = "#ef4444";
    }
  }

  btnStoreOpen.addEventListener("click", () => {
    const s = getSettings();
    s.storeOpen = true;
    saveSettings(s);
    updateAdminStatusButtons();
  });

  btnStoreClosed.addEventListener("click", () => {
    const s = getSettings();
    s.storeOpen = false;
    saveSettings(s);
    updateAdminStatusButtons();
  });

  btnSaldoReady.addEventListener("click", () => {
    const s = getSettings();
    s.saldoReady = true;
    saveSettings(s);
    updateAdminStatusButtons();
  });

  btnSaldoEmpty.addEventListener("click", () => {
    const s = getSettings();
    s.saldoReady = false;
    saveSettings(s);
    updateAdminStatusButtons();
  });

  function loadTariffForm() {
    const t = getTariffs();
    document.getElementById("feePulsaNonIndosat").value = t.pulsaNonIndosat;
    document.getElementById("feePulsaIndosat").value = t.pulsaIndosat;
    document.getElementById("feeDanaUnder").value = t.danaUnder;
    document.getElementById("feeDanaOver").value = t.danaOver;
    document.getElementById("feeEwalletUnder").value = t.ewalletUnder;
    document.getElementById("feeEwalletOver").value = t.ewalletOver;
    document.getElementById("feeBankUnder").value = t.bankUnder;
    document.getElementById("feeBankOver").value = t.bankOver;
  }

  const tariffForm = document.getElementById("adminTariffForm");
  if (tariffForm) {
    tariffForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const updated = {
        pulsaNonIndosat:
          parseInt(document.getElementById("feePulsaNonIndosat").value, 10) ||
          2000,
        pulsaIndosat:
          parseInt(document.getElementById("feePulsaIndosat").value, 10) ||
          3000,
        danaUnder:
          parseInt(document.getElementById("feeDanaUnder").value, 10) || 2000,
        danaOver:
          parseInt(document.getElementById("feeDanaOver").value, 10) || 3000,
        ewalletUnder:
          parseInt(document.getElementById("feeEwalletUnder").value, 10) ||
          2500,
        ewalletOver:
          parseInt(document.getElementById("feeEwalletOver").value, 10) || 3500,
        bankUnder:
          parseInt(document.getElementById("feeBankUnder").value, 10) || 3000,
        bankOver:
          parseInt(document.getElementById("feeBankOver").value, 10) || 4000,
      };
      saveTariffs(updated);
      alert(
        "✅ Tarif Biaya Admin berhasil disimpan & langsung berlaku di Beranda & Kalkulator!",
      );
    });
  }

  const monthSelect = document.getElementById("monthFilterSelect");
  function initMonthSelector() {
    const orders = getOrders();
    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthsSet = new Set([currentMonth]);
    orders.forEach((o) => {
      if (o.isoDate) monthsSet.add(o.isoDate.slice(0, 7));
    });

    const sortedMonths = Array.from(monthsSet).sort().reverse();
    monthSelect.innerHTML = sortedMonths
      .map((m) => {
        const [yr, mo] = m.split("-");
        const label = new Date(yr, Number(mo) - 1, 1).toLocaleDateString(
          "id-ID",
          {
            month: "long",
            year: "numeric",
          },
        );
        return `<option value="${m}">${label}</option>`;
      })
      .join("");
  }

  monthSelect.addEventListener("change", renderDashboardData);

  const custForm = document.getElementById("adminCustomerForm");
  custForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameVal = document.getElementById("adminCustName").value.trim();
    const stampsVal =
      parseInt(document.getElementById("adminCustStamps").value, 10) || 0;
    if (!nameVal) return;

    const customers = getCustomers();
    const idx = customers.findIndex(
      (c) => c.name.toLowerCase() === nameVal.toLowerCase(),
    );
    const todayIso = new Date().toISOString().slice(0, 10);

    if (idx > -1) {
      customers[idx].name = nameVal;
      customers[idx].stamps = stampsVal;
      customers[idx].updatedAt = todayIso;
    } else {
      customers.unshift({
        name: nameVal,
        stamps: stampsVal,
        lastTxType: "Input Manual Admin",
        totalSpent: 0,
        updatedAt: todayIso,
      });
    }
    saveCustomers(customers);
    custForm.reset();
    renderDashboardData();
  });

  document.getElementById("clearOrdersBtn").addEventListener("click", () => {
    if (confirm("Yakin ingin menghapus semua riwayat pesanan?")) {
      saveOrders([]);
      renderDashboardData();
    }
  });

  function renderDashboardData() {
    updateAdminStatusButtons();
    const customers = getCustomers();
    const orders = getOrders();
    const selectedMonth =
      monthSelect.value || new Date().toISOString().slice(0, 7);

    const monthlyConfirmed = orders.filter(
      (o) =>
        o.status === "confirmed" && (o.isoDate || "").startsWith(selectedMonth),
    );

    const monthOmzet = monthlyConfirmed.reduce(
      (sum, o) => sum + (Number(o.amount) || 0) + (Number(o.adminFee) || 0),
      0,
    );
    const monthProfit = monthlyConfirmed.reduce(
      (sum, o) => sum + (Number(o.adminFee) || 0),
      0,
    );

    document.getElementById("dashMonthOrders").textContent =
      `${monthlyConfirmed.length} Transaksi`;
    document.getElementById("dashMonthOmzet").textContent =
      formatRupiah(monthOmzet);
    document.getElementById("dashMonthProfit").textContent =
      formatRupiah(monthProfit);

    const dailyCounts = {};
    monthlyConfirmed.forEach((o) => {
      const dayNum = o.isoDate ? o.isoDate.slice(8, 10) : "01";
      dailyCounts[dayNum] = (dailyCounts[dayNum] || 0) + 1;
    });

    const chartEl = document.getElementById("salesBarChart");
    const busiestLabel = document.getElementById("busiestDayLabel");
    const daysKeys = Object.keys(dailyCounts).sort();

    if (daysKeys.length === 0) {
      busiestLabel.innerHTML = `📅 Tanggal Paling Ramai: <strong>Belum ada transaksi sukses bulan ini</strong>`;
      chartEl.innerHTML = `<p style="color:var(--text-secondary);font-size:13px;">Grafik akan otomatis muncul setelah ada pesanan yang dikonfirmasi pada bulan ini.</p>`;
    } else {
      let maxCount = 0;
      let busiestDay = daysKeys[0];
      daysKeys.forEach((d) => {
        if (dailyCounts[d] > maxCount) {
          maxCount = dailyCounts[d];
          busiestDay = d;
        }
      });

      busiestLabel.innerHTML = `📅 Tanggal Paling Ramai: <strong class="text-accent">Tanggal ${busiestDay} (${maxCount} Transaksi Sukses)</strong>`;

      chartEl.innerHTML = daysKeys
        .map((day) => {
          const count = dailyCounts[day];
          const heightPx = Math.max(18, Math.round((count / maxCount) * 115));
          return `
            <div class="chart-bar-col">
              <span class="chart-bar-val">${count}x</span>
              <div class="chart-bar-fill" style="height: ${heightPx}px;" title="Tanggal ${day}: ${count} transaksi"></div>
              <span class="chart-bar-date">Tgl ${day}</span>
            </div>
          `;
        })
        .join("");
    }

    const ordersTbody = document.getElementById("adminOrdersTableBody");
    if (orders.length === 0) {
      ordersTbody.innerHTML = `<tr><td colspan="6" style="color:var(--text-secondary)">Belum ada pesanan masuk.</td></tr>`;
    } else {
      ordersTbody.innerHTML = orders
        .map((o, index) => {
          const isConfirmed = o.status === "confirmed";
          return `
            <tr>
              <td>${o.timeText}</td>
              <td><strong>${o.customerName}</strong><br><small style="color:#94a3b8;">Tujuan: ${o.target}</small></td>
              <td>${o.provider}<br><small style="color:#94a3b8;">${o.payment}</small></td>
              <td>${formatRupiah(o.amount)}<br><small style="color:#fbbf24;">Admin: ${formatRupiah(o.adminFee)}</small></td>
              <td>${
                isConfirmed
                  ? `<span class="badge-verified">✓ Terkonfirmasi</span>`
                  : `<span class="badge-pending">⏳ Menunggu</span>`
              }</td>
              <td>
                ${
                  !isConfirmed
                    ? `<button type="button" class="action-mini-btn action-confirm-btn" onclick="confirmOrder(${index})">✅ Konfirmasi</button>`
                    : ""
                }
                <button type="button" class="action-mini-btn action-del-btn" onclick="deleteOrder(${index})">🗑️</button>
              </td>
            </tr>
          `;
        })
        .join("");
    }

    const custTbody = document.getElementById("adminCustomerTableBody");
    if (custTbody) {
      if (customers.length === 0) {
        custTbody.innerHTML = `<tr><td colspan="5" style="color:var(--text-secondary)">Belum ada data pelanggan.</td></tr>`;
      } else {
        custTbody.innerHTML = customers
          .map(
            (c, idx) => `
            <tr>
              <td><strong>${c.name}</strong></td>
              <td>${c.lastTxType || "-"}</td>
              <td>${formatRupiah(c.totalSpent || 0)}</td>
              <td><strong class="text-accent">${c.stamps} Stempel</strong></td>
              <td>
                <button type="button" class="action-mini-btn" onclick="changeCustomerStamp(${idx}, 1)">+1</button>
                <button type="button" class="action-mini-btn" onclick="changeCustomerStamp(${idx}, -1)">-1</button>
                <button type="button" class="action-mini-btn action-del-btn" onclick="deleteCustomer(${idx})">🗑️</button>
              </td>
            </tr>
          `,
          )
          .join("");
      }
    }
  }

  window.confirmOrder = function (index) {
    const orders = getOrders();
    const order = orders[index];
    if (!order || order.status === "confirmed") return;

    order.status = "confirmed";
    saveOrders(orders);

    const customers = getCustomers();
    const custIdx = customers.findIndex(
      (c) => c.name.toLowerCase() === order.customerName.toLowerCase(),
    );
    const todayIso = order.isoDate || new Date().toISOString().slice(0, 10);

    if (custIdx > -1) {
      customers[custIdx].stamps = (Number(customers[custIdx].stamps) || 0) + 1;
      customers[custIdx].lastTxType = order.provider;
      customers[custIdx].totalSpent =
        (Number(customers[custIdx].totalSpent) || 0) +
        (Number(order.amount) || 0);
      customers[custIdx].updatedAt = todayIso;
    } else {
      customers.unshift({
        name: order.customerName,
        stamps: 1,
        lastTxType: order.provider,
        totalSpent: Number(order.amount) || 0,
        updatedAt: todayIso,
      });
    }
    saveCustomers(customers);
    renderDashboardData();
  };

  window.deleteOrder = function (index) {
    if (!confirm("Hapus pesanan ini?")) return;
    const orders = getOrders();
    orders.splice(index, 1);
    saveOrders(orders);
    renderDashboardData();
  };

  window.changeCustomerStamp = function (idx, delta) {
    const customers = getCustomers();
    if (!customers[idx]) return;
    customers[idx].stamps = Math.max(
      0,
      (Number(customers[idx].stamps) || 0) + delta,
    );
    saveCustomers(customers);
    renderDashboardData();
  };

  window.deleteCustomer = function (idx) {
    if (!confirm("Hapus data pelanggan ini?")) return;
    const customers = getCustomers();
    customers.splice(idx, 1);
    saveCustomers(customers);
    renderDashboardData();
  };

  checkAuth();
}

document.addEventListener("DOMContentLoaded", () => {
  initHomePage();
  initOrderPage();
  initStampPage();
  initHistoryAndFaqPage();
  initDashboardPage();
});
