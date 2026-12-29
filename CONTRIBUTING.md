# Contributing to AI Graveyard

AI Graveyard maintains a strict, dry archival standard.

## Rules

1. **No figure without a source.** Every funding number, valuation, quote, and date must cite a verifiable primary or reputable secondary URL.
2. **Unverified entries.** If a key figure cannot be independently verified, set `"verified": false` (and `"total_raised_verified": false` if funding is unconfirmed). Unverified records display an `UNVERIFIED` badge and are excluded from rankings.
3. **Dry archival tone.** Avoid sarcasm, speculation, or editorializing. State what was raised, what was promised, what happened, and where founders went.

## Adding or Updating a Record

1. Edit `data/companies.json`.
2. Run the schema validator:
   ```bash
   npm run validate:data
   ```
3. Run the production build check:
   ```bash
   npm run typecheck && npm run build
   ```
4. Open a Pull Request.
