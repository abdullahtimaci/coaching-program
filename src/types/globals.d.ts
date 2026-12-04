export {};

declare global {
  // Requires the Clerk session token to include public metadata:
  // Dashboard > Sessions > Customize session token: { "metadata": "{{user.public_metadata}}" }
  interface CustomJwtSessionClaims {
    metadata?: { role?: "coach" | "client" | "admin" };
  }
}
