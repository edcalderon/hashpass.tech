PACKAGE_DIR := $(abspath $(dir $(lastword $(MAKEFILE_LIST))))
ENV_FILE := $(PACKAGE_DIR)/.env

.PHONY: config status init-backup backup enable-backup-timer

config:
	@test -f "$(ENV_FILE)" || (echo 'Copy .env.example to .env and complete it out of band.' >&2; exit 1)
	python3 "$(PACKAGE_DIR)/scripts/validate-config.py" --env-file "$(ENV_FILE)" --backup-env-file "$(PACKAGE_DIR)/.backup.env"
	docker compose --project-directory "$(PACKAGE_DIR)" --env-file "$(ENV_FILE)" config --quiet

status:
	docker compose --project-directory "$(PACKAGE_DIR)" --env-file "$(ENV_FILE)" ps

init-backup:
	docker compose --project-directory "$(PACKAGE_DIR)" --env-file "$(ENV_FILE)" --profile backup run --rm backup init

backup:
	bash "$(PACKAGE_DIR)/scripts/backup.sh"

enable-backup-timer:
	sudo systemctl enable --now hashpass-infisical-backup.timer
