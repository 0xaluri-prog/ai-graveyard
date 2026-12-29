import fs from "node:fs";
import path from "node:path";
import { companyDatasetSchema } from "../src/lib/schema";

const DATA_FILE = path.join(process.cwd(), "data", "companies.json");

function main() {
  if (!fs.existsSync(DATA_FILE)) {
    console.error(`Dataset file not found at ${DATA_FILE}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch (err) {
    console.error("Invalid JSON in data/companies.json:", err);
    process.exit(1);
  }

  const result = companyDatasetSchema.safeParse(parsedJson);
  if (!result.success) {
    console.error("Schema validation failed:");
    for (const issue of result.error.issues) {
      console.error(`  - [${issue.path.join(".")}] ${issue.message}`);
    }
    process.exit(1);
  }

  const records = result.data;
  const slugs = new Set<string>();
  const duplicateSlugs: string[] = [];

  for (const record of records) {
    if (slugs.has(record.slug)) {
      duplicateSlugs.push(record.slug);
    }
    slugs.add(record.slug);
  }

  if (duplicateSlugs.length > 0) {
    console.error("Duplicate slugs detected:", duplicateSlugs.join(", "));
    process.exit(1);
  }

  const verifiedCount = records.filter((r) => r.verified).length;
  const unverifiedCount = records.length - verifiedCount;
  const totalCapital = records
    .filter((r) => r.verified && r.total_raised_verified && r.total_raised_usd)
    .reduce((acc, r) => acc + (r.total_raised_usd ?? 0), 0);

  console.log(
    `OK: Validated ${records.length} company records (${verifiedCount} verified, ${unverifiedCount} unverified).`
  );
  console.log(
    `Verified capital logged: $${(totalCapital / 1_000_000_000).toFixed(2)}B across ${records.length} entries.`
  );
}

main();
