import {useEffect} from "react";
import {Navigate, useParams} from "react-router-dom";
import EnrollPage from "./EnrollPage";
import {getProgram} from "../data/programCatalog";
import {useContentItem} from "../hooks/useContent";
import {adaptProgram} from "../lib/contentAdapters";
import {useDocumentTitle} from "../hooks/useDocumentTitle";
import {applySeo} from "../lib/seoTags";
import {absoluteUrl, OG_IMAGE} from "../config/siteMeta";
import {composeTitle, enrollProgramMeta} from "../config/pageMeta";
import {breadcrumbSchema, useJsonLd} from "../lib/structuredData";

const EnrollProgramPage = () => {
  const {programId} = useParams();
  const {item: program, isLoading} = useContentItem("programs", programId, {
    fallback: getProgram(programId),
    adapt: adaptProgram,
  });

  const meta = enrollProgramMeta(program);
  useDocumentTitle(meta?.title, meta?.description);

  useEffect(() => {
    if (!meta) return;
    applySeo({
      title: composeTitle(meta.title),
      description: meta.description,
      url: absoluteUrl(`/enroll/${programId}`),
      image: program?.image || OG_IMAGE,
      type: "website",
    });
  }, [meta, program, programId]);

  useJsonLd(
    "ld-enroll-breadcrumb",
    meta &&
      breadcrumbSchema([
        {name: "Home", path: "/"},
        {name: "Enroll", path: "/enroll"},
        {name: program?.title || "Program", path: `/enroll/${programId}`},
      ]),
  );

  // Wait for the API before deciding a database-only program is missing.
  if (isLoading) {
    return <main className="spline-page page-shell" aria-busy="true" />;
  }

  if (!program) return <Navigate to="/enroll" replace />;

  // Render the real enroll form preselected to this program.
  return <EnrollPage forcedSlug={programId} />;
};

export default EnrollProgramPage;
