import {useMemo} from "react";
import {useContentItem} from "../hooks/useContent";
import {getProgram} from "../data/programCatalog";
import {adaptProgram} from "../lib/contentAdapters";
import {GenerativeAIPage} from "./GenerativeAIPage";
import {useProgramSeo} from "./useProgramSeo";
import {buildProductManagementContent} from "./programs/productManagement";
import {buildCinematicContent} from "./programs/fromCatalog";
import {CINEMATIC_COPY} from "./programs/catalogPrograms";
export default function CinematicProgramPage({programId}) {
  const fallback = getProgram(programId);
  const {item, isLive, isPending} = useContentItem("programs", programId, {
    fallback,
    adapt: adaptProgram,
  });
  const program = item || fallback;

  const content = useMemo(() => {
    if (!program) return null;
    if (programId === "product-management") return buildProductManagementContent(program);
    const copy = CINEMATIC_COPY[programId];
    return copy ? buildCinematicContent(programId, copy, program) : null;
  }, [programId, program]);

  useProgramSeo(program);
  if (!program || !content) return null;
  return (
    <GenerativeAIPage
      key={programId}
      content={content}
      isPending={isPending}
      showBatch={isLive && Boolean(program.nextBatch)}
    />
  );
}
