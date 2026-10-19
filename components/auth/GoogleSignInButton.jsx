"use client";

import Script from "next/script";
import { useRef } from "react";

export default function GoogleSignInButton({ onError, onSuccess }) {
  const buttonRef = useRef(null);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  const initializeGoogle = () => {
    if (!clientId || !window.google?.accounts?.id || !buttonRef.current) {
      return;
    }

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async ({ credential }) => {
        try {
          const response = await fetch("/api/auth/google", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ credential }),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || "Google sign-up failed.");
          onSuccess(data.user);
        } catch (error) {
          onError(error.message || "Google sign-up failed.");
        }
      },
    });


    window.google.accounts.id.renderButton(buttonRef.current, {
      theme: "outline",
      size: "large",
      text: "signup_with",
      shape: "rectangular",
      width: Math.min(buttonRef.current.clientWidth, 360),
    });
  };


  
  return (
    <>
      {clientId ? (
        <>
          <Script
            src="https://accounts.google.com/gsi/client"
            strategy="afterInteractive"
            onLoad={initializeGoogle}
          />
          <div ref={buttonRef} className="flex min-h-10 justify-center" />
        </>
      ) : (
        <button
          type="button"
          onClick={() => onError("Google sign-up is not configured yet.")}
          className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-[#d8d8d8] bg-white text-sm font-medium text-[#222] hover:bg-[#f8f8f8]"
        >
          <span className="font-semibold text-[#4285F4]">G</span>
          Sign up with Google
        </button>
      )}
    </>
  );
}