ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'validateur';
ALTER TABLE public.publications ADD COLUMN workflow text NOT NULL DEFAULT 'draft' CHECK (workflow IN ('draft','review','validated','published')), ADD COLUMN project_status text NOT NULL DEFAULT 'objective' CHECK(project_status IN ('objective','preparation','ongoing','achieved')), ADD COLUMN priority text NOT NULL DEFAULT '', ADD COLUMN territory text NOT NULL DEFAULT '', ADD COLUMN content_type text NOT NULL DEFAULT 'Article pédagogique', ADD COLUMN source text NOT NULL DEFAULT '', ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now(), ADD COLUMN file_size bigint, ADD COLUMN archived boolean NOT NULL DEFAULT false;
UPDATE public.publications SET workflow=CASE WHEN published THEN 'published' ELSE 'draft' END;
CREATE FUNCTION public.is_validator() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=auth.uid() AND role::text='validateur') $$;
REVOKE ALL ON FUNCTION public.is_validator() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.is_validator() TO authenticated,service_role;
CREATE FUNCTION public.guard_publication_validation() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
IF auth.role()='service_role' OR auth.uid() IS NULL THEN RETURN NEW; END IF;
IF (TG_OP='INSERT' AND (NEW.published OR NEW.workflow IN ('validated','published'))) OR (TG_OP='UPDATE' AND ((NEW.published AND NOT OLD.published) OR (NEW.workflow IN ('validated','published') AND NEW.workflow IS DISTINCT FROM OLD.workflow))) THEN
IF NOT public.is_validator() THEN RAISE EXCEPTION 'Validation role required'; END IF;
END IF;
IF NEW.published AND (NEW.archived OR NEW.workflow<>'published' OR length(trim(NEW.source))=0 OR (NEW.kind='document' AND NEW.file_path IS NULL)) THEN RAISE EXCEPTION 'Published content requires validation and source'; END IF;
NEW.updated_at=now(); RETURN NEW; END $$;
CREATE TRIGGER publication_validation BEFORE INSERT OR UPDATE ON public.publications FOR EACH ROW EXECUTE FUNCTION public.guard_publication_validation();
DROP POLICY "Read published" ON public.publications;
CREATE POLICY "Read published" ON public.publications FOR SELECT TO anon,authenticated USING(published AND NOT archived AND workflow='published' AND (kind='article' OR file_path IS NOT NULL));
CREATE POLICY "Validator read" ON public.publications FOR SELECT TO authenticated USING(public.is_validator());
CREATE POLICY "Validator insert" ON public.publications FOR INSERT TO authenticated WITH CHECK(public.is_validator() AND author_id=auth.uid());
CREATE POLICY "Validator update" ON public.publications FOR UPDATE TO authenticated USING(public.is_validator()) WITH CHECK(public.is_validator());
CREATE TABLE public.institutional_content(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), section text NOT NULL, slug text NOT NULL UNIQUE, title text NOT NULL, body text NOT NULL DEFAULT '', priority text NOT NULL DEFAULT '', territory text NOT NULL DEFAULT '', project_status text NOT NULL DEFAULT 'objective' CHECK(project_status IN ('objective','preparation','ongoing','achieved')), workflow text NOT NULL DEFAULT 'draft' CHECK(workflow IN ('draft','review','validated','published')), source text NOT NULL DEFAULT '', target_value numeric, actual_value numeric, unit text NOT NULL DEFAULT '', latitude double precision, longitude double precision, origin text NOT NULL DEFAULT 'Couloir Vert', archived boolean NOT NULL DEFAULT false, updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.institutional_content TO anon;
GRANT SELECT,INSERT,UPDATE ON public.institutional_content TO authenticated;
GRANT ALL ON public.institutional_content TO service_role;
ALTER TABLE public.institutional_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Validated public content" ON public.institutional_content FOR SELECT TO anon,authenticated USING(workflow='published' AND NOT archived AND section NOT IN ('security','complaint-config'));
CREATE POLICY "Editorial content read" ON public.institutional_content FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin') OR public.is_validator());
CREATE POLICY "Editorial content insert" ON public.institutional_content FOR INSERT TO authenticated WITH CHECK(public.has_role(auth.uid(),'admin') OR public.is_validator());
CREATE POLICY "Editorial content update" ON public.institutional_content FOR UPDATE TO authenticated USING(public.has_role(auth.uid(),'admin') OR public.is_validator()) WITH CHECK(public.has_role(auth.uid(),'admin') OR public.is_validator());
CREATE FUNCTION public.guard_institutional_validation() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
IF auth.role()='service_role' OR auth.uid() IS NULL THEN RETURN NEW; END IF;
IF (TG_OP='INSERT' AND NEW.workflow IN ('validated','published')) OR (TG_OP='UPDATE' AND NEW.workflow IN ('validated','published') AND (NEW.workflow IS DISTINCT FROM OLD.workflow OR NEW.title IS DISTINCT FROM OLD.title OR NEW.body IS DISTINCT FROM OLD.body OR NEW.actual_value IS DISTINCT FROM OLD.actual_value OR NEW.source IS DISTINCT FROM OLD.source)) THEN IF NOT public.is_validator() THEN RAISE EXCEPTION 'Validation role required'; END IF; END IF;
IF NEW.workflow='published' AND (length(trim(NEW.source))=0 OR NEW.section IN ('security','complaint-config')) THEN RAISE EXCEPTION 'Publication requires a source and a safe section'; END IF;
NEW.updated_at=now(); RETURN NEW; END $$;
CREATE TRIGGER institutional_validation BEFORE INSERT OR UPDATE ON public.institutional_content FOR EACH ROW EXECUTE FUNCTION public.guard_institutional_validation();
CREATE TABLE public.community_concerns(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), category text NOT NULL, territory text NOT NULL, description text NOT NULL CHECK(length(description) BETWEEN 10 AND 5000), contact text, status text NOT NULL DEFAULT 'received', created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,UPDATE ON public.community_concerns TO authenticated;
GRANT ALL ON public.community_concerns TO service_role;
ALTER TABLE public.community_concerns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Editorial concerns read" ON public.community_concerns FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin') OR public.is_validator());
CREATE POLICY "Editorial concerns update" ON public.community_concerns FOR UPDATE TO authenticated USING(public.has_role(auth.uid(),'admin') OR public.is_validator()) WITH CHECK(public.has_role(auth.uid(),'admin') OR public.is_validator());
INSERT INTO public.institutional_content(section,slug,title,body,source) VALUES
('contact','institutional-contact','Coordonnées institutionnelles','Contenu à valider',''),
('complaint-config','community-mechanism','Mécanisme institutionnel de réclamation','Contenu à valider : raccorder à un mécanisme institutionnel opérationnel avant activation.',''),
('partner','union-europeenne','Union européenne','Contenu à valider',''),
('partner','schmidt','Schmidt Family Foundation','Contenu à valider',''),
('partner','grameen','Grameen Bank','Contenu à valider',''),
('partner','anvers','Port d’Anvers','Contenu à valider',''),
('governance','strategique','Stratégique','Contenu à valider',''),
('governance','interinstitutionnel','Interinstitutionnel','Contenu à valider',''),
('governance','technique-central','Technique et central','Contenu à valider',''),
('governance','territorial-participatif','Territorial et participatif','Contenu à valider',''),
('legacy','legacy-results','Acquis du modèle de l’Alliance Virunga et résultats du Couloir Vert','45 MW ; 600 km de réseau ; 40 000 clients ; 3 500 tonnes par mois ; 7 unités industrielles ; 800 éco-gardes ; 700 entreprises. À rapprocher des rapports d’exécution avant publication. Origines à distinguer.',''),
('legacy','legacy-climate','Capital naturel et climat','285 000 km² de forêts ; 40+ Gt CO₂ ; 60 000 km² de tourbières. Données à valider.','');