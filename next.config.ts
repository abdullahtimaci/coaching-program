import type { NextConfig } from "next";
import { productionEnvProblems } from "./src/lib/prod-env";

// Vercel Production builds stop here if the live settings are missing, so a merge to main can
// never publish the portal in demo mode, with test sign-in, or on the staging database.
// Preview/staging and local builds are not affected. Guide: docs/launch-guide.md.
if (process.env.VERCEL_ENV === "production") {
  const problems = productionEnvProblems(process.env);
  if (problems.length) {
    throw new Error(
      "Production settings are incomplete. Nothing was deployed.\n- " + problems.join("\n- ") +
      "\nSet these in Vercel → Project → Settings → Environment Variables (Production), then redeploy. See docs/launch-guide.md.",
    );
  }
}

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
