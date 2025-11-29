// LittleLemonBookingForm.jsx
// Single-file React component + README + test scaffold for the Little Lemon booking form.
// Built with TailwindCSS utility classes (no Tailwind import here — assume project already has Tailwind configured).
// Usage: place this file in src/components/ and import into your app. See README below for full instructions.

import React, { useState, useRef } from "react";

/**
 * LittleLemonBookingForm
 * - Accessible form for booking tables
 * - Client-side validation
 * - Semantic HTML and responsive layout
 * - Stores booking to localStorage (simulates backend)
 * - Exposes clear ARIA error messages and live region updates
 *
 * Accessibility notes:
 * - Every form control has a label and an id
 * - Error messages are tied to inputs with aria-describedby
 * - Form uses role="form" and a polite live region for success/failure
 * - Keyboard-focusable controls
 */

export default function LittleLemonBookingForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    time: "",
    partySize: 2,
    seating: "indoor",
    requests: "",
    agree: false,
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const liveRegionRef = useRef(null);

  // Basic validation rules
  function validate(values) {
    const errs = {};
    if (!values.name.trim()) errs.name = "Please enter your full name.";

    if (!values.email.trim()) errs.email = "Email is required.";
    else if (!/^\S+@\S+\.\S+$/.test(values.email)) errs.email = "Please enter a valid email address.";

    if (!values.phone.trim()) errs.phone = "Phone number is required.";
    else if (!/^\+?[0-9 \-()]{7,20}$/.test(values.phone)) errs.phone = "Please enter a valid phone number.";

    if (!values.date) errs.date = "Please pick a date.";
    else {
      const selected = new Date(values.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (isNaN(selected.getTime())) errs.date = "Invalid date.";
      else if (selected < today) errs.date = "Booking date cannot be in the past.";
    }

    if (!values.time) errs.time = "Please choose a time.";

    if (!values.partySize || values.partySize < 1) errs.partySize = "Party size must be at least 1.";
    else if (values.partySize > 20) errs.partySize = "For parties larger than 20 please contact the restaurant directly.";

    if (!values.agree) errs.agree = "You must agree to our policies to proceed.";

    return errs;
  }

  function handleChange(e) {
    const { name, type, checked, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSuccessMsg("");
    const validation = validate(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      // move focus to first error field
      const firstErrorKey = Object.keys(validation)[0];
      const el = document.getElementById(firstErrorKey);
      if (el) el.focus();
      return;
    }

    setSubmitting(true);
    try {
      // Simulate saving to backend: save to localStorage with id
      const id = `booking_${Date.now()}`;
      const payload = { id, ...form, createdAt: new Date().toISOString() };

      // Simulated latency
      await new Promise((r) => setTimeout(r, 600));

      const existing = JSON.parse(localStorage.getItem("littleLemonBookings") || "[]");
      existing.push(payload);
      localStorage.setItem("littleLemonBookings", JSON.stringify(existing));

      setSuccessMsg(
        `Thanks, ${form.name.split(" ")[0] || "guest"}! Your booking for ${form.partySize} on ${form.date} at ${form.time} is confirmed.`
      );

      // Announce for screen readers
      if (liveRegionRef.current) {
        liveRegionRef.current.textContent = "Booking submitted successfully.";
      }

      // reset a few fields while keeping contact info
      setForm((prev) => ({ ...prev, date: "", time: "", partySize: 2, requests: "", seating: "indoor" }));
      setErrors({});
    } catch (err) {
      setErrors({ form: "Something went wrong while saving your booking. Please try again." });
      if (liveRegionRef.current) liveRegionRef.current.textContent = "Booking failed.";
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="max-w-3xl mx-auto p-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold">Little Lemon — Book a Table</h1>
        <p className="mt-1 text-sm text-gray-600">Reserve a table quickly and easily. We look forward to serving you!</p>
      </header>

      <form
        onSubmit={handleSubmit}
        aria-labelledby="booking-title"
        role="form"
        className="bg-white shadow-md rounded-lg p-6 grid gap-4"
        noValidate
      >
        {/* global form error */}
        {errors.form && (
          <div className="text-red-700 bg-red-100 p-3 rounded" role="alert">
            {errors.form}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium">
              Full name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              aria-describedby={errors.name ? "name-error" : undefined}
              aria-invalid={!!errors.name}
              required
              className={`mt-1 block w-full rounded-md border px-3 py-2 focus:outline-none focus:ring ${errors.name ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.name && (
              <p id="name-error" className="mt-1 text-xs text-red-600">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              value={form.email}
              onChange={handleChange}
              aria-describedby={errors.email ? "email-error" : undefined}
              aria-invalid={!!errors.email}
              required
              className={`mt-1 block w-full rounded-md border px-3 py-2 focus:outline-none focus:ring ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.email && (
              <p id="email-error" className="mt-1 text-xs text-red-600">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium">
              Phone number
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              value={form.phone}
              onChange={handleChange}
              aria-describedby={errors.phone ? "phone-error" : undefined}
              aria-invalid={!!errors.phone}
              placeholder="e.g. +92 300 1234567"
              required
              className={`mt-1 block w-full rounded-md border px-3 py-2 focus:outline-none focus:ring ${errors.phone ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.phone && (
              <p id="phone-error" className="mt-1 text-xs text-red-600">
                {errors.phone}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="partySize" className="block text-sm font-medium">
              Party size
            </label>
            <select
              id="partySize"
              name="partySize"
              value={form.partySize}
              onChange={handleChange}
              aria-describedby={errors.partySize ? "partySize-error" : undefined}
              aria-invalid={!!errors.partySize}
              className={`mt-1 block w-full rounded-md border px-3 py-2 focus:outline-none focus:ring ${errors.partySize ? 'border-red-500' : 'border-gray-300'}`}
            >
              {[...Array(12)].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
              <option value={13}>13+</option>
            </select>
            {errors.partySize && (
              <p id="partySize-error" className="mt-1 text-xs text-red-600">
                {errors.partySize}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="date" className="block text-sm font-medium">
              Date
            </label>
            <input
              id="date"
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              aria-describedby={errors.date ? "date-error" : undefined}
              aria-invalid={!!errors.date}
              required
              className={`mt-1 block w-full rounded-md border px-3 py-2 focus:outline-none focus:ring ${errors.date ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.date && (
              <p id="date-error" className="mt-1 text-xs text-red-600">
                {errors.date}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="time" className="block text-sm font-medium">
              Time
            </label>
            <input
              id="time"
              name="time"
              type="time"
              value={form.time}
              onChange={handleChange}
              aria-describedby={errors.time ? "time-error" : undefined}
              aria-invalid={!!errors.time}
              required
              className={`mt-1 block w-full rounded-md border px-3 py-2 focus:outline-none focus:ring ${errors.time ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.time && (
              <p id="time-error" className="mt-1 text-xs text-red-600">
                {errors.time}
              </p>
            )}
          </div>
        </div>

        <fieldset className="mt-2">
          <legend className="text-sm font-medium">Seating preference</legend>
          <div className="mt-2 flex gap-4 items-center">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="seating"
                value="indoor"
                checked={form.seating === "indoor"}
                onChange={handleChange}
                id="seating-indoor"
              />
              <span>Indoor</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="seating"
                value="outdoor"
                checked={form.seating === "outdoor"}
                onChange={handleChange}
                id="seating-outdoor"
              />
              <span>Outdoor</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="seating"
                value="either"
                checked={form.seating === "either"}
                onChange={handleChange}
                id="seating-either"
              />
              <span>No preference</span>
            </label>
          </div>
        </fieldset>

        <div>
          <label htmlFor="requests" className="block text-sm font-medium">
            Special requests (allergies, occasion)
          </label>
          <textarea
            id="requests"
            name="requests"
            rows={3}
            value={form.requests}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border px-3 py-2 focus:outline-none focus:ring border-gray-300"
          />
        </div>

        <div className="flex items-start gap-3">
          <input
            id="agree"
            name="agree"
            type="checkbox"
            checked={form.agree}
            onChange={handleChange}
            aria-describedby={errors.agree ? "agree-error" : undefined}
            aria-invalid={!!errors.agree}
            className="mt-1"
          />
          <label htmlFor="agree" className="text-sm">
            I agree to the restaurant's <a href="#" className="underline">booking policies</a> and COVID-19 safety guidance.
          </label>
        </div>
        {errors.agree && (
          <p id="agree-error" className="mt-1 text-xs text-red-600">
            {errors.agree}
          </p>
        )}

        <div className="flex justify-between items-center mt-4">
          <div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-md px-4 py-2 bg-green-600 text-white hover:bg-green-700 focus:outline-none focus:ring"
            >
              {submitting ? "Booking…" : "Confirm booking"}
            </button>

            <button
              type="button"
              onClick={() => {
                setForm({ name: "", email: "", phone: "", date: "", time: "", partySize: 2, seating: "indoor", requests: "", agree: false });
                setErrors({});
                setSuccessMsg("");
              }}
              className="ml-3 px-3 py-2 rounded-md border"
            >
              Reset
            </button>
          </div>

          <div className="text-sm text-gray-600">
            <strong>Tip:</strong> For parties larger than 12, we may contact you to confirm availability.
          </div>
        </div>
      </form>

      <div className="mt-4" aria-live="polite" aria-atomic="true" ref={liveRegionRef} style={{ position: "absolute", left: -9999, top: "auto", width: 1, height: 1, overflow: "hidden" }} />

      {successMsg && (
        <div className="mt-4 bg-green-50 border-l-4 border-green-400 p-4" role="status">
          <p className="font-medium">Booking confirmed</p>
          <p className="mt-1 text-sm text-gray-700">{successMsg}</p>
        </div>
      )}

      <aside className="mt-6 text-xs text-gray-500">
        <p>
          This form includes client-side validation. For production please add server-side validation, rate-limiting and CAPTCHA to prevent abuse.
        </p>
      </aside>
    </section>
  );
}

/*
README (add to your project root as README.md)

# Little Lemon — Booking Form (React)

This repository contains a reusable, accessible booking form component for the Little Lemon restaurant.

## Features
- Accessible markup with ARIA support and keyboard navigation
- Client-side validation and helpful error messages
- Responsive layout (TailwindCSS based)
- Simulated persistence via localStorage
- Reset functionality and inline user feedback

## Running locally
1. Ensure you have Node.js (>=16) and npm/yarn.
2. Create a React app (Vite or CRA) and configure Tailwind (or remove classes if not using Tailwind):
   ```bash
   npm create vite@latest little-lemon --template react
   cd little-lemon
   npm install
   # add Tailwind per Tailwind docs, or adjust classes
   ```
3. Copy `src/components/LittleLemonBookingForm.jsx` into your project and import it in `App.jsx`:
   ```jsx
   import LittleLemonBookingForm from './components/LittleLemonBookingForm';
   function App(){
     return <LittleLemonBookingForm />;
   }
   export default App;
   ```
4. Start dev server:
   ```bash
   npm run dev
   ```

## Tests (recommended)
This project expects Jest + React Testing Library. Example test scaffold is provided below — add it as `src/components/LittleLemonBookingForm.test.jsx` and run `npm test`.

## Git
- Commit often with meaningful messages. Include README, LICENSE, and clear commit history.

## Security & Production
- Add server-side validation, authentication for admin views, rate-limiting, and CAPTCHA.
- Use HTTPS for transmissions. Remove storing PII in localStorage in production.

*/

/*
Test scaffold (paste into src/components/LittleLemonBookingForm.test.jsx)

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import LittleLemonBookingForm from './LittleLemonBookingForm';

describe('LittleLemonBookingForm', () => {
  test('renders and validates required fields', async () => {
    render(<LittleLemonBookingForm />);

    const submit = screen.getByRole('button', { name: /confirm booking/i });
    fireEvent.click(submit);

    expect(await screen.findByText(/please enter your full name/i)).toBeInTheDocument();
    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
  });

  test('submits when form is valid', async () => {
    render(<LittleLemonBookingForm />);
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Asad Khan' } });
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'asad@example.com' } });
    fireEvent.change(screen.getByLabelText(/phone number/i), { target: { value: '+92 300 1234567' } });
    fireEvent.change(screen.getByLabelText(/date/i), { target: { value: '2099-01-01' } });
    fireEvent.change(screen.getByLabelText(/time/i), { target: { value: '19:00' } });
    fireEvent.click(screen.getByLabelText(/i agree/i));

    fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(await screen.findByText(/booking confirmed/i)).toBeInTheDocument();
  });
});

*/
