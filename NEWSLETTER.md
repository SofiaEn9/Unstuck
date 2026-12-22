# Newsletter setup

The shared form validates email format and stores subscriptions in SQLite. It does not send confirmation emails or newsletter campaigns.

Use Node.js 22.13 or newer with `node:sqlite` available. By default, the database is created at `.data/newsletter.sqlite` in the project directory. This directory is ignored by Git.

For deployment, set `NEWSLETTER_DB_PATH` to an absolute path on a persistent, writable volume. Back up and restrict access to that volume. Deployments with ephemeral filesystems or multiple independent instances need a shared database or newsletter provider.

Connect a newsletter delivery provider before sending campaigns. Handle unsubscribe and deletion requests in that provider or the database.
