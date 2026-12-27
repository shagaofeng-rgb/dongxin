"use client";

import { useRef, useState, type FormEvent } from "react";
import { submitInquiry, trackEvent } from "@/lib/analytics";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_DISPLAY } from "@/lib/contact";

export function useInquirySubmission(formType: "contact" | "quote") {
  const started = useRef(false);
  const pending = useRef(false);
  const previous = useRef<{ fields: string; id?: string }>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  function onFocus() {
    if (started.current) return;
    started.current = true;
    trackEvent("form_started", { formType });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form).entries());
    const fingerprint = JSON.stringify(fields);
    if (previous.current?.fields !== fingerprint) {
      previous.current = { fields: fingerprint, id: globalThis.crypto?.randomUUID?.() };
    }

    pending.current = true;
    setStatus("sending");
    let submitted = false;
    try {
      const response = await submitInquiry(formType, fields, previous.current?.id);
      submitted = response.ok;
    } catch {
      submitted = false;
    } finally {
      pending.current = false;
      if (submitted) {
        form.reset();
        previous.current = null;
        started.current = false;
      }
      setStatus(submitted ? "success" : "error");
    }
  }

  return { status, sending: status === "sending", onFocus, onSubmit };
}

export function InquiryFeedback({ status, quote = false }: { status: string; quote?: boolean }) {
  if (status === "success") {
    return <p className="form-status" role="status">Thank you. Your {quote ? "quote request" : "enquiry"} has been received.</p>;
  }
  if (status === "error") {
    return <div className="form-status form-status-error" role="alert">
      <p>We could not confirm your submission. Your details are still on this page. Try submitting again or contact us directly.</p>
      <p><a href={"tel:" + CONTACT_PHONE}>{CONTACT_PHONE_DISPLAY}</a>{" · "}<a href={"mailto:" + CONTACT_EMAIL}>{CONTACT_EMAIL}</a></p>
    </div>;
  }
  return null;
}
