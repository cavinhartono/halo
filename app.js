"use strict";

const DATA_URL = "./data/projects.json";
const MAX_DISPLAY = 3;

const projectListEl = document.getElementById("project-list");
const projectCounterEl = document.getElementById("project-counter");
const currentYearEl = document.getElementById("current-year");

/**
 * Mengambil seluruh data proyek dari file JSON lokal.
 */
async function fetchProjects(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }
  return response.json();
}

/**
 * Mengambil N proyek terakhir dan mengurutkannya dari yang paling baru.
 */
function getLatestProjects(projects, limit) {
  if (!Array.isArray(projects)) return [];
  return projects.slice(-limit).reverse();
}

/**
 * Membangun satu elemen kartu proyek secara aman tanpa innerHTML mentah.
 */
function createProjectCard(project, index) {
  const article = document.createElement("article");
  article.className = "project-card";

  // Baris atas: nomor urut & kategori
  const topRow = document.createElement("div");
  topRow.className = "project-card__top";

  const indexLabel = document.createElement("span");
  indexLabel.className = "project-card__index";
  indexLabel.textContent = String(index + 1).padStart(2, "0");

  const badge = document.createElement("span");
  badge.className = "project-card__badge";
  badge.textContent = `${project.category} · ${project.year}`;

  topRow.append(indexLabel, badge);

  // Judul & deskripsi
  const title = document.createElement("h3");
  title.className = "project-card__title";
  title.textContent = project.title;

  const desc = document.createElement("p");
  desc.className = "project-card__desc";
  desc.textContent = project.description;

  // Baris bawah: tech stack & tautan
  const footerRow = document.createElement("div");
  footerRow.className = "project-card__footer";

  const techList = document.createElement("ul");
  techList.className = "tech-list";
  (project.techStack || []).forEach((tech) => {
    const li = document.createElement("li");
    li.textContent = tech;
    techList.appendChild(li);
  });

  const actions = document.createElement("div");
  actions.className = "project-card__actions";

  if (project.demoUrl) {
    const demoLink = document.createElement("a");
    demoLink.href = project.demoUrl;
    demoLink.target = "_blank";
    demoLink.rel = "noopener noreferrer";
    demoLink.textContent = "Live Demo ↗";
    actions.appendChild(demoLink);
  }

  if (project.repoUrl) {
    const repoLink = document.createElement("a");
    repoLink.href = project.repoUrl;
    repoLink.target = "_blank";
    repoLink.rel = "noopener noreferrer";
    repoLink.textContent = "Kode ↗";
    actions.appendChild(repoLink);
  }

  footerRow.append(techList, actions);
  article.append(topRow, title, desc, footerRow);

  return article;
}

/**
 * Menampilkan pesan status jika data kosong atau gagal dimuat.
 */
function renderStatusMessage(message) {
  projectListEl.innerHTML = "";
  const box = document.createElement("div");
  box.className = "status-box";
  box.textContent = message;
  projectListEl.appendChild(box);
}

/**
 * Inisialisasi aplikasi saat halaman siap.
 */
async function initPortfolio() {
  if (currentYearEl) {
    currentYearEl.textContent = new Date().getFullYear();
  }

  try {
    const allProjects = await fetchProjects(DATA_URL);
    const latestProjects = getLatestProjects(allProjects, MAX_DISPLAY);

    if (latestProjects.length === 0) {
      projectCounterEl.textContent = "0 proyek";
      renderStatusMessage(
        "Belum ada proyek atau tugas yang ditambahkan di data/projects.json.",
      );
      return;
    }

    projectCounterEl.textContent = `Menampilkan ${latestProjects.length} dari ${allProjects.length} arsip`;

    const fragment = document.createDocumentFragment();
    latestProjects.forEach((project, idx) => {
      fragment.appendChild(createProjectCard(project, idx));
    });

    projectListEl.innerHTML = "";
    projectListEl.appendChild(fragment);
  } catch (error) {
    console.error("Gagal memuat projects.json:", error);
    projectCounterEl.textContent = "Gagal memuat";
    renderStatusMessage(
      "Data JSON tidak dapat dibaca. Jika membuka di laptop, jalankan lewat ekstensi Live Server (bukan double-click file HTML), atau buka langsung lewat link GitHub Pages / Netlify.",
    );
  }
}

document.addEventListener("DOMContentLoaded", initPortfolio);
