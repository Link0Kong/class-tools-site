"""Shared SQL for the site's PostgreSQL and isolated SQLite rehearsal databases."""

import sqlite3
from contextlib import contextmanager
from pathlib import Path


class Session:
    def __init__(self, connection, postgres):
        self.connection = connection
        self.postgres = postgres

    def execute(self, query, params=()):
        if self.postgres:
            query = query.replace("?", "%s")
        return self.connection.execute(query, params)

    def one(self, query, params=()):
        return self.execute(query, params).fetchone()

    def all(self, query, params=()):
        return self.execute(query, params).fetchall()


class Database:
    def __init__(self, location, postgres=False):
        self.location = location
        self.postgres = postgres
        self.pool = None

    @contextmanager
    def pooled(self):
        if not self.postgres:
            yield self
            return
        from psycopg.rows import dict_row
        from psycopg_pool import ConnectionPool

        with ConnectionPool(
            self.location,
            kwargs={"row_factory": dict_row, "connect_timeout": 5},
            min_size=1,
            max_size=8,
            max_waiting=32,
            timeout=5,
        ) as pool:
            pool.wait(timeout=8)
            self.pool = pool
            try:
                yield self
            finally:
                self.pool = None

    @contextmanager
    def transaction(self, write=False, migrate=False):
        if self.postgres:
            import psycopg
            from psycopg.rows import dict_row

            connection = (
                self.pool.getconn(timeout=5)
                if self.pool
                else psycopg.connect(
                    self.location, row_factory=dict_row, connect_timeout=5
                )
            )
        else:
            connection = sqlite3.connect(self.location, timeout=10)
            connection.row_factory = sqlite3.Row
        try:
            if self.postgres:
                if migrate:
                    connection.execute("CREATE SCHEMA IF NOT EXISTS knowledge_studio")
                    connection.execute(
                        "REVOKE ALL ON SCHEMA knowledge_studio FROM PUBLIC"
                    )
                connection.execute(
                    "SET LOCAL search_path = knowledge_studio, pg_catalog"
                )
                connection.execute("SET LOCAL statement_timeout = '8s'")
            else:
                connection.execute("PRAGMA foreign_keys=ON")
                connection.execute("BEGIN IMMEDIATE" if write else "BEGIN")
            yield Session(connection, self.postgres)
            connection.commit()
        except BaseException:
            connection.rollback()
            raise
        finally:
            if self.pool:
                self.pool.putconn(connection)
            else:
                connection.close()

    def migrate(self):
        with self.transaction(write=True, migrate=True) as session:
            sql = Path(__file__).with_name("storage.sql").read_text(encoding="utf-8")
            for statement in sql.split(";"):
                if statement.strip():
                    session.execute(statement)
