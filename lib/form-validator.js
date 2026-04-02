customElements.define('form-validator', class FormValidator extends HTMLElement {
  get form() {
    const form = this.querySelector('form');
    if (!form) {
      throw new Error('A form element needs to be wrapped inside the form-validator.');
    }
    return form
  }

  connectedCallback() {
    const form = this.form;
    form.setAttribute('novalidate', true)
    form.addEventListener('submit', (event) => {
      if (!this.form.checkValidity()) {
        event.preventDefault();

        const firstInvalid = this.form.querySelector(':invalid');
        if (firstInvalid) firstInvalid.focus();
      }
    });
  }
})