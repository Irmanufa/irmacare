// ======================== DATA DEFAULT ========================
const defaultCampaigns = [
  {
    id: "camp1",
    title: "Bantuan Korban Banjir Jakarta",
    description:
      "Bantuan darurat untuk warga terdampak banjir di Jakarta Selatan",
    target: 50000000,
    collected: 0,
    location: "Jakarta Selatan",
    status: "active",
  },
  {
    id: "camp2",
    title: "Santunan Anak Yatim",
    description: "Santunan untuk anak yatim di panti asuhan se-Depok",
    target: 30000000,
    collected: 0,
    location: "Depok",
    status: "active",
  },
  {
    id: "camp3",
    title: "Bantuan Kesehatan",
    description: "Biaya pengobatan untuk warga sakit yang membutuhkan",
    target: 25000000,
    collected: 0,
    location: "Indonesia",
    status: "active",
  },
];

const defaultBeneficiaries = [
  {
    id: "ben1",
    name: "Keluarga Bapak Ahmad",
    address: "Jakarta Selatan",
    contact: "081234567890",
    description: "Korban banjir, rumah terendam",
  },
  {
    id: "ben2",
    name: "Panti Asuhan Al-Falah",
    address: "Depok",
    contact: "081234567891",
    description: "20 anak yatim",
  },
  {
    id: "ben3",
    name: "Ibu Siti",
    address: "Bekasi",
    contact: "081234567892",
    description: "Sedang sakit, butuh biaya pengobatan",
  },
];

// ======================== VARIABEL ========================
let campaigns = [];
let beneficiaries = [];
let transactions = [];
let chartInstance = null;

// ======================== LOAD & SAVE ========================
function loadData() {
  const savedCampaigns = localStorage.getItem("irmacare_campaigns");
  campaigns = savedCampaigns
    ? JSON.parse(savedCampaigns)
    : JSON.parse(JSON.stringify(defaultCampaigns));

  const savedBeneficiaries = localStorage.getItem("irmacare_beneficiaries");
  beneficiaries = savedBeneficiaries
    ? JSON.parse(savedBeneficiaries)
    : JSON.parse(JSON.stringify(defaultBeneficiaries));

  const savedTransactions = localStorage.getItem("irmacare_transactions");
  transactions = savedTransactions ? JSON.parse(savedTransactions) : [];
}

function saveAll() {
  localStorage.setItem("irmacare_campaigns", JSON.stringify(campaigns));
  localStorage.setItem("irmacare_beneficiaries", JSON.stringify(beneficiaries));
  localStorage.setItem("irmacare_transactions", JSON.stringify(transactions));
}

function resetAllData() {
  campaigns = JSON.parse(JSON.stringify(defaultCampaigns));
  beneficiaries = JSON.parse(JSON.stringify(defaultBeneficiaries));
  transactions = [];
  saveAll();
}

// ======================== CSS NOTIFICATION FUNCTIONS ========================
function showToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast-item ${type}`;

  let icon = "";
  if (type === "success") icon = '<i class="fas fa-check-circle"></i>';
  else if (type === "error") icon = '<i class="fas fa-exclamation-circle"></i>';
  else icon = '<i class="fas fa-info-circle"></i>';

  toast.innerHTML = `${icon}<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = "toastSlideOut 0.3s ease forwards";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Tambahkan animasi slide out
const style = document.createElement("style");
style.textContent = `
  @keyframes toastSlideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
`;
document.head.appendChild(style);

function showConfirm(title, message, onConfirm, onCancel = null) {
  const modal = document.getElementById("customModal");
  const titleEl = document.getElementById("modalTitle");
  const messageEl = document.getElementById("modalMessage");
  const iconEl = document.getElementById("modalIcon");
  const confirmBtn = document.getElementById("modalConfirmBtn");
  const cancelBtn = document.getElementById("modalCancelBtn");

  titleEl.innerText = title;
  messageEl.innerText = message;
  iconEl.innerHTML = '<i class="fas fa-question-circle"></i>';
  iconEl.style.background = "#fef3c7";
  iconEl.querySelector("i").style.color = "#f39c12";

  modal.classList.add("show");

  const handleConfirm = () => {
    modal.classList.remove("show");
    confirmBtn.removeEventListener("click", handleConfirm);
    cancelBtn.removeEventListener("click", handleCancel);
    if (onConfirm) onConfirm();
  };

  const handleCancel = () => {
    modal.classList.remove("show");
    confirmBtn.removeEventListener("click", handleConfirm);
    cancelBtn.removeEventListener("click", handleCancel);
    if (onCancel) onCancel();
  };

  confirmBtn.addEventListener("click", handleConfirm);
  cancelBtn.addEventListener("click", handleCancel);
}

function showAlert(title, message, type = "info") {
  const modal = document.getElementById("customModal");
  const titleEl = document.getElementById("modalTitle");
  const messageEl = document.getElementById("modalMessage");
  const iconEl = document.getElementById("modalIcon");
  const confirmBtn = document.getElementById("modalConfirmBtn");
  const cancelBtn = document.getElementById("modalCancelBtn");

  titleEl.innerText = title;
  messageEl.innerText = message;

  if (type === "error") {
    iconEl.innerHTML = '<i class="fas fa-times-circle"></i>';
    iconEl.style.background = "#fee2e2";
    iconEl.querySelector("i").style.color = "#e74c3c";
  } else {
    iconEl.innerHTML = '<i class="fas fa-info-circle"></i>';
    iconEl.style.background = "#dbeafe";
    iconEl.querySelector("i").style.color = "#3498db";
  }

  cancelBtn.style.display = "none";
  confirmBtn.innerText = "OK";

  modal.classList.add("show");

  const handleConfirm = () => {
    modal.classList.remove("show");
    confirmBtn.removeEventListener("click", handleConfirm);
    cancelBtn.style.display = "block";
    confirmBtn.innerText = "Ya, Lanjutkan";
  };

  confirmBtn.addEventListener("click", handleConfirm);
}

// ======================== HELPER FUNCTIONS ========================
function formatRupiah(amount) {
  return "Rp " + amount.toLocaleString("id-ID");
}

function getCurrentDateTime() {
  const now = new Date();
  return now.toISOString().slice(0, 19).replace("T", " ");
}

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function getCurrentYearMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}
// ======================== DASHBOARD ========================
function totalIncome() {
  return transactions
    .filter((t) => t.type === "donation")
    .reduce((s, t) => s + t.amount, 0);
}

function totalExpense() {
  return transactions
    .filter((t) => t.type === "distribution")
    .reduce((s, t) => s + t.amount, 0);
}

function getDonorCount() {
  return new Set(
    transactions
      .filter((t) => t.type === "donation")
      .map((t) => t.donorName || "Anonymous"),
  ).size;
}

function updateCampaignCollected() {
  campaigns.forEach((campaign) => {
    const donations = transactions.filter(
      (t) => t.type === "donation" && t.campaignId === campaign.id,
    );
    campaign.collected = donations.reduce((s, t) => s + t.amount, 0);
  });
  saveAll();
}

function updateDashboard() {
  updateCampaignCollected();
  document.getElementById("totalIncome").innerText =
    formatRupiah(totalIncome());
  document.getElementById("totalExpense").innerText =
    formatRupiah(totalExpense());
  document.getElementById("totalBalance").innerText = formatRupiah(
    totalIncome() - totalExpense(),
  );
  document.getElementById("donorCount").innerText = getDonorCount();
  updateChart();
}

function updateChart() {
  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayStr = d.toISOString().slice(0, 10);
    let inc = transactions
      .filter((t) => t.type === "donation" && t.date.startsWith(dayStr))
      .reduce((s, t) => s + t.amount, 0);
    let exp = transactions
      .filter((t) => t.type === "distribution" && t.date.startsWith(dayStr))
      .reduce((s, t) => s + t.amount, 0);
    last7.push({ day: dayStr.slice(5), inc, exp });
  }

  const ctx = document.getElementById("trendChart").getContext("2d");
  if (chartInstance) chartInstance.destroy();
  chartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels: last7.map((d) => d.day),
      datasets: [
        {
          label: "Donasi Masuk",
          data: last7.map((d) => d.inc),
          borderColor: "#2ecc71",
          backgroundColor: "rgba(46,204,113,0.1)",
          tension: 0.3,
          fill: true,
          pointRadius: 4,
          pointBackgroundColor: "#2ecc71",
        },
        {
          label: "Penyaluran",
          data: last7.map((d) => d.exp),
          borderColor: "#e74c3c",
          backgroundColor: "rgba(231,76,60,0.1)",
          tension: 0.3,
          fill: true,
          pointRadius: 4,
          pointBackgroundColor: "#e74c3c",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        y: { ticks: { callback: (v) => "Rp " + v.toLocaleString("id-ID") } },
      },
    },
  });
}

// ======================== CAMPAIGN ========================
function renderCampaigns() {
  const container = document.getElementById("campaignList");
  if (!container) return;

  if (campaigns.length === 0) {
    container.innerHTML =
      '<div style="text-align:center;padding:40px;color:#7f8c8d;">Belum ada campaign. Buat campaign baru!</div>';
    return;
  }

  container.innerHTML = campaigns
    .map((c) => {
      const percent = (c.collected / c.target) * 100;
      const statusBadge =
        c.status === "active"
          ? '<span style="background:#2ecc71;color:white;padding:2px 8px;border-radius:20px;font-size:10px;">AKTIF</span>'
          : '<span style="background:#95a5a6;color:white;padding:2px 8px;border-radius:20px;font-size:10px;">SELESAI</span>';

      return `
      <div class="campaign-item">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px">
          <div><strong style="font-size:16px;">${c.title}</strong><br><small style="color:#7f8c8d;">📍 ${c.location}</small></div>
          ${statusBadge}
        </div>
        <p style="font-size:13px;color:#7f8c8d;margin:12px 0">${c.description}</p>
        <div class="campaign-progress"><div class="campaign-progress-bar" style="width:${Math.min(percent, 100)}%"></div></div>
        <div class="campaign-stats">
          <span>💰 ${formatRupiah(c.collected)}</span>
          <span>🎯 ${formatRupiah(c.target)}</span>
          <span>📊 ${percent.toFixed(1)}%</span>
        </div>
        <div style="margin-top:12px">
          <button class="btn-edit" onclick="editCampaign('${c.id}')"><i class="fas fa-edit"></i> Edit</button>
          <button class="btn-delete" onclick="deleteCampaign('${c.id}')"><i class="fas fa-trash"></i> Hapus</button>
        </div>
      </div>
    `;
    })
    .join("");
}

function updateCampaignSelect() {
  const selects = ["campaignSelect", "distributionCampaign"];
  selects.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.innerHTML =
        '<option value="general">📋 Umum - Kas Kepedulian</option>' +
        campaigns
          .filter((c) => c.status === "active")
          .map((c) => `<option value="${c.id}">📌 ${c.title}</option>`)
          .join("");
    }
  });
}

function openAddCampaign() {
  document.getElementById("campaignModalTitle").innerText =
    "Tambah Campaign Baru";
  document.getElementById("editCampaignId").value = "";
  document.getElementById("campaignTitle").value = "";
  document.getElementById("campaignDesc").value = "";
  document.getElementById("campaignTarget").value = "";
  document.getElementById("campaignLocation").value = "";
  document.getElementById("campaignStatus").value = "active";
  document.getElementById("campaignModal").style.display = "flex";
}

function editCampaign(id) {
  const campaign = campaigns.find((c) => c.id === id);
  if (!campaign) return;
  document.getElementById("campaignModalTitle").innerText = "Edit Campaign";
  document.getElementById("editCampaignId").value = campaign.id;
  document.getElementById("campaignTitle").value = campaign.title;
  document.getElementById("campaignDesc").value = campaign.description;
  document.getElementById("campaignTarget").value = campaign.target;
  document.getElementById("campaignLocation").value = campaign.location;
  document.getElementById("campaignStatus").value = campaign.status;
  document.getElementById("campaignModal").style.display = "flex";
}

function deleteCampaign(id) {
  showConfirm(
    "Hapus Campaign",
    "Apakah Anda yakin ingin menghapus campaign ini?",
    () => {
      campaigns = campaigns.filter((c) => c.id !== id);
      saveAll();
      renderCampaigns();
      updateCampaignSelect();
      updateDashboard();
      showToast("Campaign berhasil dihapus!", "success");
    },
  );
}

function saveCampaign() {
  const editId = document.getElementById("editCampaignId").value;
  const title = document.getElementById("campaignTitle").value;
  const desc = document.getElementById("campaignDesc").value;
  const target = parseInt(document.getElementById("campaignTarget").value);
  const location = document.getElementById("campaignLocation").value;
  const status = document.getElementById("campaignStatus").value;

  if (!title || !desc || !target) {
    showToast("Semua field wajib diisi!", "error");
    return;
  }

  if (editId) {
    const idx = campaigns.findIndex((c) => c.id === editId);
    if (idx !== -1)
      campaigns[idx] = {
        ...campaigns[idx],
        title,
        description: desc,
        target,
        location,
        status,
      };
    showToast("Campaign berhasil diupdate!", "success");
  } else {
    campaigns.push({
      id: Date.now().toString(),
      title,
      description: desc,
      target,
      collected: 0,
      location,
      status,
    });
    showToast("Campaign baru ditambahkan!", "success");
  }

  saveAll();
  document.getElementById("campaignModal").style.display = "none";
  renderCampaigns();
  updateCampaignSelect();
  updateDashboard();
}
// ======================== BENEFICIARIES ========================
function renderBeneficiaries() {
  const container = document.getElementById("beneficiariesList");
  if (!container) return;

  if (beneficiaries.length === 0) {
    container.innerHTML =
      '<div style="text-align:center;padding:40px;color:#7f8c8d;">Belum ada data penerima manfaat. Tambahkan sekarang!</div>';
    return;
  }

  container.innerHTML = beneficiaries
    .map(
      (b) => `
    <div class="beneficiary-item">
      <div>
        <strong>${b.name}</strong><br>
        <small><i class="fas fa-map-marker-alt"></i> ${b.address}</small><br>
        <small><i class="fas fa-phone"></i> ${b.contact || "-"}</small>
        <p style="font-size:12px;color:#7f8c8d;margin-top:4px">${b.description || ""}</p>
      </div>
      <div>
        <button class="btn-edit" onclick="editBeneficiary('${b.id}')"><i class="fas fa-edit"></i> Edit</button>
        <button class="btn-delete" onclick="deleteBeneficiary('${b.id}')"><i class="fas fa-trash"></i> Hapus</button>
      </div>
    </div>
  `,
    )
    .join("");
}

function openAddBeneficiary() {
  document.getElementById("beneficiaryModalTitle").innerText =
    "Tambah Penerima Manfaat";
  document.getElementById("editBeneficiaryId").value = "";
  document.getElementById("beneficiaryName").value = "";
  document.getElementById("beneficiaryAddress").value = "";
  document.getElementById("beneficiaryContact").value = "";
  document.getElementById("beneficiaryDesc").value = "";
  document.getElementById("beneficiaryModal").style.display = "flex";
}

function editBeneficiary(id) {
  const beneficiary = beneficiaries.find((b) => b.id === id);
  if (!beneficiary) return;
  document.getElementById("beneficiaryModalTitle").innerText =
    "Edit Penerima Manfaat";
  document.getElementById("editBeneficiaryId").value = beneficiary.id;
  document.getElementById("beneficiaryName").value = beneficiary.name;
  document.getElementById("beneficiaryAddress").value = beneficiary.address;
  document.getElementById("beneficiaryContact").value =
    beneficiary.contact || "";
  document.getElementById("beneficiaryDesc").value =
    beneficiary.description || "";
  document.getElementById("beneficiaryModal").style.display = "flex";
}

function deleteBeneficiary(id) {
  showConfirm(
    "Hapus Penerima Manfaat",
    "Apakah Anda yakin ingin menghapus data ini?",
    () => {
      beneficiaries = beneficiaries.filter((b) => b.id !== id);
      saveAll();
      renderBeneficiaries();
      showToast("Penerima manfaat berhasil dihapus!", "success");
    },
  );
}

function saveBeneficiary() {
  const editId = document.getElementById("editBeneficiaryId").value;
  const name = document.getElementById("beneficiaryName").value;
  const address = document.getElementById("beneficiaryAddress").value;
  const contact = document.getElementById("beneficiaryContact").value;
  const desc = document.getElementById("beneficiaryDesc").value;

  if (!name || !address) {
    showToast("Nama dan Alamat wajib diisi!", "error");
    return;
  }

  if (editId) {
    const idx = beneficiaries.findIndex((b) => b.id === editId);
    if (idx !== -1)
      beneficiaries[idx] = {
        ...beneficiaries[idx],
        name,
        address,
        contact,
        description: desc,
      };
    showToast("Data berhasil diupdate!", "success");
  } else {
    beneficiaries.push({
      id: Date.now().toString(),
      name,
      address,
      contact,
      description: desc,
    });
    showToast("Penerima manfaat ditambahkan!", "success");
  }

  saveAll();
  document.getElementById("beneficiaryModal").style.display = "none";
  renderBeneficiaries();
}

// ======================== DONATION ========================
function setupDonation() {
  const submitBtn = document.getElementById("submitDonationBtn");
  if (!submitBtn) return;

  submitBtn.addEventListener("click", () => {
    const campaignId = document.getElementById("campaignSelect").value;
    const customAmount = document.getElementById("customAmount").value;
    const donorName = document.getElementById("donorName").value || "Anonymous";
    const donorMessage = document.getElementById("donorMessage").value || "";

    let amount = parseInt(customAmount);
    if (!amount || amount <= 0) {
      showToast("Masukkan nominal donasi yang valid!", "error");
      return;
    }

    const campaign = campaigns.find((c) => c.id === campaignId);
    const campaignName = campaign ? campaign.title : "Umum";

    transactions.push({
      id: Date.now(),
      type: "donation",
      amount,
      description: `Donasi untuk ${campaignName} dari ${donorName}`,
      donorName,
      donorMessage,
      campaignId: campaignId === "general" ? null : campaignId,
      date: getCurrentDateTime(),
    });

    saveAll();
    updateDashboard();
    renderTransactions();
    updateCampaignSelect();
    showToast(
      `Terima kasih ${donorName}! Donasi ${formatRupiah(amount)} berhasil disalurkan.`,
      "success",
    );

    document.getElementById("customAmount").value = "";
    document.getElementById("donorName").value = "";
    document.getElementById("donorMessage").value = "";
  });

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("customAmount").value = btn.dataset.amount;
    });
  });
}

// ======================== DISTRIBUTION ========================
function setupDistribution() {
  const form = document.getElementById("distributionForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const desc = document.getElementById("distributionDesc").value;
    const amount = parseInt(
      document.getElementById("distributionAmount").value,
    );
    const recipient = document.getElementById("distributionRecipient").value;
    const campaignId = document.getElementById("distributionCampaign").value;

    if (!desc || !amount || !recipient) {
      showToast("Semua field wajib diisi!", "error");
      return;
    }

    const campaign = campaigns.find((c) => c.id === campaignId);
    const campaignName = campaign ? campaign.title : "Umum";

    transactions.push({
      id: Date.now(),
      type: "distribution",
      amount,
      description: `${desc} - Penerima: ${recipient} (Campaign: ${campaignName})`,
      recipient,
      campaignId: campaignId === "general" ? null : campaignId,
      date: getCurrentDateTime(),
    });

    saveAll();
    updateDashboard();
    renderTransactions();
    showToast(
      `Penyaluran ${formatRupiah(amount)} berhasil dicatat!`,
      "success",
    );
    form.reset();
  });
} // ======================== TRANSACTIONS ========================
function renderTransactions() {
  const container = document.getElementById("transactionsList");
  if (!container) return;

  if (transactions.length === 0) {
    container.innerHTML =
      '<div style="text-align:center;padding:40px;color:#7f8c8d;">Belum ada transaksi</div>';
    return;
  }

  container.innerHTML = [...transactions]
    .reverse()
    .map(
      (t) => `
    <div class="transaction-item" style="border-left-color: ${t.type === "donation" ? "#2ecc71" : "#e74c3c"}">
      <div>
        <strong style="color:${t.type === "donation" ? "#2ecc71" : "#e74c3c"}">${t.type === "donation" ? "💝 DONASI MASUK" : "📤 PENYALURAN"}</strong><br>
        <small style="color:#7f8c8d;">${t.description}</small><br>
        <small style="color:#95a5a6;">${t.date}</small>
      </div>
      <div style="display:flex;align-items:center;gap:12px">
        <strong style="color:${t.type === "donation" ? "#2ecc71" : "#e74c3c"}">${t.type === "donation" ? "+" : "-"} ${formatRupiah(t.amount)}</strong>
        <button class="delete-btn" onclick="deleteTransaction(${t.id})"><i class="fas fa-trash"></i> Hapus</button>
      </div>
    </div>
  `,
    )
    .join("");
}

function deleteTransaction(id) {
  showConfirm(
    "Hapus Transaksi",
    "Apakah Anda yakin ingin menghapus transaksi ini?",
    () => {
      transactions = transactions.filter((t) => t.id !== id);
      saveAll();
      renderTransactions();
      updateDashboard();
      showToast("Transaksi berhasil dihapus!", "success");
    },
  );
}

function clearAllTransactions() {
  if (transactions.length === 0) {
    showToast("Tidak ada transaksi untuk dihapus!", "info");
    return;
  }

  showConfirm(
    "Hapus Semua Transaksi",
    `Anda akan menghapus ${transactions.length} transaksi. Yakin ingin melanjutkan?`,
    () => {
      transactions = [];
      saveAll();
      renderTransactions();
      updateDashboard();
      showToast("Semua transaksi berhasil dihapus!", "success");
    },
  );
}

// ======================== PDF REPORT ========================
function setupReport() {
  const monthSelect = document.getElementById("monthSelect");
  const months = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  const currentYear = new Date().getFullYear();

  for (let i = 0; i < 12; i++) {
    const option = document.createElement("option");
    option.value = `${currentYear}-${String(i + 1).padStart(2, "0")}`;
    option.text = `${months[i]} ${currentYear}`;
    monthSelect.appendChild(option);
  }
  monthSelect.value = `${currentYear}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;

  document
    .getElementById("printReportBtn")
    .addEventListener("click", generatePDF);
}

async function generatePDF() {
  const monthVal = document.getElementById("monthSelect").value;
  const [year, month] = monthVal.split("-");
  const monthNames = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  const monthName = monthNames[parseInt(month) - 1];

  const filtered = transactions.filter((t) =>
    t.date.startsWith(`${year}-${month}`),
  );
  const incomeTotal = filtered
    .filter((t) => t.type === "donation")
    .reduce((s, t) => s + t.amount, 0);
  const expenseTotal = filtered
    .filter((t) => t.type === "distribution")
    .reduce((s, t) => s + t.amount, 0);
  const balance = incomeTotal - expenseTotal;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  doc.setFontSize(18);
  doc.setTextColor(46, 204, 113);
  doc.text("LAPORAN KAS KEPEDULIAN IRMACARE", 105, 20, { align: "center" });
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text(`Periode: ${monthName} ${year}`, 105, 30, { align: "center" });
  doc.text("IRMACARE - Menebar Kebaikan, Merangkul Sesama", 105, 38, {
    align: "center",
  });
  doc.setFontSize(11);
  doc.text(`Total Donasi Masuk: ${formatRupiah(incomeTotal)}`, 20, 55);
  doc.text(`Total Penyaluran: ${formatRupiah(expenseTotal)}`, 20, 63);
  doc.text(`Saldo Akhir: ${formatRupiah(balance)}`, 20, 71);
  doc.line(20, 78, 190, 78);
  doc.text("Rincian Transaksi:", 20, 88);

  let y = 98;
  filtered.slice(0, 22).forEach((t) => {
    if (y > 270) return;
    doc.text(
      `${t.date.slice(0, 10)} - ${t.type === "donation" ? "Donasi" : "Penyaluran"} - ${t.description.substring(0, 35)} - ${formatRupiah(t.amount)}`,
      20,
      y,
    );
    y += 7;
  });

  y += 15;
  doc.text(`Dicetak: ${getCurrentDateTime()}`, 20, y);
  doc.line(20, y + 10, 190, y + 10);
  doc.text("Mengetahui,", 140, y + 25);
  doc.text("Ketua IRMACARE,", 140, y + 45);
  doc.text("Bendahara,", 20, y + 45);
  doc.text("(_________________)", 140, y + 55);
  doc.text("(_________________)", 20, y + 55);

  doc.save(`Laporan_IRMACARE_${monthName}_${year}.pdf`);
  showToast("Laporan PDF berhasil diunduh!", "success");
}

// ======================== WHATSAPP ========================
function setupWhatsApp() {
  document.getElementById("sendWABtn").addEventListener("click", () => {
    const phone = document.getElementById("waNumber").value.trim();
    const period = document.getElementById("waPeriod").value;

    if (!phone) {
      showToast("Masukkan nomor WhatsApp tujuan!", "error");
      return;
    }

    let cleanNumber = phone.replace(/[^0-9]/g, "");
    if (cleanNumber.startsWith("0"))
      cleanNumber = "62" + cleanNumber.substring(1);
    if (!cleanNumber.startsWith("62")) cleanNumber = "62" + cleanNumber;

    const now = new Date();
    let startDate,
      endDate,
      periodText = "";

    if (period === "today") {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      periodText = "HARI INI";
    } else if (period === "week") {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - now.getDay());
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(now);
      endDate.setDate(now.getDate() + (6 - now.getDay()));
      endDate.setHours(23, 59, 59, 999);
      periodText = "MINGGU INI";
    } else {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      periodText = "BULAN INI";
    }

    const filtered = transactions.filter((t) => {
      const tDate = new Date(t.date);
      return tDate >= startDate && tDate <= endDate;
    });

    const income = filtered
      .filter((t) => t.type === "donation")
      .reduce((s, t) => s + t.amount, 0);
    const expense = filtered
      .filter((t) => t.type === "distribution")
      .reduce((s, t) => s + t.amount, 0);

    let message = `🤝 *LAPORAN KAS KEPEDULIAN IRMACARE*\n📅 Periode: ${periodText}\n🏷️ Menebar Kebaikan, Merangkul Sesama\n━━━━━━━━━━━━━━━━━━━━\n\n`;
    message += `💰 *RINGKASAN KAS*\n├ Donasi Masuk: ${formatRupiah(income)}\n├ Penyaluran: ${formatRupiah(expense)}\n└ Saldo Akhir: ${formatRupiah(income - expense)}\n\n`;
    message += `━━━━━━━━━━━━━━━━━━━━\n📱 *IRMACARE - Kas Kepedulian*\n_Dicetak: ${getCurrentDateTime()}_`;

    window.open(
      `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`,
      "_blank",
    );
    showToast("Membuka WhatsApp... Silakan kirim pesan.", "success");
  });
}
// ======================== RESET DATA ========================
function updateResetStats() {
  const today = getTodayDate();
  const todayDonations = transactions.filter(
    (t) => t.type === "donation" && t.date.startsWith(today),
  );
  const todayDistributions = transactions.filter(
    (t) => t.type === "distribution" && t.date.startsWith(today),
  );

  document.getElementById("todayCount").innerText =
    todayDonations.length + todayDistributions.length;
  document.getElementById("todayIncome").innerText = formatRupiah(
    todayDonations.reduce((s, t) => s + t.amount, 0),
  );
  document.getElementById("todayExpense").innerText = formatRupiah(
    todayDistributions.reduce((s, t) => s + t.amount, 0),
  );
}

function setupReset() {
  const confirmReset = document.getElementById("confirmReset");
  const resetDailyBtn = document.getElementById("resetDailyBtn");
  const confirmResetAll = document.getElementById("confirmResetAll");
  const resetAllBtn = document.getElementById("resetAllBtn");

  if (confirmReset) {
    confirmReset.addEventListener("change", () => {
      resetDailyBtn.disabled = !confirmReset.checked;
    });
  }

  if (resetDailyBtn) {
    resetDailyBtn.addEventListener("click", () => {
      const today = getTodayDate();
      const todayTransactions = transactions.filter((t) =>
        t.date.startsWith(today),
      );

      if (todayTransactions.length === 0) {
        showToast("Tidak ada data kas hari ini yang perlu direset!", "info");
        return;
      }

      showConfirm(
        "Reset Data Hari Ini",
        `Anda akan menghapus ${todayTransactions.length} transaksi hari ini. Yakin ingin melanjutkan?`,
        () => {
          transactions = transactions.filter((t) => !t.date.startsWith(today));
          saveAll();
          updateDashboard();
          renderTransactions();
          updateResetStats();
          showToast("Data kas hari ini berhasil direset!", "success");
          confirmReset.checked = false;
          resetDailyBtn.disabled = true;
        },
      );
    });
  }

  if (confirmResetAll) {
    confirmResetAll.addEventListener("change", () => {
      resetAllBtn.disabled = !confirmResetAll.checked;
    });
  }

  if (resetAllBtn) {
    resetAllBtn.addEventListener("click", () => {
      showConfirm(
        "Reset Semua Data",
        "⚠️ PERINGATAN: Semua data akan dihapus!\n\n- Semua transaksi donasi\n- Semua transaksi penyaluran\n- Semua campaign\n- Semua data penerima manfaat\n\nData TIDAK dapat dikembalikan!\n\nYakin ingin melanjutkan?",
        () => {
          resetAllData();
          updateDashboard();
          renderCampaigns();
          renderBeneficiaries();
          renderTransactions();
          updateCampaignSelect();
          updateResetStats();
          showToast(
            "Semua data berhasil direset! Memulai dari awal.",
            "success",
          );
          confirmResetAll.checked = false;
          resetAllBtn.disabled = true;
        },
      );
    });
  }
}

// ======================== NAVIGATION ========================
function setupNavigation() {
  const navBtns = document.querySelectorAll(".nav-btn");
  const hamburger = document.getElementById("mobileHamburger");
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("overlay");

  if (hamburger) {
    hamburger.addEventListener("click", () => {
      sidebar.classList.add("open");
      overlay.style.display = "block";
    });
  }

  if (overlay) {
    overlay.addEventListener("click", () => {
      sidebar.classList.remove("open");
      overlay.style.display = "none";
    });
  }

  navBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const pageId = `page-${btn.dataset.page}`;
      document
        .querySelectorAll(".page")
        .forEach((p) => p.classList.remove("active"));
      document.getElementById(pageId).classList.add("active");
      navBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      sidebar.classList.remove("open");
      overlay.style.display = "none";

      if (btn.dataset.page === "campaign") renderCampaigns();
      if (btn.dataset.page === "beneficiaries") renderBeneficiaries();
      if (btn.dataset.page === "transactions") renderTransactions();
      if (btn.dataset.page === "dashboard") updateDashboard();
      if (btn.dataset.page === "reset") updateResetStats();
    });
  });
}

function updateClock() {
  const clock = document.getElementById("liveClock");
  if (clock) {
    const update = () => {
      clock.innerText =
        new Date().toLocaleDateString("id-ID") +
        " | " +
        new Date().toLocaleTimeString("id-ID");
    };
    update();
    setInterval(update, 1000);
  }
}

// ======================== INITIALIZATION ========================
document.addEventListener("DOMContentLoaded", () => {
  loadData();
  setupNavigation();
  setupDonation();
  setupDistribution();
  setupReport();
  setupWhatsApp();
  setupReset();
  updateClock();
  updateDashboard();
  renderCampaigns();
  renderBeneficiaries();
  renderTransactions();
  updateCampaignSelect();
  updateResetStats();

  document
    .getElementById("addCampaignBtn")
    ?.addEventListener("click", openAddCampaign);
  document
    .getElementById("addBeneficiaryBtn")
    ?.addEventListener("click", openAddBeneficiary);
  document
    .getElementById("clearAllBtn")
    ?.addEventListener("click", clearAllTransactions);
  document.getElementById("campaignForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    saveCampaign();
  });
  document
    .getElementById("beneficiaryForm")
    ?.addEventListener("submit", (e) => {
      e.preventDefault();
      saveBeneficiary();
    });

  document.querySelectorAll(".modal-close").forEach((close) => {
    close.addEventListener("click", () => {
      document.getElementById("campaignModal").style.display = "none";
      document.getElementById("beneficiaryModal").style.display = "none";
    });
  });

  window.addEventListener("click", (e) => {
    if (e.target === document.getElementById("campaignModal"))
      document.getElementById("campaignModal").style.display = "none";
    if (e.target === document.getElementById("beneficiaryModal"))
      document.getElementById("beneficiaryModal").style.display = "none";
  });
});
