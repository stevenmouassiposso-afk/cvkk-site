-- =====================================================================
-- Couloir Vert Kivu-Kinshasa : installation complète de la base Supabase
-- À exécuter UNE fois dans Supabase > SQL Editor d'un projet neuf.
-- Contenu : schéma (migrations 0000 à 0005), bucket de stockage privé
-- « publications », et contenus institutionnels publiés repris du site actuel.
-- =====================================================================

-- ---- 0000_editorial_publications.sql ----
CREATE TYPE public.app_role AS ENUM ('admin');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL, role public.app_role NOT NULL, UNIQUE(user_id,role));
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own role" ON public.user_roles FOR SELECT TO authenticated USING (user_id=auth.uid());
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $$;
CREATE TABLE public.publications (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), kind text NOT NULL CHECK (kind IN ('article','document')), title text NOT NULL, theme text NOT NULL, body text NOT NULL DEFAULT '', file_path text, file_name text, published boolean NOT NULL DEFAULT false, author_id uuid NOT NULL DEFAULT auth.uid(), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.publications TO anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.publications TO authenticated;
GRANT ALL ON public.publications TO service_role;
ALTER TABLE public.publications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read published" ON public.publications FOR SELECT TO anon,authenticated USING (published=true);
CREATE POLICY "Admin read drafts" ON public.publications FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admin insert" ON public.publications FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin') AND author_id=auth.uid());
CREATE POLICY "Admin update" ON public.publications FOR UPDATE TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admin delete" ON public.publications FOR DELETE TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE POLICY "Read published files" ON storage.objects FOR SELECT TO anon,authenticated USING(bucket_id='publications' AND EXISTS(SELECT 1 FROM public.publications p WHERE p.file_path=name AND p.published));
CREATE POLICY "Admins manage files" ON storage.objects FOR ALL TO authenticated USING(bucket_id='publications' AND public.has_role(auth.uid(),'admin')) WITH CHECK(bucket_id='publications' AND public.has_role(auth.uid(),'admin'));

-- ---- 0001_drop_public_storage_read.sql ----
DROP POLICY IF EXISTS "Read published files" ON storage.objects;

-- ---- 0002_restrict_has_role.sql ----
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ SELECT _user_id = auth.uid() AND EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;

-- ---- 0003_private_assistant_conversations.sql ----
CREATE TABLE public.assistant_threads (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL DEFAULT auth.uid(), title text NOT NULL DEFAULT 'Nouvelle conversation', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, UPDATE, DELETE ON public.assistant_threads TO authenticated; GRANT ALL ON public.assistant_threads TO service_role;
ALTER TABLE public.assistant_threads ENABLE ROW LEVEL SECURITY;
CREATE POLICY threads_owner ON public.assistant_threads TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE TABLE public.assistant_messages (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), thread_id uuid NOT NULL REFERENCES public.assistant_threads(id) ON DELETE CASCADE, user_id uuid NOT NULL DEFAULT auth.uid(), message_id text NOT NULL, role text NOT NULL CHECK (role IN ('user','assistant')), parts jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(thread_id,message_id));
GRANT SELECT, INSERT, DELETE ON public.assistant_messages TO authenticated; GRANT ALL ON public.assistant_messages TO service_role;
ALTER TABLE public.assistant_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY messages_owner ON public.assistant_messages TO authenticated USING (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.assistant_threads t WHERE t.id = thread_id AND t.user_id = auth.uid())) WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.assistant_threads t WHERE t.id = thread_id AND t.user_id = auth.uid()));
CREATE INDEX assistant_messages_thread_created ON public.assistant_messages(thread_id,created_at);

-- ---- 0004_institutional_editorial_workflow.sql ----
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

-- ---- 0005_enforce_content_revalidation.sql ----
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

-- ---- Bucket de stockage privé des documents (créé automatiquement par Lovable auparavant) ----
INSERT INTO storage.buckets (id, name, public, file_size_limit) VALUES ('publications','publications', false, 52428800) ON CONFLICT (id) DO NOTHING;

-- ---- Contenus institutionnels publiés (export du site cvkk.lovable.app, 10/12/2026) ----
INSERT INTO public.institutional_content(section,slug,title,body,priority,project_status,workflow,source,target_value,unit) VALUES
('stat','stat-544270','Superficie territoriale','','','objective','published','Booklet institutionnel, pages 4 et 7',544270,'km²'),
('stat','stat-2400','Étendue du Couloir Vert','','','objective','published','Booklet institutionnel, pages 4 et 7',2400,'km'),
('stat','stat-31500000','Habitants concernés','','','objective','published','Booklet institutionnel, pages 4 et 7',31500000,'habitants'),
('stat','stat-10','Dont la Ville-Province de Kinshasa','','','objective','published','Booklet institutionnel, pages 4 et 7',10,'provinces'),
('stat','stat-41','Territoires concernés','','','objective','published','Booklet institutionnel, pages 4 et 7',41,'territoires'),
('stat','stat-166','Entités territoriales décentralisées','','','objective','published','Booklet institutionnel, pages 4 et 7',166,'ETD'),
('priority','securite','Sécurité','Protéger les communautés, sécuriser les axes économiques, stabiliser les territoires et créer les conditions d’exécution des autres priorités.','securite','objective','published','Feuille de route 2026-2027, sections III et V',NULL,''),
('priority','energie','Énergie','Développer un socle énergétique au service des populations, des pôles de développement, des plateformes industrielles et des services essentiels.','energie','objective','published','Feuille de route 2026-2027, sections III et V',NULL,''),
('priority','transformation-agro-industrielle','Transformation agro-industrielle','Structurer les chaînes de valeur agricoles et industrielles, renforcer la production locale et créer des débouchés économiques pour les producteurs.','transformation-agro-industrielle','objective','published','Feuille de route 2026-2027, sections III et V',NULL,''),
('priority','logistique-rn4','Logistique et corridor RN4','Renforcer la connectivité entre les territoires de production, de transformation et de consommation grâce aux infrastructures routières, portuaires et fluviales.','logistique-rn4','objective','published','Feuille de route 2026-2027, sections III et V',NULL,''),
('priority','systemes-financiers','Systèmes financiers','Développer les instruments de financement de proximité et favoriser l’inclusion économique des producteurs, des microentreprises et des PME.','systemes-financiers','objective','published','Feuille de route 2026-2027, sections III et V',NULL,''),
('priority','formation-consentement','Formation des jeunes et consentement de la communauté','Développer le capital humain, renforcer les compétences professionnelles et garantir une participation communautaire continue, documentée et vérifiable.','formation-consentement','objective','published','Feuille de route 2026-2027, sections III et V',NULL,''),
('priority','conservation','Conservation','Consolider les dispositifs de conservation, protéger les écosystèmes forestiers et réduire la pression sur les ressources naturelles.','conservation','objective','published','Feuille de route 2026-2027, sections III et V',NULL,''),
('indicator','objectif-denrees','Sécurité alimentaire','Transférer des denrées alimentaires du Kivu vers Kinshasa.','transformation-agro-industrielle','objective','published','Feuille de route 2026-2027, section I, page 3',1000000,'tonnes'),
('indicator','objectif-emplois','Développement économique','Contribuer à la création d’emplois et au développement des activités productives.','transformation-agro-industrielle','objective','published','Feuille de route 2026-2027, section I, page 3',500000,'emplois'),
('indicator','objectif-forets','Conservation','Protéger plus de 100 000 km² supplémentaires de forêts naturelles.','conservation','objective','published','Feuille de route 2026-2027, section I, page 3',100000,'km² (plus de)')
ON CONFLICT (slug) DO UPDATE SET section=EXCLUDED.section,title=EXCLUDED.title,body=EXCLUDED.body,priority=EXCLUDED.priority,workflow=EXCLUDED.workflow,source=EXCLUDED.source,target_value=EXCLUDED.target_value,unit=EXCLUDED.unit;
