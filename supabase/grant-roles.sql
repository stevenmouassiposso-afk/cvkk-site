-- Donner les droits de rédaction à un compte existant.
-- 1. Créez d'abord le compte : Supabase > Authentication > Users > Add user
--    (ou connectez-vous une première fois sur /auth avec Google).
-- 2. Remplacez l'adresse ci-dessous puis exécutez ce script dans SQL Editor.
--    'admin'      = peut préparer et envoyer en relecture
--    'validateur' = peut valider et publier
INSERT INTO public.user_roles (user_id, role)
SELECT id, r.role::public.app_role
FROM auth.users, (VALUES ('admin'), ('validateur')) AS r(role)
WHERE email = 'votre.adresse@exemple.com'
ON CONFLICT (user_id, role) DO NOTHING;
