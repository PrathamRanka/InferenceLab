.PHONY: install format format-check lint typecheck test check dev build

install:
	pnpm install

format:
	pnpm format

format-check:
	pnpm format:check

lint:
	pnpm lint

typecheck:
	pnpm typecheck

test:
	pnpm test

check:
	pnpm check

dev:
	pnpm dev

build:
	pnpm build
