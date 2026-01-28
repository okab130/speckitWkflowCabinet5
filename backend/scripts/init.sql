-- Database initialization script
-- Creates the application schema

CREATE SCHEMA IF NOT EXISTS wkflowcab5;

-- Set search path for the session
SET search_path TO wkflowcab5;

-- Grant permissions
GRANT ALL PRIVILEGES ON SCHEMA wkflowcab5 TO postgres;

-- Create partner code sequence
CREATE SEQUENCE IF NOT EXISTS wkflowcab5.partner_code_seq
    START WITH 20000
    INCREMENT BY 1
    MINVALUE 20000
    MAXVALUE 29999
    CYCLE;

-- Log initialization
DO $$ 
BEGIN 
    RAISE NOTICE 'Schema wkflowcab5 initialized successfully';
END $$;
