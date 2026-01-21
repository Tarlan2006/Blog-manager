const API_BASE = "/blogs";
const blogList = document.getElementById("blog-list");
const refreshBtn = document.getElementById("refresh-button");
const statusEl = document.getElementById("status");

const createForm = document.getElementById("create-form");
const createTitle = document.getElementById("create-title");
const createAuthor = document.getElementById("create-author");
const createContent = document.getElementById("create-content");

const updateForm = document.getElementById("update-form");
const updateTitle = document.getElementById("update-title");
const updateAuthor = document.getElementById("update-author");
const updateContent = document.getElementById("update-content");
const updateSubmit = document.getElementById("update-submit");
const cancelEdit = document.getElementById("cancel-edit");
const editingChip = document.getElementById("editing-chip");

let editingId = null;

function showStatus(message, type = "info") {
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.dataset.type = type;
  statusEl.classList.add("visible");
  clearTimeout(statusEl.hideTimer);
  statusEl.hideTimer = setTimeout(() => statusEl.classList.remove("visible"), 2800);
}

function setEditing(blog) {
  if (!blog) {
    editingId = null;
    if (editingChip) editingChip.textContent = "No post selected";
    if (updateForm) updateForm.reset();

    [updateTitle, updateAuthor, updateContent, updateSubmit, cancelEdit].forEach((el) => {
      if (!el) return;
      el.disabled = true;
      el.placeholder = "Select a blog to edit";
    });
    return;
  }

  editingId = blog._id;
  if (editingChip) editingChip.textContent = `Editing: ${blog.title}`;

  if (updateTitle) updateTitle.value = blog.title || "";
  if (updateAuthor) updateAuthor.value = blog.author || "";
  if (updateContent) updateContent.value = blog.content || "";

  [updateTitle, updateAuthor, updateContent, updateSubmit, cancelEdit].forEach((el) => {
    if (!el) return;
    el.disabled = false;
    el.placeholder = "";
  });
}

function blogCard(blog) {
  const created = new Date(blog.createdAt || Date.now()).toLocaleString();
  const content = blog.content || "";
  const excerpt = content.length > 140 ? content.slice(0, 140) + "..." : content || "No content";

  // IMPORTANT: return must be on same line as the template string
  return `
    <article class="blog-card" data-id="${blog._id}">
      <header>
        <div>
          <p class="eyebrow">${blog.author || "Anonymous"}</p>
          <h3>${blog.title || ""}</h3>
        </div>
        <span class="timestamp">${created}</span>
      </header>
      <p class="body">${excerpt}</p>
      <div class="card-actions">
        <button class="button button-danger delete-btn" data-id="${blog._id}">Delete</button>
      </div>
    </article>
  `;
}

async function loadBlogs() {
  if (!blogList) return;

  blogList.innerHTML = "<p class='muted'>Loading blogs...</p>";
  try {
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error("Unable to load blogs");

    const blogs = await res.json();
    if (!Array.isArray(blogs) || blogs.length === 0) {
      blogList.innerHTML = "<p class='muted'>No blogs yet. Create your first post above.</p>";
      return;
    }

    blogList.innerHTML = blogs.map(blogCard).join("");
  } catch (err) {
    blogList.innerHTML = `<p class='error'>${err.message}</p>`;
  }
}

if (createForm) {
  createForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const payload = {
      title: createTitle?.value.trim() || "",
      author: createAuthor?.value.trim() || "",
      content: createContent?.value.trim() || "",
    };

    if (!payload.title || !payload.content) {
      showStatus("Title and content are required", "error");
      return;
    }

    try {
      const res = await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to create blog");

      createForm.reset();
      showStatus("Blog created", "success");
      await loadBlogs();
    } catch (err) {
      showStatus(err.message, "error");
    }
  });
}

if (updateForm) {
  updateForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!editingId) return;

    const payload = {
      title: updateTitle?.value.trim() || "",
      author: updateAuthor?.value.trim() || "",
      content: updateContent?.value.trim() || "",
    };

    if (!payload.title || !payload.content) {
      showStatus("Title and content are required", "error");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to update blog");

      setEditing(null);
      showStatus("Blog updated", "success");
      await loadBlogs();
    } catch (err) {
      showStatus(err.message, "error");
    }
  });
}

if (cancelEdit) cancelEdit.addEventListener("click", () => setEditing(null));

if (blogList) {
  blogList.addEventListener("click", async (event) => {
    const card = event.target.closest(".blog-card");
    if (!card) return;

    const { id } = card.dataset;

    if (event.target.classList.contains("delete-btn")) {
      const confirmed = confirm("Delete this blog?");
      if (!confirmed) return;

      try {
        const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete blog");

        showStatus("Blog deleted", "success");
        if (editingId === id) setEditing(null);
        await loadBlogs();
      } catch (err) {
        showStatus(err.message, "error");
      }
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/${id}`);
      if (!res.ok) throw new Error("Failed to load blog");
      const blog = await res.json();
      setEditing(blog);
    } catch (err) {
      showStatus(err.message, "error");
    }
  });
}

if (refreshBtn) refreshBtn.addEventListener("click", loadBlogs);

loadBlogs().then(() => setEditing(null));
