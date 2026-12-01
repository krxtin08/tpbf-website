// Brand assets are served from the current live site and its image CDN.
const LIVE = "https://thephilippinesbyfoot.com/img/";

export const site = {
  name: "The Philippines by Foot",
  instagram: "https://www.instagram.com/thephilippinesbyfoot",
  privacyUrl: "https://thephilippinesbyfoot.com/privacy-policy",
  termsUrl: "https://thephilippinesbyfoot.com/terms-of-use",
  images: {
    logoWhite: LIVE + "TPBF-logo-white.6750a9d7.png",
    seal: LIVE + "SEAL-02.2e554d9c.png",
    hero: LIVE + "TPBF-home-banner.f25a7cb3.jpg",
    walking: LIVE + "TPBF-banner-walking.75bf6939.gif",
    eventsBanner: LIVE + "TPBF-event.cba1cf1e.png",
    community: [
      "community-1.a372b98a.jpg",
      "community-2.292d0498.jpg",
      "community-3.e9965ffa.jpg",
      "community-4.4dc97c44.jpg",
      "community-5.3b4aac48.png",
    ].map((f) => LIVE + f),
  },
  // Logos shown on the live site's Partners page ("Co-presented by").
  partners: [
    "TPBF-brand-3-blue.f0e80510.png",
    "primer-group-logo.37362178.webp",
    "TPBF-brand-2.98dd47ab.png",
    "DOT-logo.1714aebd.png",
    "TPBF-brand-1.6e224c87.png",
    "the-henry-hotel-logo.02d826ea.webp",
    "apartement-1b-logo.acaeccb3.png",
    "toyo-logo.3a544277.jpg",
    "kurimu-logo.1f519e53.webp",
    "rtr-logo.bc0d9dff.png",
    "ttc-logo.6c6ca2c8.png",
    "hydro-flask-logo.12749a5d.png",
    "team-manila-logo.a032cd0b.jpg",
    "wander-manila-logo.08975bb6.png",
    "just-walk-logo.b9352809.jpg",
  ].map((f) => LIVE + f),
  footerPartners: [
    "TPBF-brand-3-blue.f0e80510.png",
    "TPBF-brand-2.98dd47ab.png",
    "DOT-logo.1714aebd.png",
    "TPBF-brand-1.6e224c87.png",
  ].map((f) => LIVE + f),
};
