const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    primaryNav.classList.toggle("is-open", !isOpen);
  });

  primaryNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      menuToggle.setAttribute("aria-expanded", "false");
      primaryNav.classList.remove("is-open");
    }
  });
}

document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = new Date().getFullYear();
});

const joinForm = document.querySelector("#join-form");
const photoInput = document.querySelector("#member-photo");
const uploadZone = document.querySelector(".upload-zone");
const uploadPreview = document.querySelector("#upload-preview");
const uploadFilename = document.querySelector("#upload-filename");
const formStatus = document.querySelector("#form-status");
const storageKey = "bhadvengers-community-members";

function resizeImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const size = 800;
        const scale = Math.min(size / image.width, size / image.height, 1);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      image.onerror = () => reject(new Error("The selected image could not be read."));
      image.src = reader.result;
    };
    reader.onerror = () => reject(new Error("The selected file could not be read."));
    reader.readAsDataURL(file);
  });
}

function setPhoto(file) {
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    formStatus.textContent = "Please choose a JPG, PNG, or WEBP image.";
    formStatus.className = "form-status is-error";
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    formStatus.textContent = "Your photo is larger than 5 MB.";
    formStatus.className = "form-status is-error";
    return;
  }
  uploadZone.classList.add("has-file");
  uploadFilename.textContent = file.name;
  uploadPreview.hidden = false;
  uploadPreview.src = URL.createObjectURL(file);
  formStatus.textContent = "";
  formStatus.className = "form-status";
}

if (photoInput && uploadZone) {
  photoInput.addEventListener("change", () => setPhoto(photoInput.files[0]));
  ["dragenter", "dragover"].forEach((eventName) => {
    uploadZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      uploadZone.classList.add("is-dragging");
    });
  });
  ["dragleave", "drop"].forEach((eventName) => {
    uploadZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      uploadZone.classList.remove("is-dragging");
    });
  });
  uploadZone.addEventListener("drop", (event) => {
    const file = event.dataTransfer.files[0];
    if (file) {
      const transfer = new DataTransfer();
      transfer.items.add(file);
      photoInput.files = transfer.files;
      setPhoto(file);
    }
  });
}

if (joinForm) {
  joinForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!joinForm.reportValidity()) return;
    const file = photoInput.files[0];
    if (!file) {
      formStatus.textContent = "Choose a portrait before joining.";
      formStatus.className = "form-status is-error";
      return;
    }
    const submitButton = joinForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.firstChild.textContent = "Opening the portal ";
    try {
      const photo = await resizeImage(file);
      const members = JSON.parse(localStorage.getItem(storageKey) || "[]");
      const data = new FormData(joinForm);
      members.push({
        name: data.get("name").trim(),
        alias: data.get("alias").trim(),
        motto: (data.get("motto") || "").trim(),
        photo,
      });
      localStorage.setItem(storageKey, JSON.stringify(members));
      formStatus.innerHTML = 'You are on the roster.<a href="members.html">View the team</a>';
      formStatus.className = "form-status is-success";
      joinForm.reset();
      uploadZone.classList.remove("has-file");
      uploadPreview.hidden = true;
      uploadFilename.textContent = "A clear photo makes a great first impression.";
    } catch (error) {
      formStatus.textContent = error.message || "Your profile could not be saved.";
      formStatus.className = "form-status is-error";
    } finally {
      submitButton.disabled = false;
      submitButton.firstChild.textContent = "Add me to the roster ";
    }
  });
}

const communityRoster = document.querySelector("#community-roster");
const communityMembers = document.querySelector("#community-members");

if (communityRoster && communityMembers) {
  let members = [];
  try {
    members = JSON.parse(localStorage.getItem(storageKey) || "[]");
  } catch (_) {
    members = [];
  }
  if (members.length) {
    communityRoster.hidden = false;
    communityMembers.replaceChildren(...members.map((member, index) => {
      const card = document.createElement("article");
      card.className = "member-card member-community";
      const photo = document.createElement("div");
      photo.className = "member-photo";
      const image = document.createElement("img");
      image.src = member.photo;
      image.alt = `${member.alias} community profile`;
      photo.append(image);

      const number = document.createElement("span");
      number.className = "member-number";
      number.textContent = `BHAD / ${String(index + 4).padStart(3, "0")}`;
      photo.append(number);

      const element = document.createElement("span");
      element.className = "member-element";
      element.textContent = "ALLIANCE";
      photo.append(element);

      const tag = document.createElement("span");
      tag.className = "member-glass-tag";
      tag.textContent = member.name.toUpperCase();
      photo.append(tag);
      card.append(photo);

      const info = document.createElement("div");
      info.className = "member-info";
      const titleRow = document.createElement("div");
      titleRow.className = "member-title-row";
      const alias = document.createElement("h3");
      alias.textContent = member.alias;
      const sigil = document.createElement("span");
      sigil.className = "member-sigil";
      sigil.setAttribute("aria-hidden", "true");
      sigil.textContent = "✳";
      titleRow.append(alias, sigil);
      info.append(titleRow);

      const name = document.createElement("p");
      name.textContent = member.name;
      info.append(name);
      const divider = document.createElement("div");
      divider.className = "member-divider";
      info.append(divider);
      const motto = document.createElement("p");
      motto.className = "member-bio";
      motto.textContent = member.motto || "Joined the team when the doomsday clock began to turn.";
      info.append(motto);
      card.append(info);
      return card;
    }));
  }
}
