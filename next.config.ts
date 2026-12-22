import type { NextConfig } from "next";

// The separate Product and Graphic CVs were merged into one on 22 Dec 2026.
// Links already sent out with applications must keep working.
const nextConfig: NextConfig = {
  async redirects() {
    return ["Product_Designer", "Graphic_Designer"].map((old) => ({
      source: `/assets/Dev_Vyas_CV_${old}.pdf`,
      destination: "/assets/Dev_Vyas_CV.pdf",
      permanent: true,
    }));
  },
};

export default nextConfig;
