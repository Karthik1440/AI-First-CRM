import sys
import os
from logging.config import fileConfig
from sqlalchemy import engine_from_config, pool
from alembic import context

# -------------------- Add app folder to sys.path --------------------
# 'app' folder is a sibling of alembic folder
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(__file__)), "app"))

# -------------------- Import your models --------------------
from app.database import Base  # SQLAlchemy Base
from app.models import Interaction  # Your model(s)

# -------------------- Alembic Config --------------------
config = context.config

# Set up logging
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Target metadata for autogenerate
target_metadata = Base.metadata

# -------------------- Offline migrations --------------------
def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode."""
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()

# -------------------- Online migrations --------------------
def run_migrations_online() -> None:
    """Run migrations in 'online' mode."""
    connectable = engine_from_config(
        config.get_section(config.config_ini_section),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)

        with context.begin_transaction():
            context.run_migrations()

# -------------------- Run migrations --------------------
if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
