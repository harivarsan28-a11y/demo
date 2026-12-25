// Writes database/schema.sql from database/schema.ts:  npm run db:sql
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { adminAuthTable, pageViewsTable, schemaStatements, uploadsTable } from "../../database/schema.js";

const all = [...schemaStatements, uploadsTable, pageViewsTable, adminAuthTable];
const unique = [...new Set(all)];
const out = `-- Portfolio database tables (MySQL 8 / MariaDB 10.4+ / TiDB).\n-- Generated from database/schema.ts by \`npm run db:sql\` in backend/ — edit schema.ts, not this file.\n-- The admin's "Set up database" button runs the same statements, so you rarely need this by hand.\n\n${unique.map((s) => s.trim() + ";").join("\n\n")}\n`;
writeFileSync(join(process.cwd(), "..", "database", "schema.sql"), out);
console.log(`database/schema.sql written (${unique.length} tables)`);
