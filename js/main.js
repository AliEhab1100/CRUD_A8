(function () {
  "use strict";

  let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
  let editingId = null; // id of contact currently being edited (or null)

  const els = {
    addContactBtn: document.getElementById("addContactBtn"),
    addContactModal: document.getElementById("addContactModal"),
    contactForm: document.getElementById("contactForm"),
    modalTitle: document.getElementById("addContactModalLabel"),
    saveContactBtn: document.getElementById("saveContactBtn"),
    updateContactBtn: document.getElementById("updateContactBtn"),
    changePhotoBtn: document.getElementById("changePhotoBtn"),
    photoInput: document.getElementById("photoInput"),
    fullName: document.getElementById("fullName"),
    phoneNumber: document.getElementById("phoneNumber"),
    emailAddress: document.getElementById("emailAddress"),
    address: document.getElementById("address"),
    group: document.getElementById("group"),
    notes: document.getElementById("notes"),
    isFavorite: document.getElementById("isFavorite"),
    isEmergency: document.getElementById("isEmergency"),
    rowData: document.getElementById("rowData"),
    searchInput: document.getElementById("searchInput"),
    totalContacts: document.getElementById("totalContacts"),
    favoritesCount: document.getElementById("favoritesCount"),
    emergencyCount: document.getElementById("emergencyCount"),
    favoritesList: document.getElementById("favoritesList"),
    emergencyList: document.getElementById("emergencyList"),
    contactsCount: document.getElementById("contactsCount"),
  };

  function generateId() {
    return "contact_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
  }

  function getInitials(name) {
    if (!name) return "?";
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    }
    return parts[0] ? parts[0].charAt(0).toUpperCase() : "?";
  }

  const AVATAR_GRADIENTS = [
    "from-blue-500 to-blue-600",
    "from-violet-500 to-purple-600",
    "from-emerald-500 to-teal-600",
    "from-rose-500 to-pink-600",
    "from-amber-500 to-orange-600",
    "from-cyan-500 to-blue-600",
    "from-indigo-500 to-violet-600",
    "from-fuchsia-500 to-pink-600",
  ];

  function getAvatarColor(name) {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
  }

  function getGroupStyle(group) {
    const styles = {
      family: { bg: "bg-blue-100", text: "text-blue-700", border: "border-blue-200" },
      friends: { bg: "bg-green-100", text: "text-green-700", border: "border-green-200" },
      work: { bg: "bg-purple-100", text: "text-purple-700", border: "border-purple-200" },
      school: { bg: "bg-amber-100", text: "text-amber-700", border: "border-amber-200" },
      other: { bg: "bg-gray-100", text: "text-gray-700", border: "border-gray-200" },
    };
    const key = (group || "").toLowerCase().trim();
    return styles[key] || styles.other;
  }

  function save() {
    localStorage.setItem("contacts", JSON.stringify(contacts));
  }

  function findContact(id) {
    return contacts.find((c) => c.id === id) || null;
  }

  function renderContacts(filtered) {
    const list = filtered || contacts;
    const container = els.rowData;
    if (!container) return;

    container.innerHTML = "";

    if (list.length === 0) {
      container.innerHTML =
        '<div class="col-12"><p class="alert alert-danger text-center">No contacts found</p></div>';
      return;
    }

    list.forEach((contact) => {
      const initials = getInitials(contact.name);
      const grad = getAvatarColor(contact.name);
      const groupStyle = getGroupStyle(contact.group);
      const avatarHtml = contact.avatar
        ? `<img src="${contact.avatar}" alt="${contact.name}" />`
        : `<div class="bg-gradient-to-br ${grad}">${initials}</div>`;
      const favIcon = contact.isFavorite
        ? '<i class="fas fa-star"></i>'
        : '<i class="far fa-star"></i>';
      const favCls = contact.isFavorite ? "active" : "";
      const emgIcon = contact.isEmergency
        ? '<i class="fas fa-heart"></i>'
        : '<i class="far fa-heart"></i>';
      const emgCls = contact.isEmergency ? "active" : "";
      const emailBtn = contact.email
        ? `<button class="contact-action email" title="Email" data-email="${escapeHtml(contact.email)}">
             <i class="fas fa-envelope"></i>
           </button>`
        : "";
      const groupTag = contact.group
        ? `<span class="tag ${groupStyle.bg} ${groupStyle.text}">${escapeHtml(contact.group)}</span>`
        : "";
      const emgTag = contact.isEmergency
        ? `<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>`
        : "";

      const card = document.createElement("div");
      card.className = "col-md-6";
      card.innerHTML = `
        <div class="contact-card">
          <div class="contact-header">
            <div class="contact-avatar ${contact.isFavorite ? "favorite" : ""} ${contact.isEmergency ? "emergency" : ""}">
              ${avatarHtml}
            </div>
            <div class="contact-info">
              <h4>${escapeHtml(contact.name)}</h4>
            </div>
          </div>
          <div class="contact-details">
            <div class="contact-detail phone">
              <i class="fas fa-phone"></i>
              <span>${escapeHtml(contact.phone)}</span>
            </div>
            ${contact.email
          ? `<div class="contact-detail email">
                   <i class="fas fa-envelope"></i>
                   <span>${escapeHtml(contact.email)}</span>
                 </div>`
          : ""
        }
            ${contact.address
          ? `<div class="contact-detail address">
                   <i class="fas fa-map-marker-alt"></i>
                   <span>${escapeHtml(contact.address)}</span>
                 </div>`
          : ""
        }
          </div>
          <div class="contact-tags">
            ${groupTag}
            ${emgTag}
          </div>
          <div class="contact-actions">
            <button class="contact-action call" title="Call" data-phone="${escapeHtml(contact.phone)}">
              <i class="fas fa-phone"></i>
            </button>
            ${emailBtn}
            <button class="contact-action favorite ${favCls}" title="Favorite" data-id="${contact.id}">
              ${favIcon}
            </button>
            <button class="contact-action emergency ${emgCls}" title="Emergency" data-id="${contact.id}">
              ${emgIcon}
            </button>
            <button class="contact-action" title="Edit" data-id="${contact.id}">
              <i class="fas fa-edit"></i>
            </button>
            <button class="contact-action delete" title="Delete" data-id="${contact.id}">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      `;
      container.appendChild(card);
    });
  }

  function renderSidebar() {
    const favorites = contacts.filter((c) => c.isFavorite);
    const emergencies = contacts.filter((c) => c.isEmergency);

    // Favorites list
    if (els.favoritesList) {
      els.favoritesList.innerHTML = "";
      if (favorites.length === 0) {
        els.favoritesList.innerHTML =
          '<div class="sidebar-contact-card"><p class="text-muted text-center flex-grow-1">No favorites yet</p></div>';
      } else {
        favorites.forEach((c) => {
          const item = document.createElement("div");
          item.className = "sidebar-contact-card";
          const initials = getInitials(c.name);
          const grad = getAvatarColor(c.name);
          const avatarHtml = c.avatar
            ? `<img src="${c.avatar}" alt="${c.name}" />`
            : `<div class="bg-gradient-to-br ${grad}">${initials}</div>`;
          item.innerHTML = `
            <div class="sidebar-contact-avatar" style="background: ${getAvatarGradientBg(c.name)}">
              ${avatarHtml}
            </div>
            <div class="sidebar-contact-info">
              <h5>${escapeHtml(c.name)}</h5>
              <p>${escapeHtml(c.phone)}</p>
            </div>
            <button class="sidebar-call-btn favorites-call" title="Call" data-phone="${escapeHtml(c.phone)}">
              <i class="fas fa-phone"></i>
            </button>
          `;
          els.favoritesList.appendChild(item);
        });
      }
    }

    // Emergency list
    if (els.emergencyList) {
      els.emergencyList.innerHTML = "";
      if (emergencies.length === 0) {
        els.emergencyList.innerHTML =
          '<div class="sidebar-contact-card"><p class="text-muted text-center flex-grow-1">No emergency contacts</p></div>';
      } else {
        emergencies.forEach((c) => {
          const item = document.createElement("div");
          item.className = "sidebar-contact-card";
          const initials = getInitials(c.name);
          const grad = getAvatarColor(c.name);
          const avatarHtml = c.avatar
            ? `<img src="${c.avatar}" alt="${c.name}" />`
            : `<div class="bg-gradient-to-br ${grad}">${initials}</div>`;
          item.innerHTML = `
            <div class="sidebar-contact-avatar" style="background: ${getAvatarGradientBg(c.name)}">
              ${avatarHtml}
            </div>
            <div class="sidebar-contact-info">
              <h5>${escapeHtml(c.name)}</h5>
              <p>${escapeHtml(c.phone)}</p>
            </div>
            <button class="sidebar-call-btn emergency-call" title="Call" data-phone="${escapeHtml(c.phone)}">
              <i class="fas fa-phone"></i>
            </button>
          `;
          els.emergencyList.appendChild(item);
        });
      }
    }
  }

  function getAvatarGradientBg(name) {
    const map = {
      blue: "#3b82f6",
      violet: "#6366f1",
      emerald: "#10b981",
      rose: "#f43f5e",
      amber: "#f59e0b",
      cyan: "#06b6d4",
      indigo: "#4f46e5",
      fuchsia: "#d946ef",
    };
    const grad = getAvatarColor(name);
    const key = grad.replace("from-", "").split(" ")[0];
    return map[key] || map.blue;
  }

  function updateStats() {
    const total = contacts.length;
    const favs = contacts.filter((c) => c.isFavorite).length;
    const emgs = contacts.filter((c) => c.isEmergency).length;

    if (els.totalContacts) els.totalContacts.textContent = total;
    if (els.favoritesCount) els.favoritesCount.textContent = favs;
    if (els.emergencyCount) els.emergencyCount.textContent = emgs;
    if (els.contactsCount) els.contactsCount.textContent = total;
  }

  function render(filtered) {
    renderContacts(filtered);
    renderSidebar();
    updateStats();
  }

  function openAddModal() {
    editingId = null;
    if (els.modalTitle) els.modalTitle.textContent = "Add New Contact";
    if (els.contactForm) els.contactForm.reset();
    if (els.saveContactBtn) els.saveContactBtn.classList.remove("d-none");
    if (els.updateContactBtn) els.updateContactBtn.classList.add("d-none");
    if (els.photoInput) els.photoInput.value = "";
    const preview = els.addContactModal.querySelector(".contact-photo-preview");
    if (preview) {
      preview.innerHTML = '<i class="fas fa-user"></i>';
    }
    const modal = new bootstrap.Modal(els.addContactModal);
    modal.show();
  }

  function openEditModal(id) {
    const contact = findContact(id);
    if (!contact) return;
    editingId = id;
    if (els.modalTitle) els.modalTitle.textContent = "Edit Contact";
    if (els.fullName) els.fullName.value = contact.name || "";
    if (els.phoneNumber) els.phoneNumber.value = contact.phone || "";
    if (els.emailAddress) els.emailAddress.value = contact.email || "";
    if (els.address) els.address.value = contact.address || "";
    if (els.group) els.group.value = contact.group || "";
    if (els.notes) els.notes.value = contact.notes || "";
    if (els.isFavorite) els.isFavorite.checked = !!contact.isFavorite;
    if (els.isEmergency) els.isEmergency.checked = !!contact.isEmergency;
    if (els.photoInput) els.photoInput.value = "";
    const preview = els.addContactModal.querySelector(".contact-photo-preview");
    if (preview) {
      if (contact.avatar) {
        preview.innerHTML = `<img src="${escapeHtml(contact.avatar)}" alt="Avatar" />`;
      } else {
        preview.innerHTML = '<i class="fas fa-user"></i>';
      }
    }
    if (els.saveContactBtn) els.saveContactBtn.classList.add("d-none");
    if (els.updateContactBtn) els.updateContactBtn.classList.remove("d-none");
    const modal = new bootstrap.Modal(els.addContactModal);
    modal.show();
  }

  function closeModal() {
    const modal = bootstrap.Modal.getInstance(els.addContactModal);
    if (modal) modal.hide();
  }

  function resetFormState() {
    editingId = null;
    if (els.contactForm) els.contactForm.reset();
    if (els.saveContactBtn) els.saveContactBtn.classList.remove("d-none");
    if (els.updateContactBtn) els.updateContactBtn.classList.add("d-none");
    if (els.photoInput) els.photoInput.value = "";
    const preview = els.addContactModal.querySelector(".contact-photo-preview");
    if (preview) {
      preview.innerHTML = '<i class="fas fa-user"></i>';
    }
  }

  function validateForm(name, phone, email) {
    const nameRe = /^[a-zA-Z\u0600-\u06FF\s]{2,50}$/;
    const phoneRe = /^(\+20|0020|20)?0?1[0125][0-9]{8}$/;
    const emailRe = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

    if (!name) {
      Swal.fire({ icon: "error", title: "Missing Name", text: "Please enter a name for the contact!" });
      return false;
    }
    if (!nameRe.test(name)) {
      Swal.fire({ icon: "error", title: "Invalid Name", text: "Name should contain only letters and spaces (2-50 characters)" });
      return false;
    }
    if (!phone) {
      Swal.fire({ icon: "error", title: "Missing Phone", text: "Please enter a phone number!" });
      return false;
    }
    if (!phoneRe.test(phone)) {
      Swal.fire({ icon: "error", title: "Invalid Phone", text: "Please enter a valid Egyptian phone number (e.g., 01012345678 or +201012345678)" });
      return false;
    }

    const normalized = phone.replace(/[\s\-\(\)\+]/g, "");
    const dup = contacts.find((c) => {
      if (editingId && c.id === editingId) return false;
      return c.phone.replace(/[\s\-\(\)\+]/g, "") === normalized;
    });
    if (dup) {
      Swal.fire({ icon: "error", title: "Duplicate Phone Number", text: "A contact with this phone number already exists: " + dup.name });
      return false;
    }
    if (email && !emailRe.test(email)) {
      Swal.fire({ icon: "error", title: "Invalid Email", text: "Please enter a valid email address" });
      return false;
    }
    return true;
  }

  function saveContact() {
    const name = els.fullName ? els.fullName.value.trim() : "";
    const phone = els.phoneNumber ? els.phoneNumber.value.trim() : "";
    const email = els.emailAddress ? els.emailAddress.value.trim() : "";
    const address = els.address ? els.address.value.trim() : "";
    const notes = els.notes ? els.notes.value.trim() : "";
    const group = els.group ? els.group.value : "";
    const isFavorite = els.isFavorite ? els.isFavorite.checked : false;
    const isEmergency = els.isEmergency ? els.isEmergency.checked : false;

    if (!validateForm(name, phone, email)) return;

    let avatar = "";
    if (window.__pendingAvatar) {
      avatar = window.__pendingAvatar;
      window.__pendingAvatar = null;
    } else if (editingId) {
      const existing = findContact(editingId);
      avatar = existing ? existing.avatar : "";
    }

    const contactData = {
      name,
      phone,
      email,
      address,
      notes,
      group,
      avatar,
      isFavorite,
      isEmergency,
    };

    if (editingId) {
      const idx = contacts.findIndex((c) => c.id === editingId);
      if (idx !== -1) {
        contacts[idx] = { ...contacts[idx], ...contactData, id: editingId };
        save();
        Swal.fire({ icon: "success", title: "Updated!", text: "Contact has been updated successfully.", timer: 1500, showConfirmButton: false });
      }
    } else {
      const newContact = {
        id: generateId(),
        ...contactData,
        createdAt: new Date().toISOString(),
      };
      contacts.push(newContact);
      save();
      Swal.fire({ icon: "success", title: "Added!", text: "Contact has been added successfully.", timer: 1500, showConfirmButton: false });
    }

    closeModal();
    resetFormState();
    render();
  }

  function deleteContact(id) {
    const contact = findContact(id);
    if (!contact) return;
    Swal.fire({
      title: "Delete Contact?",
      text: "Are you sure you want to delete " + contact.name + "? This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) {
        contacts = contacts.filter((c) => c.id !== id);
        save();
        render();
        Swal.fire({ icon: "success", title: "Deleted!", text: "Contact has been deleted.", timer: 1500, showConfirmButton: false });
      }
    });
  }

  function toggleFavorite(id) {
    const contact = findContact(id);
    if (!contact) return;
    contact.isFavorite = !contact.isFavorite;
    save();
    render();
  }

  function toggleEmergency(id) {
    const contact = findContact(id);
    if (!contact) return;
    contact.isEmergency = !contact.isEmergency;
    save();
    render();
  }

  function callContact(phone) {
    if (!phone) {
      Swal.fire({ icon: "warning", title: "No Phone", text: "This contact does not have a phone number." });
      return;
    }
    window.location.href = "tel:" + phone;
  }

  function emailContact(email) {
    if (!email) {
      Swal.fire({ icon: "warning", title: "No Email", text: "This contact does not have an email address." });
      return;
    }
    window.location.href = "mailto:" + email;
  }

  function escapeHtml(text) {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  function init() {

    if (els.addContactBtn) {
      els.addContactBtn.addEventListener("click", openAddModal);
    }

    if (els.saveContactBtn) {
      els.saveContactBtn.addEventListener("click", saveContact);
    }

    if (els.updateContactBtn) {
      els.updateContactBtn.addEventListener("click", saveContact);
    }

    els.addContactModal.addEventListener("hidden.bs.modal", resetFormState);

    if (els.changePhotoBtn && els.photoInput) {
      els.changePhotoBtn.addEventListener("click", () => els.photoInput.click());
    }

    if (els.photoInput) {
      els.photoInput.addEventListener("change", function () {
        const file = this.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
          const dataUrl = e.target.result;
          const preview = els.addContactModal.querySelector(".contact-photo-preview");
          if (preview) {
            preview.innerHTML = `<img src="${dataUrl}" alt="Avatar" />`;
          }

          window.__pendingAvatar = dataUrl;
        };
        reader.readAsDataURL(file);
      });
    }

    if (els.searchInput) {
      els.searchInput.addEventListener("input", function () {
        const term = this.value.trim().toLowerCase();
        if (!term) {
          render();
          return;
        }
        const filtered = contacts.filter((c) =>
          (c.name || "").toLowerCase().includes(term) ||
          (c.phone || "").toLowerCase().includes(term) ||
          (c.email || "").toLowerCase().includes(term)
        );
        render(filtered);
      });
    }

    if (els.rowData) {
      els.rowData.addEventListener("click", function (e) {
        const btn = e.target.closest("button");
        if (!btn) return;
        const id = btn.dataset.id;

        if (btn.classList.contains("call")) {
          callContact(btn.dataset.phone);
        } else if (btn.classList.contains("email")) {
          emailContact(btn.dataset.email);
        } else if (btn.classList.contains("favorite")) {
          e.preventDefault();
          toggleFavorite(id);
        } else if (btn.classList.contains("emergency")) {
          e.preventDefault();
          toggleEmergency(id);
        } else if (btn.classList.contains("delete")) {
          e.preventDefault();
          deleteContact(id);
        } else if (!btn.classList.contains("call") && !btn.classList.contains("email") && !btn.classList.contains("delete")) {
          
          if (!btn.classList.contains("favorite") && !btn.classList.contains("emergency")) {
            e.preventDefault();
            openEditModal(id);
          }
        }
      });
    }

    [els.favoritesList, els.emergencyList].forEach((list) => {
      if (!list) return;
      list.addEventListener("click", function (e) {
        const btn = e.target.closest(".sidebar-call-btn");
        if (!btn) return;
        callContact(btn.dataset.phone);
      });
    });
  }


  window.toggleFavorite = toggleFavorite;
  window.toggleEmergency = toggleEmergency;
  window.openEditModal = openEditModal;
  window.deleteContact = deleteContact;
  window.callContact = callContact;
  window.emailContact = emailContact;


  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      render();
      init();
    });
  } else {
    render();
    init();
  }
})();
