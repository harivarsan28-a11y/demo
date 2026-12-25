import "server-only";

// Tables for the portfolio. Created with "Create tables" on the admin dashboard
// (all statements use IF NOT EXISTS, so running them again is safe).
export const schemaStatements = [
  `CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(200) NOT NULL,
    topic VARCHAR(80) NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_messages_created (created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(160) NOT NULL,
    category VARCHAR(80) NOT NULL,
    sub_category VARCHAR(160) NOT NULL DEFAULT '',
    image VARCHAR(500) NOT NULL DEFAULT '',
    description TEXT NOT NULL,
    full_details TEXT NOT NULL,
    tags JSON NOT NULL,
    live_url VARCHAR(500) NULL,
    github_url VARCHAR(500) NULL,
    sort_order INT NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(160) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    excerpt TEXT NOT NULL,
    date_label VARCHAR(40) NOT NULL,
    read_time VARCHAR(40) NOT NULL DEFAULT '',
    tag VARCHAR(60) NOT NULL DEFAULT '',
    image VARCHAR(500) NOT NULL DEFAULT '',
    content JSON NOT NULL,
    sort_order INT NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS testimonials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quote TEXT NOT NULL,
    name VARCHAR(120) NOT NULL,
    role VARCHAR(160) NOT NULL DEFAULT '',
    rating INT NOT NULL DEFAULT 5,
    sort_order INT NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS timeline (
    id INT AUTO_INCREMENT PRIMARY KEY,
    type ENUM('experience','education') NOT NULL,
    period VARCHAR(60) NOT NULL,
    title VARCHAR(200) NOT NULL,
    subtitle VARCHAR(200) NOT NULL DEFAULT '',
    description TEXT NOT NULL,
    highlights JSON NOT NULL,
    sort_order INT NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS skills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    level INT NOT NULL DEFAULT 80,
    sort_order INT NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS certifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    issuer VARCHAR(160) NOT NULL DEFAULT '',
    year VARCHAR(20) NOT NULL DEFAULT '',
    image VARCHAR(500) NOT NULL DEFAULT '',
    credential_id VARCHAR(120) NOT NULL DEFAULT '',
    link VARCHAR(500) NOT NULL DEFAULT '',
    sort_order INT NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    icon VARCHAR(40) NOT NULL DEFAULT 'Sparkles',
    title VARCHAR(120) NOT NULL,
    description TEXT NOT NULL,
    points JSON NOT NULL,
    sort_order INT NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS plans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    price VARCHAR(40) NOT NULL,
    note VARCHAR(160) NOT NULL DEFAULT '',
    features JSON NOT NULL,
    featured VARCHAR(3) NOT NULL DEFAULT 'no',
    sort_order INT NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS process_steps (
    id INT AUTO_INCREMENT PRIMARY KEY,
    icon VARCHAR(40) NOT NULL DEFAULT 'Sparkles',
    title VARCHAR(80) NOT NULL,
    text TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS tools (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    short VARCHAR(3) NOT NULL,
    color VARCHAR(7) NOT NULL DEFAULT '#64748B',
    note VARCHAR(120) NOT NULL DEFAULT '',
    group_name VARCHAR(40) NOT NULL DEFAULT 'Design',
    sort_order INT NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS settings (
    id TINYINT PRIMARY KEY,
    data JSON NOT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

/** Images uploaded from the admin. Kept in the database so uploads also work on Vercel. */
export const uploadsTable = `CREATE TABLE IF NOT EXISTS uploads (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mime VARCHAR(40) NOT NULL,
    name VARCHAR(200) NOT NULL DEFAULT '',
    size INT NOT NULL DEFAULT 0,
    data MEDIUMBLOB NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;

/** One row per page view. No IP address is stored, only a daily anonymous visitor id. */
export const pageViewsTable = `CREATE TABLE IF NOT EXISTS page_views (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    day DATE NOT NULL,
    path VARCHAR(200) NOT NULL DEFAULT '/',
    referrer VARCHAR(120) NOT NULL DEFAULT '',
    device VARCHAR(12) NOT NULL DEFAULT 'desktop',
    visitor CHAR(16) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_views_day (day),
    INDEX idx_views_day_visitor (day, visitor)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;

/** Holds the admin password hash once it has been changed from the admin. */
export const adminAuthTable = `CREATE TABLE IF NOT EXISTS admin_auth (
    id TINYINT PRIMARY KEY,
    password_hash VARCHAR(255) NOT NULL,
    session_version INT NOT NULL DEFAULT 1,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;

export const contentTables = [
  "projects", "posts", "testimonials", "timeline", "skills", "certifications", "services", "plans", "process_steps", "tools",
] as const;
