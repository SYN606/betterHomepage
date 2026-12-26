const CURRENT_YEAR = new Date().getFullYear();

export const DORK_CATEGORIES = [
  {
    id: "scope",
    title: "Scope & Site",
    items: [
      { label: "site:", value: "site:", desc: "Search a specific domain or TLD" },
      { label: "intitle:", value: "intitle:", desc: "Keyword must be in title" },
      { label: "allintitle:", value: "allintitle:", desc: "All keywords must be in title" },
      { label: "inurl:", value: "inurl:", desc: "Keyword must be in URL" },
      { label: "allinurl:", value: "allinurl:", desc: "All keywords must be in URL" },
      { label: "intext:", value: "intext:", desc: "Keyword must be in page text" },
    ],
  },
  {
    id: "files",
    title: "Files & Cloud",
    items: [
      { label: "filetype:pdf", value: "filetype:pdf", desc: "PDF documents" },
      { label: "filetype:env", value: 'filetype:env OR filename:".env"', desc: "Exposed dotenv files" },
      { label: "ext:json", value: "ext:json", desc: "JSON data endpoints" },
      { label: "S3 Buckets", value: "site:s3.amazonaws.com", desc: "Public AWS S3 storage" },
      { label: "Google Drive", value: "site:drive.google.com", desc: "Shared Drive folders" },
      { label: "Notion Pages", value: "site:notion.site", desc: "Public Notion databases" },
    ],
  },
  {
    id: "logic",
    title: "Time & Logic",
    items: [
      { label: '"exact phrase"', value: '""', desc: "Match exact phrase" },
      { label: "-exclude", value: "-", desc: "Exclude word from results" },
      { label: "OR", value: " OR ", desc: "Logical OR operator" },
      { label: "AND", value: " AND ", desc: "Logical AND operator" },
      { label: `after:${CURRENT_YEAR - 1}`, value: `after:${CURRENT_YEAR - 1}`, desc: "Results after year/date" },
      { label: `before:${CURRENT_YEAR}`, value: `before:${CURRENT_YEAR}`, desc: "Results before year/date" },
    ],
  },
  {
    id: "dev",
    title: "Dev & Code",
    items: [
      { label: "GitHub Code", value: "site:github.com", desc: "Search GitHub code" },
      { label: "Gist Code", value: "site:gist.github.com", desc: "Search GitHub Gists" },
      { label: "StackOverflow", value: "site:stackoverflow.com", desc: "Search Stack Overflow" },
      { label: "API Keys", value: 'intext:"api_key" OR intext:"apikey"', desc: "Exposed API key patterns" },
      { label: "Pastebin", value: "site:pastebin.com", desc: "Public pastes" },
      { label: "npm package", value: "site:npmjs.com/package", desc: "NPM package registry" },
    ],
  },
  {
    id: "security",
    title: "Security & OSINT",
    items: [
      { label: "Directory Listing", value: 'intitle:"Index of /"', desc: "Open server directory listings" },
      { label: "Admin Login", value: 'intitle:"Admin" inurl:login', desc: "Exposed admin panels" },
      { label: "Config Files", value: "ext:xml OR ext:yaml OR ext:sql", desc: "Config and schema files" },
      { label: "DB Dumps", value: 'filetype:sql "dump"', desc: "Database backup dumps" },
      { label: "Exposed Logs", value: 'filetype:log "error"', desc: "Server log files" },
      { label: "Subdomains", value: "site:*.example.com", desc: "Wildcard subdomain search" },
    ],
  },
];
