include .env
export 
ROOT_DIR:=$(shell dirname $(realpath $(firstword $(MAKEFILE_LIST))))

migrations_out := ./src/common/persistance/infrastructure/postgres/migrations
ormconfig := ./src/common/persistance/infrastructure/postgres/datasource.local.ts
tsnode := ts-node --transpile-only -r tsconfig-paths/register 
typeorm_cli := ${tsnode} ./node_modules/typeorm/cli.js

name:=
schema_dir:=
type:=

check-%:
	@: $(if $(value $*),,$(error "$*" is not defined, use name=<value> to proceed))

dev:
	docker compose -f docker-compose.dev.yml up -d postgres minio kc-db kc minio-create-bucket

dev-down:
	docker compose -f docker-compose.dev.yml down

db-truncate:
	@(yarn ${tsnode} ./src/common/persistance/infrastructure/postgres/seeds/truncate.ts)

db-seed:
	@(yarn ${tsnode} ./src/common/persistance/infrastructure/postgres/seeds/seed.ts)

db-migrate:
	@(yarn ${typeorm_cli} -d ${ormconfig} migration:show)

db-migrate-up:
	@(yarn ${typeorm_cli} -d ${ormconfig} migration:run)

db-migrate-down:
	@(yarn ${typeorm_cli} -d ${ormconfig} migration:revert)

db-migrate-new: | check-name
	@(yarn ${typeorm_cli} migration:create ${migrations_out}/$(name))

db-migrate-generate: | check-name
	@(yarn ${typeorm_cli} -d ${ormconfig} migration:generate ${migrations_out}/$(name))

token:
	@node ./kc/generate-token.js $(if $(email),--email=$(email))