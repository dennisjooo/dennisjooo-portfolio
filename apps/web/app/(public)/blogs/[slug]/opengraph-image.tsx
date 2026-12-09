import { BLOG_TYPE_LABELS } from "@/lib/constants/blogStatus";
import { ImageResponse } from "next/og";
import { getPublishedBlogBySlug } from "@/lib/data/blogs";
import { getSiteHostname, SITE_NAME } from "@/lib/constants/site";
import { loadOgFonts } from "@/lib/og/serifFont";
import {
  OG_SIZE,
  OgBackground,
  OgSerifTitle,
  OgDivider,
  OgMonoLabel,
  OgSansCopy,
} from "@/lib/og/createOgImage";

export const alt = SITE_NAME;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function OgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const fonts = await loadOgFonts();
  const { slug } = await params;
  const blog = await getPublishedBlogBySlug(slug);

  if (!blog) {
    return new ImageResponse(
      <OgBackground>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "center",
            width: "100%",
            height: "100%",
            padding: "60px 72px",
          }}
        >
          <OgSerifTitle fontSize={56}>Not found</OgSerifTitle>
          <div
            style={{
              display: "flex",
              marginTop: 16,
            }}
          >
            <OgMonoLabel>{SITE_NAME}</OgMonoLabel>
          </div>
        </div>
      </OgBackground>,
      { ...size, fonts },
    );
  }

  const formattedDate = new Date(blog.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const titleFontSize =
    blog.title.length > 60 ? 44 : blog.title.length > 40 ? 52 : 64;

  return new ImageResponse(
    <OgBackground backgroundImage={blog.imageUrl}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "60px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <OgMonoLabel>{BLOG_TYPE_LABELS[blog.type]}</OgMonoLabel>
          <OgMonoLabel>{formattedDate}</OgMonoLabel>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            maxWidth: "100%",
          }}
        >
          <OgDivider width={48} />
          <OgSerifTitle fontSize={titleFontSize}>{blog.title}</OgSerifTitle>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <OgSansCopy fontSize={16}>{SITE_NAME}</OgSansCopy>
          <OgMonoLabel>{getSiteHostname()}</OgMonoLabel>
        </div>
      </div>
    </OgBackground>,
    { ...size, fonts },
  );
}
