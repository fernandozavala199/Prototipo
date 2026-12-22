const searchToggle = document.getElementById("searchToggle");
const searchPanel = document.getElementById("searchPanel");
const searchInput = document.getElementById("searchInput");
const closeSearch = document.getElementById("closeSearch");
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.querySelector(".main-nav");
const modal = document.getElementById("donationModal");
const modalCampaign = document.getElementById("modalCampaign");
const helpModal = document.getElementById("helpModal");
const helpForm = document.getElementById("helpForm");
const helpPhotos = document.getElementById("helpPhotos");
const photoPreview = document.getElementById("photoPreview");
const toast = document.getElementById("toast");
let selectedAmount = null;
let selectedPhotos = [];

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}

searchToggle.addEventListener("click", () => {
  searchPanel.classList.toggle("open");
  if (searchPanel.classList.contains("open")) searchInput.focus();
});

closeSearch.addEventListener("click", () => {
  searchPanel.classList.remove("open");
  searchInput.value = "";
  filterCampaigns();
});

menuToggle.addEventListener("click", () => mainNav.classList.toggle("open"));

document.querySelectorAll("[data-scroll]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(button.dataset.scroll)?.scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".filter.active")?.classList.remove("active");
    button.classList.add("active");
    filterCampaigns();
  });
});

function filterCampaigns() {
  const activeFilter = document.querySelector(".filter.active")?.dataset.filter || "all";
  const query = searchInput.value.trim().toLowerCase();

  document.querySelectorAll(".campaign-card").forEach((card) => {
    const categoryMatch = activeFilter === "all" || card.dataset.category === activeFilter;
    const searchMatch = !query || card.dataset.title.includes(query);
    card.classList.toggle("hidden", !(categoryMatch && searchMatch));
  });
}

searchInput.addEventListener("input", filterCampaigns);

document.querySelectorAll(".donate-button").forEach((button) => {
  button.addEventListener("click", () => {
    modalCampaign.textContent = `Donación para: ${button.dataset.campaign}`;
    const fixedAmount = Number(button.dataset.fixedAmount);
    if (fixedAmount) {
      selectedAmount = fixedAmount;
      document.querySelectorAll(".amount-options button").forEach((item) => {
        item.classList.toggle("selected", Number(item.dataset.amount) === fixedAmount);
      });
    }
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  });
});

document.querySelector(".modal-close").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  selectedAmount = null;
  document.querySelectorAll(".amount-options button").forEach((button) => button.classList.remove("selected"));
  document.getElementById("customAmount").value = "";
}

document.querySelectorAll(".amount-options button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".amount-options button").forEach((item) => item.classList.remove("selected"));
    button.classList.add("selected");
    selectedAmount = Number(button.dataset.amount);
    document.getElementById("customAmount").value = "";
  });
});

document.getElementById("customAmount").addEventListener("input", (event) => {
  selectedAmount = Number(event.target.value);
  document.querySelectorAll(".amount-options button").forEach((button) => button.classList.remove("selected"));
});

document.getElementById("confirmDonation").addEventListener("click", () => {
  if (!selectedAmount || selectedAmount <= 0) {
    showToast("Selecciona un monto para continuar");
    return;
  }
  closeModal();
  showToast(`Gracias por tu intención de donar $${selectedAmount}`);
});

document.getElementById("requestHelp").addEventListener("click", () => {
  helpModal.classList.add("open");
  helpModal.setAttribute("aria-hidden", "false");
});

document.getElementById("closeHelpModal").addEventListener("click", closeHelpModal);
helpModal.addEventListener("click", (event) => {
  if (event.target === helpModal) closeHelpModal();
});

function closeHelpModal() {
  helpModal.classList.remove("open");
  helpModal.setAttribute("aria-hidden", "true");
}

function renderPhotoPreview() {
  photoPreview.replaceChildren();
  selectedPhotos.forEach((file, index) => {
    const figure = document.createElement("figure");
    const image = document.createElement("img");
    const removeButton = document.createElement("button");
    image.src = URL.createObjectURL(file);
    image.alt = `Foto ${index + 1} de la situación`;
    image.addEventListener("load", () => URL.revokeObjectURL(image.src), { once: true });
    removeButton.type = "button";
    removeButton.textContent = "×";
    removeButton.setAttribute("aria-label", `Eliminar foto ${index + 1}`);
    removeButton.addEventListener("click", () => {
      selectedPhotos.splice(index, 1);
      renderPhotoPreview();
    });
    figure.append(image, removeButton);
    photoPreview.append(figure);
  });
}

helpPhotos.addEventListener("change", () => {
  selectedPhotos = [...selectedPhotos, ...Array.from(helpPhotos.files)];
  renderPhotoPreview();
  helpPhotos.value = "";
});

helpForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const situation = document.getElementById("situation").value.trim();
  const needs = document.getElementById("needs").value.trim();
  const losses = document.getElementById("losses").value.trim();

  if (!situation || !needs || !losses) {
    showToast("Completa los tres campos para enviar tu solicitud");
    return;
  }

  closeHelpModal();
  helpForm.reset();
  selectedPhotos = [];
  renderPhotoPreview();
  showToast("Tu solicitud de ayuda fue preparada correctamente");
});

document.getElementById("loginBtn").addEventListener("click", () => {
  showToast("Inicio de sesión próximamente");
});

document.getElementById("backTop").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
    closeHelpModal();
  }
});
