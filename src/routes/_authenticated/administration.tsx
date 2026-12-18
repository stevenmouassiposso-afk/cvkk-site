import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Save, Archive, Pencil, Plus, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageCover } from "@/components/site-sections";
import { InstitutionalEditor, workflowLabels } from "@/components/institutional-editor";
import {
  pageHead,
  priorities,
  statusLabels,
  contentTypes,
  documentCategories,
} from "@/lib/site-content";
import { editorialQuery } from "@/lib/publications";
import {
  themes,
  savePublication,
  deletePublication,
  entrySchema,
} from "@/lib/publications.functions";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
type Entry = Database["public"]["Tables"]["publications"]["Row"];
export const Route = createFileRoute("/_authenticated/administration")({
  head: () =>
    pageHead(
      "Espace rédaction et validation",
      "Gestion éditoriale des publications et informations institutionnelles du Couloir Vert.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(editorialQuery),
  component: Editor,
});
function Editor() {
  const { data } = useSuspenseQuery(editorialQuery);
  const cache = useQueryClient();
  const navigate = useNavigate();
  const save = useServerFn(savePublication);
  const archive = useServerFn(deletePublication);
  const [tab, setTab] = useState("Publications");
  const [editing, setEditing] = useState<Entry | null>(null);
  const [kind, setKind] = useState<"article" | "document">("article");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function refresh() {
    await Promise.all(
      ["editorial", "publications", "institutional"].map((key) =>
        cache.invalidateQueries({ queryKey: [key] }),
      ),
    );
  }
  return (
    <>
      <PageCover
        eyebrow="Espace rédaction"
        title="Contenus et validation"
        description="Brouillon → En relecture → Validé → Publié"
      />
      <section className="section wrap">
        <div className="editor-tabs">
          <Button
            variant="outline"
            onClick={async () => {
              await supabase.auth.signOut();
              cache.removeQueries({ queryKey: ["editorial"] });
              await navigate({ to: "/auth" });
            }}
          >
            <LogOut />
            Déconnexion
          </Button>
          {data.allowed &&
            ["Publications", "Informations institutionnelles", "Préoccupations et plaintes"].map(
              (t) => (
                <Button
                  key={t}
                  variant={tab === t ? "secondary" : "outline"}
                  onClick={() => setTab(t)}
                >
                  {t}
                </Button>
              ),
            )}
        </div>
        {!data.allowed ? (
          <p className="publication-empty">
            Votre compte n’a pas encore d’accès rédaction. Demandez l’autorisation au responsable du
            site.
          </p>
        ) : (
          <>
            {!data.validator && (
              <p className="form-note mb-8">
                Vous pouvez préparer les contenus et les envoyer en relecture. Leur validation et
                leur publication sont réservées à un compte validateur.
              </p>
            )}
            {tab === "Informations institutionnelles" && (
              <InstitutionalEditor
                entries={data.content}
                validator={data.validator}
                onSaved={refresh}
              />
            )}{" "}
            {tab === "Préoccupations et plaintes" && (
              <>
                <p className="publication-empty">
                  Le mécanisme de réclamation est désactivé : il doit être relié à un dispositif
                  institutionnel effectivement opérationnel avant son ouverture au public.
                </p>
                {data.concerns.map((c) => (
                  <article key={c.id} className="editor-entry">
                    <h3>{c.category}</h3>
                    <p>
                      {c.territory} · {new Date(c.created_at).toLocaleDateString("fr-FR")}
                    </p>
                    <p>{c.description}</p>
                    <p>
                      {c.contact || "Anonyme"} · {c.status}
                    </p>
                  </article>
                ))}
              </>
            )}
            {tab === "Publications" && (
              <div className="editor-layout">
                <form
                  key={editing?.id || "new"}
                  className="contact-form"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const form = e.currentTarget;
                    const f = new FormData(form);
                    setBusy(true);
                    setMessage("");
                    let newPath: string | null = null;
                    try {
                      let filePath = editing?.file_path || null;
                      let fileName = editing?.file_name || null;
                      let fileSize = editing?.file_size ?? null;
                      const file = f.get("file");
                      if (file instanceof File && file.size) {
                        if (file.size > 20 * 1024 * 1024)
                          throw new Error("Fichier trop volumineux (20 Mo maximum).");
                        if (!/\.(pdf|docx|xlsx|pptx)$/i.test(file.name))
                          throw new Error("Formats acceptés : PDF, DOCX, XLSX, PPTX.");
                        newPath = `${crypto.randomUUID()}/${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
                        const { error } = await supabase.storage
                          .from("publications")
                          .upload(newPath, file);
                        if (error) throw new Error("Le document n’a pas pu être chargé.");
                        filePath = newPath;
                        fileName = file.name;
                        fileSize = file.size;
                      }
                      const parsed = entrySchema.parse({
                        ...(editing ? { id: editing.id } : {}),
                        kind,
                        title: f.get("title"),
                        theme: f.get("theme"),
                        body: f.get("body"),
                        workflow: f.get("workflow"),
                        project_status: f.get("project_status"),
                        priority: f.get("priority"),
                        territory: f.get("territory"),
                        content_type: f.get("content_type"),
                        source: f.get("source"),
                        file_path: kind === "document" ? filePath : null,
                        file_name: kind === "document" ? fileName : null,
                        file_size: kind === "document" ? fileSize : null,
                      });
                      await save({ data: parsed });
                      setEditing(null);
                      form.reset();
                      setMessage("Publication enregistrée.");
                      await refresh();
                    } catch (error) {
                      if (newPath) await supabase.storage.from("publications").remove([newPath]);
                      setMessage(
                        error instanceof Error ? error.message : "Enregistrement impossible.",
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  <h2>{editing ? "Modifier" : "Nouvelle publication"}</h2>
                  <label className="field">
                    Format
                    <select
                      value={kind}
                      onChange={(e) =>
                        setKind(e.target.value === "document" ? "document" : "article")
                      }
                    >
                      <option value="article">Article</option>
                      <option value="document">Document</option>
                    </select>
                  </label>
                  <label className="field">
                    Titre
                    <input
                      name="title"
                      required
                      minLength={3}
                      maxLength={200}
                      defaultValue={editing?.title}
                    />
                  </label>
                  <label className="field">
                    {kind === "document" ? "Catégorie" : "Thématique"}
                    <select
                      name="theme"
                      defaultValue={
                        editing?.theme || (kind === "document" ? documentCategories[0] : themes[0])
                      }
                    >
                      {(kind === "document" ? documentCategories : themes).map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    Type de contenu
                    <select
                      name="content_type"
                      defaultValue={editing?.content_type || "Article pédagogique"}
                    >
                      {contentTypes.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    Priorité
                    <select name="priority" defaultValue={editing?.priority || ""}>
                      <option value="">Aucune</option>
                      {priorities.map((p) => (
                        <option key={p.slug} value={p.slug}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    Province / territoire
                    <input name="territory" maxLength={150} defaultValue={editing?.territory} />
                  </label>
                  <label className="field">
                    Statut du projet
                    <select
                      name="project_status"
                      defaultValue={editing?.project_status || "objective"}
                    >
                      {Object.entries(statusLabels).map(([k, v]) => (
                        <option value={k} key={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    Texte
                    <textarea
                      name="body"
                      required={kind === "article"}
                      maxLength={100000}
                      defaultValue={editing?.body}
                    />
                  </label>
                  <label className="field">
                    Source
                    <textarea name="source" maxLength={2000} defaultValue={editing?.source} />
                  </label>
                  {kind === "document" && (
                    <label className="field">
                      Document (20 Mo maximum)
                      <input name="file" type="file" accept=".pdf,.docx,.xlsx,.pptx" />
                      {editing?.file_name}
                    </label>
                  )}
                  <label className="field">
                    Validation éditoriale
                    <select
                      name="workflow"
                      defaultValue={data.validator ? editing?.workflow || "draft" : "draft"}
                    >
                      {Object.entries(workflowLabels)
                        .filter(([k]) => data.validator || !["validated", "published"].includes(k))
                        .map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                    </select>
                  </label>
                  <Button disabled={busy} type="submit">
                    <Save />
                    {busy ? "Enregistrement…" : "Enregistrer"}
                  </Button>
                  {editing && (
                    <Button variant="outline" type="button" onClick={() => setEditing(null)}>
                      <Plus />
                      Nouvelle publication
                    </Button>
                  )}
                </form>
                <div className="editor-list">
                  <p className="form-note">
                    Anciennes annonces de réalisations : à rapprocher des rapports d’exécution avant
                    d’être maintenues comme résultats acquis. Les anciennes fiches médias sont
                    conservées dans les contenus à valider.
                  </p>
                  {data.entries.map((p) => (
                    <article className="editor-entry" key={p.id}>
                      <small>
                        {p.kind === "article" ? "Article" : "Document"} ·{" "}
                        {workflowLabels[p.workflow as keyof typeof workflowLabels]}
                        {p.archived ? " · Archivé" : ""}
                      </small>
                      <h3>{p.title}</h3>
                      <p>{p.theme}</p>
                      <div className="editor-controls">
                        <Button
                          variant="outline"
                          onClick={() => {
                            setEditing(p);
                            setKind(p.kind === "document" ? "document" : "article");
                          }}
                        >
                          <Pencil />
                          Modifier
                        </Button>
                        <Button
                          variant="outline"
                          onClick={async () => {
                            if (
                              !window.confirm(
                                "Masquer cette publication sans supprimer son contenu ni son fichier ?",
                              )
                            )
                              return;
                            try {
                              await archive({ data: p.id });
                              if (editing?.id === p.id) setEditing(null);
                              await refresh();
                            } catch {
                              setMessage("Archivage impossible.");
                            }
                          }}
                        >
                          <Archive />
                          Archiver
                        </Button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
        {message && (
          <p role="status" className="mt-6">
            {message}
          </p>
        )}
      </section>
    </>
  );
}
