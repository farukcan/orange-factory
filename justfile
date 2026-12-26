[private]
default:
    @just --list

# Clean install of the dependencies from package-lock.json
[group('setup')]
install:
    npm ci

# Delete the build output (dist/)
[group('setup')]
[confirm('Delete dist/? A panel running from this folder will break.')]
clean:
    rm -rf dist

# Build the server and the web app
[group('development')]
build:
    npm run build

# Build, then start the panel for this repo
[group('development')]
panel:
    npm run panel

# Type-check the web app and the server
[group('checks')]
typecheck:
    npm run typecheck

# Run all tests once
[group('checks')]
test:
    npm test

# Run the test files whose path matches the filter
[group('checks')]
test-file filter:
    npm test -- {{quote(filter)}}

# Run the tests in watch mode (again on every file change)
[group('checks')]
test-watch:
    npx vitest --watch

# The checks CI runs: typecheck + test
[group('checks')]
check: typecheck test

# Validate the cards against their schemas and relations (with the local build)
[group('cards')]
validate: build
    node bin/orange-factory.js validate

# Open a card with the next id, e.g. just card ideas "Title"
[group('cards')]
card class title: build
    node bin/orange-factory.js card new {{quote("docs/" + class)}} {{quote(title)}}

# List the files that go into the npm package (does not publish)
[group('release')]
pack-check:
    npm pack --dry-run

# Latest version published on npm
[group('release')]
published-version:
    npm view orange-factory version

# Latest CI runs (needs gh)
[group('release')]
ci-status:
    gh run list --workflow ci.yml --limit 5
