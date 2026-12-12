# MANAI Git workflow

- `main` is the default branch.
- Keep commits small and tied to a phase (foundation, database, application, AI slice).
- Do not commit `.env` or secrets.
- Open a pull request for work that changes schema or agent tools.

CI should eventually run `pnpm install`, `pnpm --filter @manai/db generate`, and `pnpm --filter @manai/web lint`.
