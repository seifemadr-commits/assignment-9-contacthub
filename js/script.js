var overlay = document.getElementById("overlay");
var modalTitle = document.getElementById("modalTitle");
var photoPreview = document.getElementById("photoPreview");
var photoInput = document.getElementById("photoInput");
var nameInput = document.getElementById("nameInput");
var phoneInput = document.getElementById("phoneInput");
var emailInput = document.getElementById("emailInput");
var addressInput = document.getElementById("addressInput");
var groupInput = document.getElementById("groupInput");
var notesInput = document.getElementById("notesInput");
var favInput = document.getElementById("favInput");
var emInput = document.getElementById("emInput");
var searchInput = document.getElementById("searchInput");
var contactsList = document.getElementById("contactsList");
var favList = document.getElementById("favList");
var emList = document.getElementById("emList");

var contacts = [];
var editIndex = -1;
var photoData = "";

var regex = {
  name: /^[a-zA-Z؀-ۿ ]{2,50}$/,
  phone: /^(\+2)?01[0125][0-9]{8}$/,
  email: /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/
};

if (localStorage.getItem("contacts") != null) {
  contacts = JSON.parse(localStorage.getItem("contacts"));
}

displayAll();

function saveToStorage() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}

function displayAll() {
  displayContacts();
  displaySide();
  updateCounts();
}

function getColor(name) {
  return "av-" + ((name.charCodeAt(0) % 6) + 1);
}

function avatarHTML(contact) {
  if (contact.photo) {
    return '<img src="' + contact.photo + '" alt="' + contact.name + '">';
  }
  return contact.name.trim().charAt(0).toUpperCase();
}

function displayContacts() {
  var term = searchInput.value.trim().toLowerCase();
  var box = "";

  for (var i = 0; i < contacts.length; i++) {
    var c = contacts[i];

    if (
      !c.name.toLowerCase().includes(term) &&
      !c.phone.includes(term) &&
      !c.email.toLowerCase().includes(term)
    ) {
      continue;
    }

    var badges = "";
    if (c.favorite) {
      badges += '<span class="badge star"><i class="fa-solid fa-star"></i></span>';
    }
    if (c.emergency) {
      badges += '<span class="badge heart"><i class="fa-solid fa-heart-pulse"></i></span>';
    }

    var email = "";
    if (c.email) {
      email = '<div class="info"><span class="i-purple"><i class="fa-solid fa-envelope"></i></span>' + c.email + "</div>";
    }

    var address = "";
    if (c.address) {
      address = '<div class="info"><span class="i-green"><i class="fa-solid fa-location-dot"></i></span>' + c.address + "</div>";
    }

    var tags = "";
    if (c.group) {
      tags += '<span class="tag tag-group">' + c.group + "</span>";
    }
    if (c.emergency) {
      tags += '<span class="tag tag-em"><i class="fa-solid fa-heart-pulse"></i> Emergency</span>';
    }

    var mailBtn = "";
    if (c.email) {
      mailBtn = '<a class="act mail" href="mailto:' + c.email + '" title="Email"><i class="fa-solid fa-envelope"></i></a>';
    }

    box += `
      <div class="card">
        <div class="card-top">
          <div class="person">
            <div class="avatar ${getColor(c.name)}">${avatarHTML(c)}${badges}</div>
            <div>
              <h4>${c.name}</h4>
              <div class="info"><span class="i-blue"><i class="fa-solid fa-phone"></i></span>${c.phone}</div>
            </div>
          </div>
          ${email}
          ${address}
          <div class="tags">${tags}</div>
        </div>
        <div class="card-actions">
          <a class="act call" href="tel:${c.phone}" title="Call"><i class="fa-solid fa-phone"></i></a>
          ${mailBtn}
          <button class="act fav push ${c.favorite ? "on" : ""}" onclick="toggleFavorite(${i})" title="Favorite">
            <i class="${c.favorite ? "fa-solid" : "fa-regular"} fa-star"></i>
          </button>
          <button class="act em ${c.emergency ? "on" : ""}" onclick="toggleEmergency(${i})" title="Emergency">
            <i class="${c.emergency ? "fa-solid fa-heart-pulse" : "fa-regular fa-heart"}"></i>
          </button>
          <button class="act" onclick="editContact(${i})" title="Edit"><i class="fa-solid fa-pen"></i></button>
          <button class="act del" onclick="deleteContact(${i})" title="Delete"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>`;
  }

  if (box == "") {
    var title = contacts.length == 0 ? "No contacts found" : "No matching contacts";
    var text = contacts.length == 0 ? 'Click "Add Contact" to get started' : "Try another name, phone or email";
    box = `
      <div class="empty">
        <div class="empty-icon"><i class="fa-solid fa-address-book"></i></div>
        <h4>${title}</h4>
        <p>${text}</p>
      </div>`;
  }

  contactsList.innerHTML = box;
}

function displaySide() {
  var favBox = "";
  var emBox = "";

  for (var i = 0; i < contacts.length; i++) {
    var c = contacts[i];
    var item = `
      <div class="side-item">
        <div class="avatar ${getColor(c.name)}">${avatarHTML(c)}</div>
        <div>
          <h5>${c.name}</h5>
          <p>${c.phone}</p>
        </div>`;

    if (c.favorite) {
      favBox += item + `<a class="act call" href="tel:${c.phone}"><i class="fa-solid fa-phone"></i></a></div>`;
    }
    if (c.emergency) {
      emBox += item + `<a class="act red" href="tel:${c.phone}"><i class="fa-solid fa-phone"></i></a></div>`;
    }
  }

  favList.innerHTML = favBox || '<p class="side-empty">No favorites yet</p>';
  emList.innerHTML = emBox || '<p class="side-empty">No emergency contacts</p>';
}

function updateCounts() {
  var fav = 0;
  var em = 0;
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].favorite) fav++;
    if (contacts[i].emergency) em++;
  }
  document.getElementById("totalCount").innerHTML = contacts.length;
  document.getElementById("subCount").innerHTML = contacts.length;
  document.getElementById("favCount").innerHTML = fav;
  document.getElementById("emCount").innerHTML = em;
}

function openModal() {
  overlay.classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  overlay.classList.remove("show");
  document.body.style.overflow = "";
  clearForm();
}

function clearForm() {
  nameInput.value = "";
  phoneInput.value = "";
  emailInput.value = "";
  addressInput.value = "";
  groupInput.value = "";
  notesInput.value = "";
  favInput.checked = false;
  emInput.checked = false;
  photoInput.value = "";
  photoData = "";
  photoPreview.innerHTML = '<i class="fa-solid fa-user"></i>';
  editIndex = -1;
  modalTitle.innerHTML = "Add New Contact";

  var inputs = [nameInput, phoneInput, emailInput];
  for (var i = 0; i < inputs.length; i++) {
    inputs[i].classList.remove("valid", "invalid");
  }
  var errors = document.querySelectorAll(".error");
  for (var j = 0; j < errors.length; j++) {
    errors[j].classList.remove("show");
  }
}

function validateInput(input, type, required) {
  var value = input.value.trim();
  var error = document.getElementById(type + "Error");

  if (value == "" && !required) {
    input.classList.remove("valid", "invalid");
    error.classList.remove("show");
    return true;
  }

  if (regex[type].test(value)) {
    input.classList.add("valid");
    input.classList.remove("invalid");
    error.classList.remove("show");
    return true;
  } else {
    input.classList.add("invalid");
    input.classList.remove("valid");
    error.classList.add("show");
    return false;
  }
}

nameInput.addEventListener("input", function () {
  validateInput(nameInput, "name", true);
});

phoneInput.addEventListener("input", function () {
  validateInput(phoneInput, "phone", true);
});

emailInput.addEventListener("input", function () {
  validateInput(emailInput, "email", false);
});

photoInput.addEventListener("change", function () {
  var file = photoInput.files[0];
  if (!file) return;

  var reader = new FileReader();
  reader.onload = function () {
    var img = new Image();
    img.onload = function () {
      var canvas = document.createElement("canvas");
      var size = 200;
      canvas.width = size;
      canvas.height = size;
      var side = Math.min(img.width, img.height);
      canvas.getContext("2d").drawImage(
        img,
        (img.width - side) / 2,
        (img.height - side) / 2,
        side,
        side,
        0,
        0,
        size,
        size
      );
      photoData = canvas.toDataURL("image/jpeg", 0.8);
      photoPreview.innerHTML = '<img src="' + photoData + '" alt="Photo">';
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});

function saveContact() {
  var nameOk = validateInput(nameInput, "name", true);
  var phoneOk = validateInput(phoneInput, "phone", true);
  var emailOk = validateInput(emailInput, "email", false);

  if (!nameOk || !phoneOk || !emailOk) {
    Swal.fire({
      icon: "error",
      title: "Invalid Data",
      text: "Please fix the highlighted fields first.",
      confirmButtonColor: "#7c3aed"
    });
    return;
  }

  var phone = phoneInput.value.trim();
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].phone == phone && i != editIndex) {
      Swal.fire({
        icon: "error",
        title: "Duplicate Phone Number",
        text: "A contact with this phone number already exists: " + contacts[i].name,
        confirmButtonColor: "#7c3aed"
      });
      return;
    }
  }

  var contact = {
    name: nameInput.value.trim(),
    phone: phone,
    email: emailInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value,
    notes: notesInput.value.trim(),
    favorite: favInput.checked,
    emergency: emInput.checked,
    photo: photoData
  };

  var message;
  if (editIndex == -1) {
    contacts.push(contact);
    message = { title: "Added!", text: "Contact has been added successfully." };
  } else {
    contacts[editIndex] = contact;
    message = { title: "Updated!", text: "Contact has been updated successfully." };
  }

  saveToStorage();
  displayAll();
  closeModal();

  Swal.fire({
    icon: "success",
    title: message.title,
    text: message.text,
    showConfirmButton: false,
    timer: 1500
  });
}

function editContact(index) {
  clearForm();
  var c = contacts[index];
  editIndex = index;

  nameInput.value = c.name;
  phoneInput.value = c.phone;
  emailInput.value = c.email;
  addressInput.value = c.address;
  groupInput.value = c.group;
  notesInput.value = c.notes;
  favInput.checked = c.favorite;
  emInput.checked = c.emergency;
  photoData = c.photo;
  if (c.photo) {
    photoPreview.innerHTML = '<img src="' + c.photo + '" alt="Photo">';
  }

  modalTitle.innerHTML = "Edit Contact";
  openModal();
}

function deleteContact(index) {
  Swal.fire({
    icon: "warning",
    title: "Delete Contact?",
    text: "Are you sure you want to delete " + contacts[index].name + "? This action cannot be undone.",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#6b7280",
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel"
  }).then(function (result) {
    if (result.isConfirmed) {
      contacts.splice(index, 1);
      saveToStorage();
      displayAll();
      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Contact has been deleted.",
        showConfirmButton: false,
        timer: 1500
      });
    }
  });
}

function toggleFavorite(index) {
  contacts[index].favorite = !contacts[index].favorite;
  saveToStorage();
  displayAll();
}

function toggleEmergency(index) {
  contacts[index].emergency = !contacts[index].emergency;
  saveToStorage();
  displayAll();
}

document.getElementById("openAdd").addEventListener("click", function () {
  clearForm();
  openModal();
});

document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelBtn").addEventListener("click", closeModal);
document.getElementById("saveBtn").addEventListener("click", saveContact);

overlay.addEventListener("click", function (e) {
  if (e.target == overlay) {
    closeModal();
  }
});

document.addEventListener("keydown", function (e) {
  if (e.key == "Escape" && overlay.classList.contains("show")) {
    closeModal();
  }
});

searchInput.addEventListener("input", displayContacts);
