## Packages
(none needed)

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  display: ["var(--font-display)"],
  sans: ["var(--font-sans)"],
}

Auth implementation uses localStorage for JWT ('velvetta_token') and manually injects it into an Authorization header for all API calls.
