CREATE OR REPLACE FUNCTION public.guard_publication_validation() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
IF auth.role()='service_role' OR auth.uid() IS NULL THEN RETURN NEW; END IF;
IF NEW.workflow IN ('validated','published') THEN IF NOT public.is_validator() THEN RAISE EXCEPTION 'Validation role required'; END IF; END IF;
IF NEW.published AND (NEW.archived OR NEW.workflow<>'published' OR length(trim(NEW.source))=0 OR (NEW.kind='document' AND NEW.file_path IS NULL)) THEN RAISE EXCEPTION 'Published content requires validation and source'; END IF;
NEW.updated_at=now(); RETURN NEW; END $$;
CREATE OR REPLACE FUNCTION public.guard_institutional_validation() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
IF auth.role()='service_role' OR auth.uid() IS NULL THEN RETURN NEW; END IF;
IF NEW.workflow IN ('validated','published') AND NOT public.is_validator() THEN RAISE EXCEPTION 'Validation role required'; END IF;
IF NEW.workflow='published' AND (length(trim(NEW.source))=0 OR NEW.section IN ('security','complaint-config')) THEN RAISE EXCEPTION 'Publication requires a source and a safe section'; END IF;
IF NEW.project_status='achieved' AND (NEW.actual_value IS NULL OR length(trim(NEW.source))=0) AND NEW.section='indicator' THEN RAISE EXCEPTION 'Verified result requires value and source'; END IF;
NEW.updated_at=now(); RETURN NEW; END $$;
REVOKE DELETE ON public.publications FROM authenticated;
CREATE POLICY "Validators manage files" ON storage.objects FOR ALL TO authenticated USING(bucket_id='publications' AND public.is_validator()) WITH CHECK(bucket_id='publications' AND public.is_validator());