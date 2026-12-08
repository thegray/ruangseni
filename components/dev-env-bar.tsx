// Vercel hosts only dev now (VERCEL is set there), so this never shows on prod.
// Inline styles: the Payload admin does not load the site's Tailwind CSS.
export function DevEnvBar() {
  if (!process.env.VERCEL) return null;
  return (
    <p
      style={{
        margin: 0,
        width: "100%",
        padding: "8px 0",
        background: "#dc2626",
        color: "#fff",
        textAlign: "center",
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
      }}
    >
      Dev env
    </p>
  );
}

// Payload admin provider: wraps every admin page, the login page included (the header slot skips it).
export function DevEnvAdminBar({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DevEnvBar />
      {children}
    </>
  );
}
