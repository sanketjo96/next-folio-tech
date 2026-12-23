import { GetStaticProps } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import AuditionsPage from "@/components/artist/AuditionsPage";
import { AUDITIONS_REVALIDATE, fetchAuditions, type Audition } from "@/lib/auditions";
import type { AppPage } from "../_app";

const Page: AppPage<{ auditions: Audition[] }> = ({ auditions }) => <AuditionsPage auditions={auditions} />;

Page.standalone = true;

// Videos come from the Drive folder; the page is rebuilt in the background
// every AUDITIONS_REVALIDATE seconds, so new uploads go live without a deploy.
// If the folder can't be read, a re-render throws and the last good page stays
// up. During the build there is no last page, so it renders empty and retries
// a minute later rather than failing the whole deploy.
export const getStaticProps: GetStaticProps<{ auditions: Audition[] }> = async ({ locale }) => {
  const translations = await serverSideTranslations(locale as string, ["common"]);
  try {
    return { props: { ...translations, auditions: await fetchAuditions() }, revalidate: AUDITIONS_REVALIDATE };
  } catch (e) {
    if (process.env.NEXT_PHASE !== "phase-production-build") throw e;
    console.error(e);
    return { props: { ...translations, auditions: [] }, revalidate: 60 };
  }
};

export default Page;
