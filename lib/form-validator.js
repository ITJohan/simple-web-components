customElements.define(
  "form-validator",
  class FormValidator extends HTMLElement {
    get form() {
      const form = this.querySelector("form");
      if (!form) {
        throw new Error(
          "A form element needs to be wrapped inside the form-validator.",
        );
      }
      return form;
    }

    connectedCallback() {
      this.style.display = "contents";
      const form = this.form;
      form.setAttribute("novalidate", true);
      form.addEventListener("submit", (event) => {
        const form = /** @type {HTMLFormElement} */ (event.target)
        if (!form.checkValidity()) {
          event.preventDefault();

          const firstInvalid = form.querySelector(":invalid");
          if (firstInvalid) firstInvalid.focus();
        }
      });
    }
  },
);
