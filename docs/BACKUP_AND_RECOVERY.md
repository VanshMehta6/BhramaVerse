# Backup and recovery

Not tested here (no MongoDB available). Practise a restore on a staging database before relying on it.

## What to protect
User accounts and user-generated data (reflections, sessions, attempts, favorites, progress), admin-edited content, feedback and admin logs. Seed data can be regenerated from the repository, but admin edits cannot.

## Production (MongoDB Atlas)
- Enable continuous or scheduled cloud backups and set a retention period; record it in the Privacy Policy placeholder.
- Test a point-in-time restore into a separate cluster, then run `npm run smoke` against it.

## Self-managed or local
```bash
# backup (compressed archive)
mongodump --uri "$MONGODB_URI" --gzip --archive=brahmaverse-$(date +%F).gz
# restore into an EMPTY or staging database
mongorestore --uri "$STAGING_URI" --gzip --archive=brahmaverse-YYYY-MM-DD.gz --nsFrom 'brahmaverse.*' --nsTo 'brahmaverse_restore.*'
```
Store backups encrypted and off the database host. They contain password hashes and private reflections: restrict access.

The restore command intentionally remaps the source database namespace `brahmaverse` to `brahmaverse_restore`; set `STAGING_URI` to a staging MongoDB deployment and confirm the target database is disposable before running it. Replace `YYYY-MM-DD` with the actual backup date. For a full production restore, use an isolated restore target first, validate it, then switch application configuration during a controlled maintenance window.

## Recovery runbook
1. Put the site in maintenance (stop the API; the frontend shows retry states and the offline/503 messages).
2. Restore the latest good backup into a new database; point `MONGODB_URI` at it.
3. Start the API, check `GET /api/health`, run `npm run smoke` against it.
4. Do NOT run `content:refresh` during recovery (it overwrites admin edits). Plain `npm run seed` only inserts missing content.
5. Account deletions made after the backup will be reversed by a restore; re-apply them if required by your policy.

## Dangerous commands
`npm run reset-dev-db` drops the whole database; it refuses to run when `NODE_ENV=production` and requires `CONFIRM_RESET=<database name>`.
