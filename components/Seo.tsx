import Head from "next/head";
import { generateDefaultSeo, generateNextSeo, type DefaultSeoProps, type NextSeoProps } from "next-seo/pages";

/**
 * next-seo v7 replaced its <NextSeo>/<DefaultSeo> components with tag
 * generators for the Pages Router. These wrappers keep the old components:
 * the generated tags carry the same keys as before, so next/head still lets a
 * page's tags override the site-wide defaults.
 */
export function NextSeo(props: NextSeoProps) {
  return <Head>{generateNextSeo(props)}</Head>;
}

export function DefaultSeo(props: DefaultSeoProps) {
  return <Head>{generateDefaultSeo(props)}</Head>;
}
