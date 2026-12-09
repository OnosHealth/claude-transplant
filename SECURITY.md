# Security

Report a vulnerability privately, never in a public issue, through the advisory form:

https://github.com/vitaliyhayda/claude-transplant/security/advisories/new

Expect a reply within a week.

Local moves make no network calls. Legacy menubar configurations ask `https://registry.npmjs.org` for the latest version at launch and every 6 hours, without account or machine details; this fork's installer disables those upstream checks and updates. Remote Control reconciliation, enabled by `--cloud` and by the menubar, reads Claude Desktop's cookie database and its Safe Storage key from macOS Keychain. Cookies are decrypted only in memory, sent only to `https://claude.ai`, and never printed or persisted by claude-transplant. This path reads private session metadata and history, then archives or restores a source Remote Control row only after local verification. It fails closed on authentication, organization, status, history, or response-shape changes.


The `sections` CLI reads only explicitly supplied JSON files and emits plans or browser scripts. It does not access the Claude profile or credentials and makes no network requests. Running its generated backup script reads the three supported sidebar localStorage keys and downloads a local JSON file. Running a generated restore or undo script changes those keys, saves recovery metadata in localStorage, and reloads the application frame after verified writes. Backups, plans, and receipts can contain section names, conversation identifiers, and paths; keep them private and do not attach them to public issues or pull requests. Multiple active application windows are not covered by a storage transaction; pause other activity during restore and undo.

Normal moves preserve Code sidebar layout data through the pinned classic-level runtime while Claude Desktop is closed. Database access checks the app process and takes LevelDB's exclusive lock. Only the supported `https://claude.ai` layout keys, the schema version, and origin size/write metadata participate in the operation; unrelated origins are unchanged. Layout writes and their Chromium size metadata share one synchronous atomic batch. The tool retains private recovery artifacts in its own state directory before moving records and before applying layout changes. Finish and Undo use those witnesses and refuse changes to affected layout settings instead of overwriting them. User font and width preferences outside the affected fields are retained. A pending layout operation blocks other moves and background mutation.

The fork installer bundles its storage runtime and disables upstream npm self-updates, so updating the helper cannot silently replace the fork's preservation behavior. Live integration with Claude Desktop remains unverified; automated evidence uses disposable databases and mocked app control. Future database or layout schemas are unsupported.
