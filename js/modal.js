(() => {
  const uploadButtons = Array.from(document.querySelectorAll(".js-upload-claim"));

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === "class") node.className = v;
      else if (k === "html") node.innerHTML = v;
      else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v);
    });
    children.forEach((c) => node.appendChild(typeof c === "string" ? document.createTextNode(c) : c));
    return node;
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => toast.classList.remove("show"), 3200);
  }

  function validateField(input) {
    const wrap = input.closest(".mf-field");
    const msg = wrap?.querySelector(".mf-msg");
    if (!wrap || !msg) return true;

    const val = (input.value || "").trim();
    let ok = true;
    let text = "";

    if (input.hasAttribute("required") && !val) {
      ok = false;
      text = "This field is required.";
    } else if (input.type === "email" && val) {
      ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      text = ok ? "Looks good." : "Please enter a valid email.";
    } else if (input.name === "phone" && val) {
      ok = /^[+0-9()\-\s]{7,}$/.test(val);
      text = ok ? "Looks good." : "Please enter a valid phone number.";
    } else {
      text = ok ? "Looks good." : "Please check this field.";
    }

    wrap.classList.toggle("is-valid", ok);
    wrap.classList.toggle("is-invalid", !ok);
    msg.textContent = text;
    return ok;
  }

  function openModal() {
    const overlay = el("div", { class: "mns-modal-overlay" });
    const modal = el("div", {
      class: "mns-modal",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "Upload a claim",
    });

    const closeBtn = el("button", { class: "mns-modal-close", type: "button", "aria-label": "Close modal" }, ["×"]);

    const content = el("div", { class: "mns-modal-content" });
    content.appendChild(el("div", { class: "mns-modal-title" }, ["Upload a Claim"]));
    content.appendChild(
      el("div", { class: "mns-modal-sub" }, ["Same secure claim form — reviewed within 24 hours."]),
    );

    const form = el("form", { class: "mns-modal-form", novalidate: "true" });
    form.innerHTML = `
      <div class="mf-grid">
        <div class="mf-field">
          <label class="form-label" for="mFullName">Full Name *</label>
          <input id="mFullName" name="fullName" class="form-input" type="text" required />
          <div class="mf-msg field-msg" aria-live="polite"></div>
        </div>
        <div class="mf-field">
          <label class="form-label" for="mCompanyName">Company Name *</label>
          <input id="mCompanyName" name="companyName" class="form-input" type="text" required />
          <div class="mf-msg field-msg" aria-live="polite"></div>
        </div>
        <div class="mf-field">
          <label class="form-label" for="mEmail">Email Address *</label>
          <input id="mEmail" name="email" class="form-input" type="email" required />
          <div class="mf-msg field-msg" aria-live="polite"></div>
        </div>
        <div class="mf-field">
          <label class="form-label" for="mPhone">Phone Number *</label>
          <input id="mPhone" name="phone" class="form-input" type="tel" required />
          <div class="mf-msg field-msg" aria-live="polite"></div>
        </div>
        <div class="mf-field">
          <label class="form-label" for="mAmount">Approx. Claim Amount *</label>
          <input id="mAmount" name="amount" class="form-input" type="text" required />
          <div class="mf-msg field-msg" aria-live="polite"></div>
        </div>
        <div class="mf-field">
          <label class="form-label" for="mDebtorCountry">Debtor Country *</label>
          <select id="mDebtorCountry" name="debtorCountry" class="form-input" required>
            <option value="" selected disabled>Select country</option>
            <option>India</option>
            <option>USA</option>
            <option>UK</option>
            <option>Germany</option>
            <option>UAE</option>
            <option>Singapore</option>
            <option>China</option>
            <option>Brazil</option>
            <option>South Korea</option>
            <option>Other</option>
          </select>
          <div class="mf-msg field-msg" aria-live="polite"></div>
        </div>
        <div class="mf-field full">
          <label class="form-label" for="mDesc">Brief description of the debt case</label>
          <textarea id="mDesc" name="description" class="form-input" rows="3"></textarea>
          <div class="mf-msg field-msg" aria-live="polite"></div>
        </div>
        <div class="mf-field full">
          <label class="form-label" for="mFile">📎 Upload Invoice (optional)</label>
          <label class="file-drop" for="mFile">
            <input id="mFile" name="invoiceFile" type="file" />
            <div class="file-drop-title">Click to upload or drag & drop</div>
            <div class="file-drop-sub">PDF, XLSX, DOCX up to 10MB</div>
          </label>
          <div class="mf-msg field-msg" aria-live="polite"></div>
        </div>
      </div>
      <button class="btn-primary form-submit" type="submit">
        <span class="btn-ico"><i data-lucide="send"></i></span>
        <span class="btn-text">Send My Claim Request →</span>
        <span class="btn-spin" aria-hidden="true"></span>
      </button>
      <div class="form-below">Or call directly: <a href="tel:+919560700251">+91-9560700251</a></div>
      <div class="form-disclaimer">Every case reviewed within 24hrs. No upfront fees required.</div>
    `;

    content.appendChild(form);
    modal.appendChild(closeBtn);
    modal.appendChild(content);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // Lucide re-render for injected icons
    try {
      window.lucide?.createIcons?.();
    } catch {}

    let lastFocus = document.activeElement;
    const focusables = Array.from(
      modal.querySelectorAll("a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])"),
    );
    (focusables[0] || closeBtn).focus();

    function close() {
      overlay.classList.add("closing");
      modal.classList.add("closing");
      window.setTimeout(() => overlay.remove(), 260);
      lastFocus?.focus?.();
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    }

    function onKey(e) {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        const f = focusables.filter((x) => x.offsetParent !== null);
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    closeBtn.addEventListener("click", close);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) close();
    });
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    form.querySelectorAll("input, select, textarea").forEach((input) => {
      input.addEventListener("blur", () => validateField(input));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const inputs = Array.from(form.querySelectorAll("input, select, textarea"));
      const required = inputs.filter((i) => i.hasAttribute("required"));
      const ok = required.every((i) => validateField(i));
      if (!ok) {
        showToast("Please fix the highlighted fields.");
        return;
      }

      const submitBtn = form.querySelector("button[type='submit']");
      submitBtn?.classList.add("is-loading");
      submitBtn?.setAttribute("disabled", "true");

      window.setTimeout(() => {
        content.innerHTML = `
          <div class="mns-success">
            <div class="mns-success-title">✅ Claim Submitted Successfully!</div>
            <div class="mns-success-sub">Our team will contact you within 24 hours.</div>
            <div class="mns-success-sub">📞 If urgent: <a href="tel:+919560700251">+91-9560700251</a></div>
            <button class="btn-primary mns-success-close" type="button">Close</button>
          </div>
        `;
        try {
          window.lucide?.createIcons?.();
        } catch {}
        content.querySelector(".mns-success-close")?.addEventListener("click", close);
      }, 900);
    });
  }

  uploadButtons.forEach((b) => b.addEventListener("click", openModal));
})();

