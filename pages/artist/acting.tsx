import { GetStaticProps } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import ArtistPage from "@/components/artist/ArtistPage";
import { ARTIST_ACTING } from "@/lib/data/artist";
import { fetchUpcomingShows, SHOWS_REVALIDATE, type Show } from "@/lib/shows";
import type { AppPage } from "../_app";

const Page: AppPage<{ shows: Show[] }> = ({ shows }) => <ArtistPage profile={ARTIST_ACTING} shows={shows} />;

Page.standalone = true;

// Shows come from the Google Sheet; the page is rebuilt in the background
// every SHOWS_REVALIDATE seconds so sheet edits go live without a deploy.
export const getStaticProps: GetStaticProps<{ shows: Show[] }> = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale as string, ["common"])),
    shows: await fetchUpcomingShows(),
  },
  revalidate: SHOWS_REVALIDATE,
});

export default Page;
