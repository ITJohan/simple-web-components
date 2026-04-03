customElements.define(
  "request-handler",
  class RequestHandler extends HTMLElement {
    get form() {
      const form = this.querySelector("form");
      if (!form) throw new Error("A form element needs to be wrapped inside the request-handler.");
      return form;
    }

    get errorContainer() {
      // Allows customizing the selector via data-error-target=".my-custom-error"
      const selector = this.dataset.errorTarget || ".server-error";
      return this.querySelector(selector);
    }

    connectedCallback() {
      this.style.display = "contents";
      this.form.addEventListener("submit", this.handleSubmit.bind(this));
    }

    async handleSubmit(event) {
      if (event.defaultPrevented) return;
      event.preventDefault();

      const form = this.form;
      const url = form.action || window.location.href;
      const method = (form.method || "GET").toUpperCase();
      const formData = new FormData(form);

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      this.clearError(); // Clear previous errors on new submission

      try {
        const fetchOptions = { method };
        let fetchUrl = url;

        if (method === "GET") {
          fetchUrl = `${url}?${new URLSearchParams(formData).toString()}`;
        } else {
          fetchOptions.body = formData;
        }

        const response = await fetch(fetchUrl, fetchOptions);

        // 1. Handle Automatic Redirects
        if (response.redirected) {
          window.location.href = response.url;
          return;
        }

        if (response.ok) {
          this.handleSuccess(response);
        } else {
          await this.handleError(response);
        }
      } catch (error) {
        this.handleNetworkError(error);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    }

    handleSuccess(response) {
      const { onSuccess, successUrl } = this.dataset;

      if (onSuccess === "redirect" && successUrl) {
        window.location.href = successUrl;
      } else if (onSuccess === "reset") {
        this.form.reset();
      }

      this.dispatchEvent(new CustomEvent("request-success", { detail: { response } }));
    }

    async handleError(response) {
      // 2. Extract error message from server response
      let errorMessage = `Error: ${response.status} ${response.statusText}`;

      try {
        // Assuming the server might send a helpful text response
        const serverText = await response.text();
        if (serverText) errorMessage = serverText;
      } catch (e) {
        // Fallback to default status text if parsing fails
      }

      this.showError(errorMessage);
      this.dispatchEvent(new CustomEvent("request-error", { detail: { response, errorMessage } }));
    }

    handleNetworkError(error) {
      this.showError("A network error occurred. Please check your connection and try again.");
      console.error("Network error:", error);
      this.dispatchEvent(new CustomEvent("network-error", { detail: { error } }));
    }

    showError(message) {
      const container = this.errorContainer;
      if (container) {
        container.textContent = message;
        container.style.display = "block"; // Or remove 'hidden' attribute
      }
    }

    clearError() {
      const container = this.errorContainer;
      if (container) {
        container.textContent = "";
        container.style.display = "none";
      }
    }
  }
);