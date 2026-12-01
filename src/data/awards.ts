export type Award = {
  name: string;
  publisher: string;
  year: number;
  image: string;
  link: string;
  /** Spans the full row above the certificates, with a green rim. For
      prizes rather than courses - there should only ever be one or two. */
  featured?: boolean;
  /** A page on this site, opened in the same tab. Everything else, including
      files, opens in a new one. */
  sameTab?: boolean;
};

export const awards: Award[] = [
  {
    // Letter from the Chair of the Board of Examiners, 11 Nov 2026. Wording
    // matches both CVs and the LinkedIn post. The prize money is
    // deliberately not shown. The row opens the letter itself; that page also
    // links to the LinkedIn announcement.
    name: "Departmental Prize - Highest Performing Student",
    publisher: "University of York · 2025/26 MSc Human-Centred Interactive Technologies cohort",
    year: 2026,
    image: "",
    link: "/awards/departmental-prize",
    featured: true,
    sameTab: true,
  },
  {
    // Completed 27 Jul 2026, listed on both CVs. Newest certificate, so it
    // leads the list. image is unused by the award rows, left empty.
    name: "The AI-Driven Product Designer",
    publisher: "LinkedIn Learning",
    year: 2026,
    image: "",
    link: "https://www.linkedin.com/learning/certificates/645e7f60230db23dc39d1f7a5483de031a18949996a9cae471c8beea89586b17",
  },
  {
    name: "Google UX Design Professional Certificate",
    publisher: "Coursera",
    year: 2025,
    image: "/assets/images/section/award-1.jpg",
    link: "https://www.coursera.org/account/accomplishments/professional-cert/TUYJBE5G2KB2?utm_source=link&utm_medium=certificate&utm_content=cert_image&utm_campaign=sharing_cta&utm_product=prof",
  },
  {
    name: "Adobe Graphic Designer: Design that Demands Attention",
    publisher: "Coursera",
    year: 2025,
    image: "/assets/images/section/award-2.jpg",
    link: "https://www.coursera.org/account/accomplishments/professional-cert/Q6V876IAF0YS",
  },
  {
    // Manual line break before "Business Intelligence" - this title runs
    // long enough on desktop that without it, the wrapped first line runs
    // right up against the "2025" year column, reading cramped. The break
    // relies on white-space: pre-line on .award_name (see styles.css).
    name: "Advanced Certification in Data Science with Specialisation in\nBusiness Intelligence & Data Analytics",
    publisher: "International Institute of Information Technology Bangalore",
    year: 2025,
    image: "/assets/images/section/award-4.jpg",
    link: "https://www.credential.net/599465c5-2e95-4faf-b0b8-de630c32e02d#acc.rUNpOE4W",
  },
  {
    name: "Specialisation in Animation & Multimedia",
    publisher: "Frameboxx Animation & Visual Effects",
    year: 2020,
    image: "/assets/images/section/award-3.jpg",
    // No public verification page for this one, so the row links straight
    // to the certificate image itself (opens in a new tab, same as the
    // other rows - target="_blank" is already set on every award link).
    link: "/assets/images/section/certificate-frameboxx.jpg",
  },
];
