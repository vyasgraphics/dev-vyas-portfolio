export const profile = {
  fullName: "Dev Vyas",
  shortName: "Dev",
  duty: "Product & UX/UI Designer",
  // Kept to about four lines on the profile card: every extra line is taken
  // out of the photo, which gets whatever height is left.
  introBio: "I design digital products from first research to a build-ready handover. MSc with Distinction and the Departmental Prize, University of York. Based in Leeds.",
  email: "vyasdev.6303@gmail.com",
  phone: "+447799752283",
  // Cycles after the static "I'm " on the profile card: the name first, then
  // the three titles, led by the primary identity (Product, then UX/UI).
  // The prefix is "I'm", NOT "Hey, I'm". That matters mechanically, not just
  // as tone: the prefix and the rotating word share one nowrap line, so the
  // prefix is a fixed tax on the space available to the longest title. A
  // longer prefix pushes that title past the card's right edge, so check the
  // card at its narrowest after changing either.
  rotatingNames: ["Dev Vyas", "a Product Designer", "a UX/UI Designer", "a Graphic Designer"],
  location: "Leeds, UK",
  availability: "Available now",
  // One CV for product, UX/UI and graphic roles, plus the Academic CV. `short`
  // is for the lanyard card and the work CTA.
  cvs: [
    { label: "CV", short: "CV", title: "Product, UX/UI and Graphic Designer CV", href: "/assets/Dev_Vyas_CV.pdf" },
    { label: "Academic CV", short: "Academic CV", title: "Academic CV - HCI and quantitative research", href: "/assets/Dev_Vyas_CV_Academic.pdf" },
  ],
  socials: [
    { icon: "icon-linkin", href: "https://www.linkedin.com/in/dev-vyas6/", label: "LinkedIn" },
    { icon: "icon-instagram", href: "https://www.instagram.com/vyas.graphics/", label: "Instagram" },
  ],
} as const;
