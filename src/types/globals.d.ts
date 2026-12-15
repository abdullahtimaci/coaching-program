export {};

declare global {
  // Requires the Clerk session token to include public metadata:
  // Dashboard > Sessions > Customize session token: { "metadata": "{{user.public_metadata}}" }
  // Set on invited clients by the invitation (see clients/actions.ts).
  interface UserPublicMetadata {
    role?: "coach" | "client" | "admin";
    clientRecordId?: string;
  }

  interface CustomJwtSessionClaims {
    metadata?: { role?: "coach" | "client" | "admin" };
  }
}
