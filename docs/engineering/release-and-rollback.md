# Release and rollback

This is the release procedure for the browser-first InferenceLab application. It describes the repository workflow; it does not claim that a production deployment has already happened.

## Before release

1. Confirm the intended commit is merged to main.
2. Confirm GitHub Actions quality and end-to-end jobs are green.
3. Review the changed routes on desktop and mobile widths.
4. Check browser console output and keyboard navigation.
5. Confirm the feature inventory, lab catalogue and known limitations match the shipped code.
6. Confirm required environment variables and deployment settings in the hosting project. Do not commit secrets.
7. Record the commit SHA and release notes.

## Vercel deployment

The web application is a Next.js app in apps/web. Configure the Vercel project to use the repository and set the root directory to the repository root so pnpm workspaces resolve. Use the repository's Node.js 24 and pnpm 12.16.1 versions.

The normal deployment should run the same quality gates as CI before promoting a production deployment. The production build command is:

~~~bash
pnpm install --no-frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
~~~

If the Vercel project is configured with a subdirectory root instead, verify workspace installation and build commands against that project's settings before deployment. Do not assume an environment variable or external integration exists.

## Rollback

1. Open the Vercel project and locate the last known-good production deployment.
2. Confirm its commit SHA and that it matches a previously green main commit.
3. Use Vercel's deployment promotion/rollback control to restore that deployment.
4. Verify the home page, /learn, /playground and /gpu/memory routes.
5. Record the incident, failed deployment SHA, rollback SHA and user-visible impact.
6. Fix forward in a focused PR. Do not patch production outside version control.

## Data and persistence

Current saved playground configurations and run history live in browser local storage. There is no server-side user database or cloud sync. A rollback does not restore or migrate a user's local browser storage. Versioned import files are validated by the current experiment registry.

## Release status

A production deployment and rollback drill must be performed by an authorized project owner. This document is a runbook, not evidence that the release gate has been completed.
