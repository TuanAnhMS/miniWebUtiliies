# Everything runs inside Docker with the project mounted at /work.
export MWU_UID := $(shell id -u)
export MWU_GID := $(shell id -g)

DC  := docker compose
RUN := $(DC) run --rm dev

.PHONY: image deps typecheck build build-gh dev preview shell clean

image:      ## Build the Node 22 Docker toolchain image (miniwebutilities-dev:latest)
	$(DC) build dev

deps:       ## Install npm packages inside the Docker container
	$(RUN) npm install

typecheck:  ## Run TypeScript typecheck inside Docker
	$(RUN) npm run typecheck

build:      ## Production build + 12-language SEO prerender inside Docker (root / base)
	$(RUN) npm run build

build-gh:   ## Production build for GitHub Pages (/miniWebUtiliies/) inside Docker
	$(RUN) npm run build:gh

dev:        ## Start Vite dev server inside Docker (http://localhost:5173)
	$(DC) run --rm --service-ports dev npm run dev -- --host 0.0.0.0 --port 5173

preview:    ## Serve the built dist/ inside Docker (http://localhost:4173)
	$(DC) run --rm --service-ports dev npm run preview -- --host 0.0.0.0 --port 4173

shell:      ## Open an interactive shell in the Docker container
	$(RUN) bash

clean:      ## Remove dist/ output
	$(RUN) rm -rf dist
