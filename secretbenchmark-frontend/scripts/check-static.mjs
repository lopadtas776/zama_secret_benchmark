import * as fs from "fs";
import * as path from "path";

const errors = [];

function checkFile(filePath, checks) {
  if (!fs.existsSync(filePath)) {
    return;
  }

  const content = fs.readFileSync(filePath, "utf-8");

  checks.forEach(({ pattern, message }) => {
    if (pattern.test(content)) {
      errors.push(`${filePath}: ${message}`);
    }
  });
}

function checkDirectory(dirPath, checks, extensions = [".ts", ".tsx", ".js", ".jsx"]) {
  if (!fs.existsSync(dirPath)) {
    return;
  }

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      // Skip node_modules and .next
      if (entry.name === "node_modules" || entry.name === ".next" || entry.name === "out") {
        continue;
      }
      checkDirectory(fullPath, checks, extensions);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name);
      if (extensions.includes(ext)) {
        checkFile(fullPath, checks);
      }
    }
  }
}

// Define checks
const staticChecks = [
  {
    pattern: /getServerSideProps|getStaticProps/,
    message: "Found getServerSideProps or getStaticProps (SSR/ISR not allowed)",
  },
  {
    pattern: /export\s+(const\s+)?runtime\s*=\s*['"]edge['"]/,
    message: "Found Edge runtime (not allowed)",
  },
  {
    pattern: /from\s+['"]next\/headers['"]/,
    message: "Found next/headers import (not allowed)",
  },
  {
    pattern: /from\s+['"]next\/cookies['"]/,
    message: "Found next/cookies import (not allowed)",
  },
  {
    pattern: /from\s+['"]server-only['"]/,
    message: "Found server-only import (not allowed)",
  },
  {
    pattern: /dynamic\s*=\s*['"]force-dynamic['"]/,
    message: "Found force-dynamic (not allowed)",
  },
];

// Check app directory for API routes
const appDir = path.resolve("./app");
if (fs.existsSync(appDir)) {
  const apiDir = path.join(appDir, "api");
  if (fs.existsSync(apiDir)) {
    errors.push("Found app/api directory (API routes not allowed)");
  }
}

// Check pages directory for API routes
const pagesDir = path.resolve("./pages");
if (fs.existsSync(pagesDir)) {
  const apiDir = path.join(pagesDir, "api");
  if (fs.existsSync(apiDir)) {
    errors.push("Found pages/api directory (API routes not allowed)");
  }
}

// Check for dynamic routes without generateStaticParams
const appRoutes = path.join(appDir, "**", "[*]");
// This is a simplified check - in practice, we'd need to check each dynamic route
// For now, we'll check files that match the pattern

// Check all TypeScript/JavaScript files
checkDirectory("./app", staticChecks);
checkDirectory("./components", staticChecks);
checkDirectory("./hooks", staticChecks);

// Check next.config.ts
const nextConfigPath = path.resolve("./next.config.ts");
if (fs.existsSync(nextConfigPath)) {
  const configContent = fs.readFileSync(nextConfigPath, "utf-8");
  if (!configContent.includes("output: 'export'")) {
    errors.push("next.config.ts: Missing 'output: \\'export\\'' (required for static export)");
  }
  if (!configContent.includes("images:") || !configContent.includes("unoptimized: true")) {
    errors.push("next.config.ts: Missing 'images.unoptimized: true' (required for static export)");
  }
  if (!configContent.includes("trailingSlash: true")) {
    errors.push("next.config.ts: Missing 'trailingSlash: true' (required for static export)");
  }
}

// Report results
if (errors.length > 0) {
  console.error("\n❌ Static export check failed!\n");
  errors.forEach((error) => {
    console.error(`  - ${error}`);
  });
  console.error("\n");
  process.exit(1);
} else {
  console.log("✅ Static export check passed!");
}

