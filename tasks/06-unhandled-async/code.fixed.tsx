import { useState } from "react";

interface FormData {
  name: string;
  email: string;
}

// Fixed: Added error handling with try-catch
export function ContactForm() {
  const [formData, setFormData] = useState<FormData>({ name: "", email: "" });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        throw new Error("Failed to submit");
      }

      setSubmitting(false);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setSubmitting(false);
    }
  };

  if (submitted) {
    return <div data-testid="success">Thank you!</div>;
  }

  return (
    <form data-testid="form" onSubmit={handleSubmit}>
      <input
        data-testid="name-input"
        value={formData.name}
        onChange={(e) => setFormData((d) => ({ ...d, name: e.target.value }))}
      />
      <input
        data-testid="email-input"
        value={formData.email}
        onChange={(e) => setFormData((d) => ({ ...d, email: e.target.value }))}
      />
      <button data-testid="submit-btn" type="submit" disabled={submitting}>
        {submitting ? "Sending..." : "Send"}
      </button>
      {error && <div data-testid="error">{error}</div>}
    </form>
  );
}
