-- Separate, opt-in migration on the authoritative class identity database.
-- Run as the identity schema owner with permission to create the NOLOGIN capability role.
BEGIN;
DO $role$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='knowledge_schedule_verify') THEN
        CREATE ROLE knowledge_schedule_verify NOLOGIN;
    ELSIF EXISTS (
        SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='knowledge_schedule_verify'
           AND (rolcanlogin OR rolsuper OR rolcreaterole OR rolcreatedb OR rolreplication OR rolbypassrls)
    ) THEN
        RAISE EXCEPTION 'knowledge_schedule_verify must be an unprivileged NOLOGIN capability role';
    END IF;
END $role$;
CREATE SCHEMA IF NOT EXISTS knowledge_schedule_auth;
REVOKE ALL ON SCHEMA knowledge_schedule_auth FROM PUBLIC;
CREATE OR REPLACE FUNCTION knowledge_schedule_auth.verify(p_sid text, p_job text, p_proof text)
RETURNS TABLE (is_admin boolean)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path=pg_catalog,pg_temp
AS $verify$
    SELECT c.is_admin
      FROM private.class_sessions s JOIN private.class_ids c ON c.sid=s.sid
     WHERE s.sid=p_sid AND length(p_sid) BETWEEN 1 AND 100
       AND p_job ~ '^[a-f0-9]{32}$' AND p_proof ~ '^[a-f0-9]{64}$'
       AND s.expires_at > now()
       AND encode(sha256(convert_to('knowledge-schedule-v1' || chr(10) || p_job || chr(10) ||
                                    p_sid || chr(10) || s.token, 'UTF8')), 'hex')=p_proof
     LIMIT 1
$verify$;
REVOKE ALL ON FUNCTION knowledge_schedule_auth.verify(text,text,text) FROM PUBLIC;
GRANT USAGE ON SCHEMA knowledge_schedule_auth TO knowledge_schedule_verify;
GRANT EXECUTE ON FUNCTION knowledge_schedule_auth.verify(text,text,text) TO knowledge_schedule_verify;
COMMIT;
