-- Run through the protected migration node as the database administrator.
-- psql -X --set=ON_ERROR_STOP=1 --dbname=<verified gateway database> --file=provision.sql
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';
SELECT pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('class-tools.knowledge.schema',0));
DO $roles$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='ctknowledge_owner') THEN
        CREATE ROLE ctknowledge_owner NOLOGIN;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='ctknowledge') THEN
        CREATE ROLE ctknowledge LOGIN;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname IN ('ctknowledge','ctknowledge_owner')
               AND (rolsuper OR rolcreaterole OR rolcreatedb OR rolreplication OR rolbypassrls
                    OR (rolcanlogin <> (rolname='ctknowledge')))) OR
       EXISTS (SELECT 1 FROM pg_catalog.pg_auth_members m JOIN pg_catalog.pg_roles r ON r.oid=m.member
               WHERE r.rolname IN ('ctknowledge','ctknowledge_owner')) THEN
        RAISE EXCEPTION 'Existing knowledge roles do not match the dedicated role contract';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_catalog.pg_namespace WHERE nspname='knowledge_studio'
               AND nspowner <> 'ctknowledge_owner'::regrole) THEN
        RAISE EXCEPTION 'Existing schema has another owner; review before migration';
    END IF;
END $roles$;
CREATE SCHEMA IF NOT EXISTS knowledge_studio AUTHORIZATION ctknowledge_owner;
SET LOCAL ROLE ctknowledge_owner;
SET LOCAL search_path = knowledge_studio,pg_catalog;
REVOKE ALL ON SCHEMA knowledge_studio FROM PUBLIC;
\ir ../knowledge/storage.sql
GRANT USAGE ON SCHEMA knowledge_studio TO ctknowledge;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA knowledge_studio TO ctknowledge;
COMMIT;
