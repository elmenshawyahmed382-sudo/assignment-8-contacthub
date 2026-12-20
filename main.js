var contacts = JSON.parse(localStorage.getItem("contacts")) || [];
var editId = null;

var modal = new bootstrap.Modal(document.getElementById("contactModal"));
var nameInput = document.getElementById("nameInput");
var phoneInput = document.getElementById("phoneInput");
var emailInput = document.getElementById("emailInput");
var addressInput = document.getElementById("addressInput");
var groupInput = document.getElementById("groupInput");
var notesInput = document.getElementById("notesInput");
var favInput = document.getElementById("favInput");
var emgInput = document.getElementById("emgInput");
var searchInput = document.getElementById("searchInput");

var list = document.getElementById("contactsList");
var favList = document.getElementById("favList");
var emgList = document.getElementById("emgList");

// Regex
var nameRegex = /^[A-Za-z\u0600-\u06FF\s]{3,30}$/;
var phoneRegex = /^(010|011|012|015)[0-9]{8}$/;
var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

var colors = [
  "linear-gradient(135deg,#8b5cf6,#6d28d9)",
  "linear-gradient(135deg,#3b82f6,#2563eb)",
  "linear-gradient(135deg,#10b981,#059669)",
  "linear-gradient(135deg,#f59e0b,#ea580c)",
  "linear-gradient(135deg,#ec4899,#db2777)",
];

function saveToStorage() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}

function escapeHTML(str) {
  var div = document.createElement("div");
  div.textContent = str || "";
  return div.innerHTML;
}

function findIndexById(id) {
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].id === id) {
      return i;
    }
  }
  return -1;
}

function getAvatar(c) {
  var bg = colors[c.id % colors.length];
  return (
    '<div class="avatar" style="background:' + bg + '">' +
    escapeHTML(c.name.charAt(0).toUpperCase()) +
    "</div>"
  );
}

function getMiniItem(c) {
  return (
    '<div class="mini-item">' +
    getAvatar(c) +
    '<div class="mini-info">' +
    '<b class="text-truncate">' + escapeHTML(c.name) + "</b>" +
    "<small>" + escapeHTML(c.phone) + "</small>" +
    "</div>" +
    '<a href="tel:' + c.phone + '" class="icon-btn call"><i class="fa-solid fa-phone"></i></a>' +
    "</div>"
  );
}

function display() {
  var term = searchInput.value.trim().toLowerCase();

  var mainHTML = "";
  var favHTML = "";
  var emgHTML = "";
  var favCount = 0;
  var emgCount = 0;
  var matchCount = 0;

  for (var i = 0; i < contacts.length; i++) {
    var c = contacts[i];

    // Sidebar lists (ignore search)
    if (c.fav) {
      favCount++;
      favHTML += getMiniItem(c);
    }
    if (c.emg) {
      emgCount++;
      emgHTML += getMiniItem(c);
    }

    var matched =
      c.name.toLowerCase().includes(term) ||
      c.phone.includes(term) ||
      c.email.toLowerCase().includes(term);

    if (matched) {
      matchCount++;

      var emailPart = "";
      var mailBtn = "";
      if (c.email !== "") {
        emailPart =
          '<small class="text-truncate"><i class="fa-solid fa-envelope me-1"></i>' +
          escapeHTML(c.email) + "</small>";
        mailBtn =
          '<a href="mailto:' + c.email + '" class="icon-btn mail"><i class="fa-solid fa-envelope"></i></a>';
      }

      var addressPart = "";
      if (c.address !== "") {
        addressPart =
          '<small class="text-truncate"><i class="fa-solid fa-location-dot me-1"></i>' +
          escapeHTML(c.address) + "</small>";
      }

      var groupPart = "";
      if (c.group !== "") {
        groupPart = '<span class="group-badge">' + escapeHTML(c.group) + "</span>";
      }

      var favClass = c.fav ? "active" : "";
      var emgClass = c.emg ? "active" : "";

      mainHTML +=
        '<div class="contact-card">' +
        getAvatar(c) +
        '<div class="contact-info">' +
        '<h5 class="text-truncate">' + escapeHTML(c.name) + "</h5>" +
        '<small><i class="fa-solid fa-phone me-1"></i>' + escapeHTML(c.phone) + "</small>" +
        emailPart +
        addressPart +
        groupPart +
        "</div>" +
        '<div class="actions">' +
        '<a href="tel:' + c.phone + '" class="icon-btn call"><i class="fa-solid fa-phone"></i></a>' +
        mailBtn +
        '<button class="icon-btn fav ' + favClass + '" onclick="toggleFav(' + c.id + ')"><i class="fa-solid fa-star"></i></button>' +
        '<button class="icon-btn emg ' + emgClass + '" onclick="toggleEmg(' + c.id + ')"><img src="shield-heart-solid-full.jpg" class="icon icon-dark" alt=""></button>' +
        '<button class="icon-btn" onclick="openEdit(' + c.id + ')"><i class="fa-solid fa-pen"></i></button>' +
        '<button class="icon-btn del" onclick="deleteContact(' + c.id + ')"><i class="fa-solid fa-trash"></i></button>' +
        "</div>" +
        "</div>";
    }
  }

  // Stats
  document.getElementById("totalCount").textContent = contacts.length;
  document.getElementById("subCount").textContent = contacts.length;
  document.getElementById("favCount").textContent = favCount;
  document.getElementById("emgCount").textContent = emgCount;

  if (matchCount === 0) {
    mainHTML =
      '<div class="empty-state">' +
      '<div class="empty-icon"><i class="fa-solid fa-address-book"></i></div>' +
      "<h5>No contacts found</h5>" +
      '<p>Click "Add Contact" to get started</p>' +
      "</div>";
  }
  list.innerHTML = mainHTML;

  favList.innerHTML = favCount > 0 ? favHTML : '<div class="side-empty">No favorites yet</div>';
  emgList.innerHTML = emgCount > 0 ? emgHTML : '<div class="side-empty">No emergency contacts</div>';
}

function clearForm() {
  nameInput.value = "";
  phoneInput.value = "";
  emailInput.value = "";
  addressInput.value = "";
  groupInput.value = "";
  notesInput.value = "";
  favInput.checked = false;
  emgInput.checked = false;

  nameInput.classList.remove("is-invalid", "is-valid");
  phoneInput.classList.remove("is-invalid", "is-valid");
  emailInput.classList.remove("is-invalid", "is-valid");
}

function setValidity(input, isValid) {
  if (isValid) {
    input.classList.remove("is-invalid");
    input.classList.add("is-valid");
  } else {
    input.classList.remove("is-valid");
    input.classList.add("is-invalid");
  }
  return isValid;
}

function isPhoneDuplicate(phone) {
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].phone === phone && contacts[i].id !== editId) {
      return true;
    }
  }
  return false;
}

function validate() {
  var phone = phoneInput.value.trim();
  var email = emailInput.value.trim();

  var nameOk = setValidity(nameInput, nameRegex.test(nameInput.value.trim()));

  var duplicate = isPhoneDuplicate(phone);
  document.getElementById("phoneError").textContent = duplicate
    ? "This phone number already exists."
    : "Enter a valid number (010/011/012/015 + 8 digits).";
  var phoneOk = setValidity(phoneInput, phoneRegex.test(phone) && !duplicate);

  var emailOk = true;
  if (email !== "") {
    emailOk = setValidity(emailInput, emailRegex.test(email));
  } else {
    emailInput.classList.remove("is-invalid", "is-valid");
  }

  return nameOk && phoneOk && emailOk;
}

document.getElementById("addBtn").addEventListener("click", function () {
  editId = null;
  clearForm();
  document.getElementById("modalTitle").textContent = "Add New Contact";
  modal.show();
});

function openEdit(id) {
  var index = findIndexById(id);
  var c = contacts[index];

  editId = id;
  clearForm();

  nameInput.value = c.name;
  phoneInput.value = c.phone;
  emailInput.value = c.email;
  addressInput.value = c.address;
  groupInput.value = c.group;
  notesInput.value = c.notes;
  favInput.checked = c.fav;
  emgInput.checked = c.emg;

  document.getElementById("modalTitle").textContent = "Update Contact";
  modal.show();
}

document.getElementById("saveBtn").addEventListener("click", function () {
  if (!validate()) {
    return;
  }

  var wasEdit = editId !== null;

  if (wasEdit) {
    var index = findIndexById(editId);
    contacts[index].name = nameInput.value.trim();
    contacts[index].phone = phoneInput.value.trim();
    contacts[index].email = emailInput.value.trim();
    contacts[index].address = addressInput.value.trim();
    contacts[index].group = groupInput.value;
    contacts[index].notes = notesInput.value.trim();
    contacts[index].fav = favInput.checked;
    contacts[index].emg = emgInput.checked;
  } else {
    var contact = {
      id: Date.now(),
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim(),
      email: emailInput.value.trim(),
      address: addressInput.value.trim(),
      group: groupInput.value,
      notes: notesInput.value.trim(),
      fav: favInput.checked,
      emg: emgInput.checked,
    };
    contacts.push(contact);
  }

  saveToStorage();
  display();
  modal.hide();

  Swal.fire({
    icon: "success",
    title: wasEdit ? "Contact Updated!" : "Contact Added!",
    timer: 1500,
    showConfirmButton: false,
  });
});

function deleteContact(id) {
  Swal.fire({
    title: "Are you sure?",
    text: "Do you really want to delete this contact?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#dc3545",
    confirmButtonText: "Yes, delete it",
  }).then(function (result) {
    if (result.isConfirmed) {
      var index = findIndexById(id);
      contacts.splice(index, 1);
      saveToStorage();
      display();
      Swal.fire({
        icon: "success",
        title: "Deleted!",
        timer: 1200,
        showConfirmButton: false,
      });
    }
  });
}

/* ---------- Favorites / Emergency ---------- */
function toggleFav(id) {
  var index = findIndexById(id);
  contacts[index].fav = !contacts[index].fav;
  saveToStorage();
  display();
}

function toggleEmg(id) {
  var index = findIndexById(id);
  contacts[index].emg = !contacts[index].emg;
  saveToStorage();
  display();
}

searchInput.addEventListener("input", display);

display();