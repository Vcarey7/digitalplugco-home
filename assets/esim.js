(() => {
  const form = document.getElementById("waitlist-form");
  const other = form.querySelector('input[name="destinations"][value="other"]');
  const otherField = document.getElementById("other-field");
  const otherInput = document.getElementById("other-destination");
  const month = document.getElementById("travel-month");
  const email = document.getElementById("email");
  const error = document.getElementById("form-error");
  const submit = document.getElementById("submit");
  const thanks = document.getElementById("thanks");

  const now = new Date();
  for (let i = 0; i < 24; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const value = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
    const option = document.createElement("option");
    option.value = value;
    option.textContent = d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    month.insertBefore(option, month.querySelector('option[value="unsure"]'));
  }

  function syncOther() {
    otherField.hidden = !other.checked;
    otherInput.disabled = !other.checked;
    otherInput.required = other.checked;
  }
  other.addEventListener("change", () => {
    syncOther();
    if (other.checked) otherInput.focus();
  });
  syncOther();
  submit.disabled = false;

  function showError(message, focus) {
    error.textContent = message;
    error.hidden = false;
    if (focus) focus.focus();
  }

  let busy = false;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (busy) return;
    error.hidden = true;
    const destinations = Array.from(form.querySelectorAll('input[name="destinations"]:checked'), el => el.value);
    if (!destinations.length) return showError("Choose at least one destination.", form.querySelector('input[name="destinations"]'));
    const otherValue = other.checked ? otherInput.value.trim() : "";
    if (other.checked && !otherValue) return showError("Enter your other destination.", otherInput);
    if (!month.value) return showError("Choose a travel month, or select Not sure yet.", month);
    const emailValue = email.value.trim();
    if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(emailValue) || emailValue.length > 254) {
      return showError("Enter a valid email address.", email);
    }

    busy = true;
    submit.disabled = true;
    submit.textContent = "Saving…";
    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "omit",
        body: JSON.stringify({
          email: emailValue,
          destinations,
          other_destination: otherValue,
          travel_month: month.value,
          website: document.getElementById("website").value
        })
      });
      let data = {};
      try { data = await response.json(); } catch (_) {}
      if (!response.ok || data.ok !== true) {
        showError(typeof data.detail === "string" ? data.detail : "We couldn't save your signup. Please try again.");
        return;
      }
      form.hidden = true;
      form.reset();
      thanks.hidden = false;
      thanks.focus();
    } catch (_) {
      showError("We couldn't save your signup. Check your connection and try again.");
    } finally {
      busy = false;
      submit.disabled = false;
      submit.textContent = "Join the waitlist";
    }
  });
})();
